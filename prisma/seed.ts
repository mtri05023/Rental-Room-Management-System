import bcrypt from "bcryptjs";
import {
  BookingRequestStatus,
  ContractStatus,
  PaymentStatus,
  PrismaClient,
  RoomStatus
} from "@prisma/client";

const prisma = new PrismaClient();

const amenityData = [
  ["Wifi", "wifi"],
  ["May lanh", "snowflake"],
  ["Toilet rieng", "bath"],
  ["Ban cong", "door-open"],
  ["Gac lung", "layers"],
  ["Giu xe", "parking-circle"],
  ["Camera an ninh", "camera"],
  ["Tu quan ao", "archive"],
  ["May nuoc nong", "flame"]
] as const;

const houses = [
  {
    name: "Nha tro Minh An",
    slug: "nha-tro-minh-an",
    address: "12 Nguyen Van Bao, Go Vap, TP.HCM",
    area: "Go Vap",
    description: "Nha tro gan truong, khu vuc an ninh, thuan tien di chuyen.",
    rooms: 5
  },
  {
    name: "Nha tro Hoa Binh",
    slug: "nha-tro-hoa-binh",
    address: "45 Le Van Viet, TP. Thu Duc, TP.HCM",
    area: "Thu Duc",
    description: "Phong tro yen tinh, gan cho va tuyen xe buyt.",
    rooms: 6
  },
  {
    name: "Nha tro Tan Phu",
    slug: "nha-tro-tan-phu",
    address: "88 Tan Ky Tan Quy, Tan Phu, TP.HCM",
    area: "Tan Phu",
    description: "Khu nha tro sach se, phu hop sinh vien va nguoi di lam.",
    rooms: 4
  }
];

function pickAmenities(index: number, amenityIds: string[]) {
  const size = 4 + (index % 3);
  return Array.from({ length: size }, (_, offset) => ({
    amenityId: amenityIds[(index + offset) % amenityIds.length]
  }));
}

function paymentStatus(amount: number, paidAmount: number) {
  if (paidAmount <= 0) return PaymentStatus.UNPAID;
  if (paidAmount < amount) return PaymentStatus.PARTIAL;
  return PaymentStatus.PAID;
}

async function main() {
  await prisma.rentPayment.deleteMany();
  await prisma.rentalContract.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.bookingRequest.deleteMany();
  await prisma.roomAmenity.deleteMany();
  await prisma.roomImage.deleteMany();
  await prisma.room.deleteMany();
  await prisma.boardingHouse.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      email: "admin@nha-tro.local",
      password: await bcrypt.hash("123456", 10),
      fullName: "Admin Nha Tro"
    }
  });

  const amenities = await Promise.all(
    amenityData.map(([name, icon]) =>
      prisma.amenity.create({
        data: { name, icon }
      })
    )
  );
  const amenityIds = amenities.map((amenity) => amenity.id);

  const availableRooms: string[] = [];
  const rentedRooms: { id: string; price: number }[] = [];
  let roomIndex = 0;

  for (const house of houses) {
    const boardingHouse = await prisma.boardingHouse.create({
      data: {
        name: house.name,
        slug: house.slug,
        address: house.address,
        area: house.area,
        thumbnail: "/images/placeholder-house.svg",
        description: house.description
      }
    });

    for (let index = 1; index <= house.rooms; index += 1) {
      roomIndex += 1;
      const status =
        roomIndex % 5 === 0
          ? RoomStatus.MAINTENANCE
          : roomIndex % 3 === 0
            ? RoomStatus.RENTED
            : RoomStatus.AVAILABLE;
      const price = 2200000 + roomIndex * 250000;

      const room = await prisma.room.create({
        data: {
          boardingHouseId: boardingHouse.id,
          name: `Phong ${index.toString().padStart(2, "0")} - ${house.area}`,
          slug: `${house.slug}-phong-${index.toString().padStart(2, "0")}`,
          price,
          area: 16 + (roomIndex % 6) * 2.5,
          capacity: 1 + (roomIndex % 4),
          status,
          description: "Phong co cua so thoang, gio giac tu do, phu hop o lau dai.",
          isActive: status !== RoomStatus.MAINTENANCE,
          images: {
            create: [
              {
                imageUrl: "/images/placeholder-room.svg",
                altText: `Anh chinh phong ${index}`,
                isMain: true,
                sortOrder: 1
              },
              {
                imageUrl: "/images/placeholder-room.svg",
                altText: `Goc phu phong ${index}`,
                sortOrder: 2
              }
            ]
          },
          amenities: {
            create: pickAmenities(roomIndex, amenityIds)
          }
        }
      });

      if (status === RoomStatus.AVAILABLE) availableRooms.push(room.id);
      if (status === RoomStatus.RENTED) rentedRooms.push({ id: room.id, price });
    }
  }

  const bookingSamples = [
    {
      customerName: "Nguyen Van A",
      phone: "0901234567",
      email: "vana@example.com",
      desiredDate: new Date("2026-06-15T09:00:00+07:00"),
      note: "Muon xem phong vao buoi sang.",
      status: BookingRequestStatus.NEW
    },
    {
      customerName: "Tran Thi B",
      phone: "0912345678",
      email: "thib@example.com",
      desiredDate: new Date("2026-06-16T15:00:00+07:00"),
      note: "Can phong co toilet rieng va cho giu xe.",
      status: BookingRequestStatus.CONTACTED,
      internalNote: "Da goi xac nhan lich xem phong."
    },
    {
      customerName: "Le Minh C",
      phone: "0923456789",
      desiredDate: new Date("2026-06-18T18:30:00+07:00"),
      note: "Dang tim phong cho 2 nguoi.",
      status: BookingRequestStatus.VIEWING_SCHEDULED,
      internalNote: "Hen xem phong sau gio lam."
    }
  ];

  await Promise.all(
    bookingSamples.map((booking, index) =>
      prisma.bookingRequest.create({
        data: {
          ...booking,
          roomId: availableRooms[index % availableRooms.length]
        }
      })
    )
  );

  const tenants = await Promise.all([
    prisma.tenant.create({
      data: {
        fullName: "Pham Minh Duc",
        phone: "0933000111",
        email: "duc@example.com",
        note: "Khach thue dai han"
      }
    }),
    prisma.tenant.create({
      data: {
        fullName: "Vo Thanh Mai",
        phone: "0933000222",
        email: "mai@example.com"
      }
    }),
    prisma.tenant.create({
      data: {
        fullName: "Hoang Quoc Bao",
        phone: "0933000333"
      }
    })
  ]);

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  for (let index = 0; index < Math.min(tenants.length, rentedRooms.length); index += 1) {
    const rentedRoom = rentedRooms[index];
    const contract = await prisma.rentalContract.create({
      data: {
        roomId: rentedRoom.id,
        tenantId: tenants[index].id,
        startDate: new Date(year, month - 2, 1),
        monthlyRent: rentedRoom.price,
        deposit: rentedRoom.price,
        status: ContractStatus.ACTIVE,
        note: "Hop dong mau"
      }
    });

    const paidAmount =
      index === 0 ? rentedRoom.price : index === 1 ? Math.floor(rentedRoom.price / 2) : 0;

    await prisma.rentPayment.create({
      data: {
        contractId: contract.id,
        month,
        year,
        amount: rentedRoom.price,
        paidAmount,
        status: paymentStatus(rentedRoom.price, paidAmount),
        paidDate: paidAmount > 0 ? new Date() : null,
        note: index === 2 ? "Chua den lich thu" : "Du lieu mau"
      }
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
