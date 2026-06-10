import type { Prisma, RoomStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type RoomFilters = {
  area?: string;
  status?: RoomStatus;
  minPrice?: number;
  maxPrice?: number;
  capacity?: number;
  boardingHouseId?: string;
  includeRented?: boolean;
};

export type RoomCreateData = {
  boardingHouseId: string;
  name: string;
  slug: string;
  price: number;
  area: number;
  capacity: number;
  status?: RoomStatus;
  description?: string;
  isActive?: boolean;
  amenityIds?: string[];
};

export type RoomUpdateData = {
  boardingHouseId?: string;
  name?: string;
  slug?: string;
  price?: number;
  area?: number;
  capacity?: number;
  status?: RoomStatus;
  description?: string | null;
  isActive?: boolean;
  amenityIds?: string[];
};

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "phong-tro";
}

export async function getUniqueRoomSlug(value: string, excludeRoomId?: string) {
  const baseSlug = slugify(value);
  let slug = baseSlug;
  let index = 2;

  while (true) {
    const existing = await prisma.room.findUnique({
      where: { slug },
      select: { id: true }
    });

    if (!existing || existing.id === excludeRoomId) {
      return slug;
    }

    slug = `${baseSlug}-${index}`;
    index += 1;
  }
}

const roomInclude = {
  boardingHouse: true,
  images: {
    orderBy: { sortOrder: "asc" }
  },
  amenities: {
    include: {
      amenity: true
    }
  },
  contracts: {
    where: { status: "ACTIVE" },
    select: {
      deposit: true
    },
    take: 1
  }
} satisfies Prisma.RoomInclude;

const roomDetailInclude = {
  ...roomInclude,
  bookingRequests: {
    orderBy: { createdAt: "desc" }
  }
} satisfies Prisma.RoomInclude;

type RoomWithDepositSource = {
  price: Prisma.Decimal | number | string;
  contracts?: { deposit: Prisma.Decimal | number | string }[];
};

function getDepositValue(room: RoomWithDepositSource) {
  return room.contracts?.[0]?.deposit ?? room.price;
}

function withDeposit<T extends RoomWithDepositSource>(room: T) {
  return {
    ...room,
    deposit: getDepositValue(room)
  };
}

export async function getAllRooms(filters: RoomFilters = {}) {
  const where: Prisma.RoomWhereInput = {
    boardingHouseId: filters.boardingHouseId,
    status: filters.status ?? (filters.includeRented ? undefined : { not: "RENTED" }),
    capacity: filters.capacity ? { gte: filters.capacity } : undefined,
    boardingHouse: filters.area
      ? {
          area: {
            contains: filters.area
          }
        }
      : undefined,
    price:
      filters.minPrice || filters.maxPrice
        ? {
            gte: filters.minPrice,
            lte: filters.maxPrice
          }
        : undefined
  };

  const rooms = await prisma.room.findMany({
    where,
    include: roomInclude,
    orderBy: { createdAt: "desc" }
  });

  return rooms.map(withDeposit);
}

export function getRoomById(id: string) {
  return prisma.room.findUnique({
    where: { id },
    include: roomDetailInclude
  });
}

export async function getPublicRoomById(id: string) {
  const room = await prisma.room.findFirst({
    where: {
      id,
      status: {
        not: "RENTED"
      }
    },
    include: roomDetailInclude
  });

  return room ? withDeposit(room) : null;
}

export function getRoomBySlug(slug: string) {
  return prisma.room.findUnique({
    where: { slug },
    include: roomDetailInclude
  });
}

export function getRoomsByHouseId(houseId: string) {
  return prisma.room.findMany({
    where: { boardingHouseId: houseId },
    include: roomInclude,
    orderBy: { createdAt: "desc" }
  });
}

export async function createRoom(data: RoomCreateData) {
  const { amenityIds, boardingHouseId, ...roomData } = data;

  return prisma.room.create({
    data: {
      ...roomData,
      boardingHouse: {
        connect: { id: boardingHouseId }
      },
      amenities: amenityIds?.length
        ? {
            create: amenityIds.map((amenityId) => ({ amenityId }))
          }
        : undefined
    },
    include: roomDetailInclude
  });
}

export async function updateRoom(id: string, data: RoomUpdateData) {
  const { amenityIds, boardingHouseId, ...roomData } = data;

  return prisma.$transaction(async (tx) => {
    if (amenityIds) {
      await tx.roomAmenity.deleteMany({
        where: { roomId: id }
      });
    }

    return tx.room.update({
      where: { id },
      data: {
        ...roomData,
        boardingHouse: boardingHouseId
          ? {
              connect: { id: boardingHouseId }
            }
          : undefined,
        amenities: amenityIds
          ? {
              create: amenityIds.map((amenityId) => ({ amenityId }))
            }
          : undefined
      },
      include: roomDetailInclude
    });
  });
}

export function deleteRoom(id: string) {
  return prisma.room.delete({
    where: { id }
  });
}
