import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { isNonEmptyString } from "@/lib/validations";
import {
  createBookingRequest,
} from "@/services/booking-request.service";
import { getRoomById } from "@/services/room.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!isNonEmptyString(body.roomId)) {
      return errorResponse("roomId la bat buoc");
    }

    const room = await getRoomById(body.roomId);
    if (!room) {
      return errorResponse("Phong khong ton tai", 404);
    }

    if (room.status !== "AVAILABLE") {
      return errorResponse("Phong nay hien khong nhan yeu cau dat lich", 400);
    }

    if (!isNonEmptyString(body.customerName)) {
      return errorResponse("Ten khach hang khong duoc rong");
    }

    if (!isNonEmptyString(body.phone)) {
      return errorResponse("So dien thoai khach khong duoc rong");
    }

    const desiredDate = body.desiredDate ? new Date(body.desiredDate) : new Date();
    if (Number.isNaN(desiredDate.getTime())) {
      return errorResponse("desiredDate khong hop le");
    }

    const bookingRequest = await createBookingRequest({
      roomId: body.roomId,
      customerName: body.customerName.trim(),
      phone: body.phone.trim(),
      email: isNonEmptyString(body.email) ? body.email.trim() : undefined,
      desiredDate,
      note: isNonEmptyString(body.note) ? body.note.trim() : undefined
    });

    return successResponse(bookingRequest, 201);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
