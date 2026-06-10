import { NextRequest } from "next/server";
import { BookingRequestStatus, PaymentStatus, RoomStatus } from "@prisma/client";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;

  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [
      houses,
      rooms,
      newBookingRequests,
      activeContracts,
      payments
    ] = await Promise.all([
      prisma.boardingHouse.findMany({
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { rooms: true } } }
      }),
      prisma.room.findMany({
        include: {
          boardingHouse: true,
          images: { orderBy: { sortOrder: "asc" } }
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.bookingRequest.findMany({
        where: { status: BookingRequestStatus.NEW },
        include: {
          room: {
            include: { boardingHouse: true }
          }
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.rentalContract.findMany({
        where: { status: "ACTIVE" },
        include: {
          tenant: true,
          room: {
            include: { boardingHouse: true }
          }
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.rentPayment.findMany({
        where: { month, year },
        include: {
          contract: {
            include: {
              tenant: true,
              room: {
                include: { boardingHouse: true }
              }
            }
          }
        },
        orderBy: [{ status: "asc" }, { createdAt: "desc" }]
      })
    ]);

    const availableRooms = rooms.filter((room) => room.status === RoomStatus.AVAILABLE);
    const rentedRooms = rooms.filter((room) => room.status === RoomStatus.RENTED);
    const maintenanceRooms = rooms.filter((room) => room.status === RoomStatus.MAINTENANCE);
    const expectedRevenue = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
    const paidRevenue = payments.reduce((sum, payment) => sum + Number(payment.paidAmount), 0);
    const totalDeposit = activeContracts.reduce((sum, contract) => sum + Number(contract.deposit), 0);

    return successResponse({
      month,
      year,
      stats: {
        totalHouses: houses.length,
        totalRooms: rooms.length,
        availableRooms: availableRooms.length,
        rentedRooms: rentedRooms.length,
        maintenanceRooms: maintenanceRooms.length,
        newBookingRequests: newBookingRequests.length,
        activeContracts: activeContracts.length,
        totalDeposit,
        expectedRevenue,
        paidRevenue,
        unpaidRevenue: expectedRevenue - paidRevenue,
        paidPaymentCount: payments.filter((payment) => payment.status === PaymentStatus.PAID).length,
        unpaidPaymentCount: payments.filter((payment) => payment.status !== PaymentStatus.PAID).length
      },
      details: {
        houses,
        rooms,
        availableRooms,
        rentedRooms,
        maintenanceRooms,
        newBookingRequests,
        activeContracts,
        deposits: activeContracts,
        payments,
        paidPayments: payments.filter((payment) => payment.status === PaymentStatus.PAID),
        unpaidPayments: payments.filter((payment) => payment.status !== PaymentStatus.PAID)
      }
    });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
