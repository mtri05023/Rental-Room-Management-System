import { RoomStatus } from "@prisma/client";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { toOptionalPositiveNumber } from "@/lib/validations";
import { getAllRooms } from "@/services/room.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    if (status && !Object.values(RoomStatus).includes(status as RoomStatus)) {
      return errorResponse("Trang thai phong khong hop le");
    }

    if (status === RoomStatus.RENTED) {
      return errorResponse("Khach hang khong the loc phong da thue");
    }

    const rooms = await getAllRooms({
      area: searchParams.get("area") ?? undefined,
      status: status ? (status as RoomStatus) : undefined,
      minPrice: toOptionalPositiveNumber(searchParams.get("minPrice")),
      maxPrice: toOptionalPositiveNumber(searchParams.get("maxPrice")),
      capacity: toOptionalPositiveNumber(searchParams.get("capacity")),
      boardingHouseId: searchParams.get("boardingHouseId") ?? undefined,
      includeRented: false
    });

    return successResponse(rooms);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
