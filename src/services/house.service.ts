import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const houseInclude = {
  rooms: {
    where: {
      status: {
        not: "RENTED"
      }
    },
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      area: true,
      capacity: true,
      status: true,
      isActive: true,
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
    }
  },
  _count: {
    select: {
      rooms: true
    }
  }
} satisfies Prisma.BoardingHouseInclude;

const adminHouseInclude = {
  rooms: {
    include: {
      images: {
        orderBy: { sortOrder: "asc" }
      },
      amenities: {
        include: {
          amenity: true
        }
      }
    }
  },
  _count: {
    select: {
      rooms: true
    }
  }
} satisfies Prisma.BoardingHouseInclude;

type HouseRoomWithDepositSource = {
  price: Prisma.Decimal | number | string;
  contracts?: { deposit: Prisma.Decimal | number | string }[];
};

function withRoomDeposit<T extends HouseRoomWithDepositSource>(room: T) {
  return {
    ...room,
    deposit: room.contracts?.[0]?.deposit ?? room.price
  };
}

function withHouseRoomDeposits<T extends { rooms?: HouseRoomWithDepositSource[] }>(house: T) {
  return {
    ...house,
    rooms: house.rooms?.map(withRoomDeposit) ?? []
  };
}

export async function getAllHouses() {
  const houses = await prisma.boardingHouse.findMany({
    include: houseInclude,
    orderBy: { createdAt: "desc" }
  });

  return houses.map(withHouseRoomDeposits);
}

export async function getHouseById(id: string) {
  const house = await prisma.boardingHouse.findUnique({
    where: { id },
    include: houseInclude
  });

  return house ? withHouseRoomDeposits(house) : null;
}

export async function getHouseBySlug(slug: string) {
  const house = await prisma.boardingHouse.findUnique({
    where: { slug },
    include: houseInclude
  });

  return house ? withHouseRoomDeposits(house) : null;
}

export function getAllHousesForAdmin() {
  return prisma.boardingHouse.findMany({
    include: adminHouseInclude,
    orderBy: { createdAt: "desc" }
  });
}

export function getHouseByIdForAdmin(id: string) {
  return prisma.boardingHouse.findUnique({
    where: { id },
    include: adminHouseInclude
  });
}

export async function getAllAreas() {
  const rows = await prisma.boardingHouse.findMany({
    where: {
      area: {
        not: null
      }
    },
    select: {
      area: true
    },
    distinct: ["area"],
    orderBy: {
      area: "asc"
    }
  });

  return rows.map((row) => row.area).filter(Boolean);
}

export function createHouse(data: Prisma.BoardingHouseCreateInput) {
  return prisma.boardingHouse.create({
    data,
    include: houseInclude
  });
}

export function updateHouse(id: string, data: Prisma.BoardingHouseUpdateInput) {
  return prisma.boardingHouse.update({
    where: { id },
    data,
    include: houseInclude
  });
}

export function deleteHouse(id: string) {
  return prisma.boardingHouse.delete({
    where: { id }
  });
}
