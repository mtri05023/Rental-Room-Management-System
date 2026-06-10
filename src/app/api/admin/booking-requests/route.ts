import { NextRequest } from "next/server";
import { BookingRequestStatus, RoomStatus } from "@prisma/client";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();
    return successResponse(await prisma.bookingRequest.findMany({
      where: {
        status: status && Object.values(BookingRequestStatus).includes(status as BookingRequestStatus) ? status as BookingRequestStatus : undefined,
        OR: q ? [
          { customerName: { contains: q } },
          { phone: { contains: q } }
        ] : undefined
      },
      include: { room: { include: { boardingHouse: true } } },
      orderBy: { createdAt: "desc" }
    }));
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function PUT(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const body = await request.json();
    if (!body.id) return errorResponse("id la bat buoc");
    if (body.status && !Object.values(BookingRequestStatus).includes(body.status)) return errorResponse("Trang thai khong hop le");
    const booking = await prisma.bookingRequest.update({
      where: { id: body.id },
      data: {
        status: body.status,
        internalNote: typeof body.internalNote === "string" ? body.internalNote : undefined
      },
      include: { room: true }
    });
    if (body.status === BookingRequestStatus.DEAL_CLOSED && body.markRoomRented) {
      await prisma.room.update({ where: { id: booking.roomId }, data: { status: RoomStatus.RENTED } });
    }
    return successResponse(booking);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
