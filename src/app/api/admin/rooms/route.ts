import { NextRequest } from "next/server";
import { RoomStatus } from "@prisma/client";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { isNonEmptyString, toPositiveNumber } from "@/lib/validations";
import { getHouseById } from "@/services/house.service";
import { createRoom, getAllRooms, getUniqueRoomSlug } from "@/services/room.service";

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    return successResponse(await getAllRooms({ includeRented: true }));
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function POST(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const body = await request.json();
    const price = toPositiveNumber(body.price);
    const area = toPositiveNumber(body.area);
    const capacity = toPositiveNumber(body.capacity);
    if (!isNonEmptyString(body.boardingHouseId) || !(await getHouseById(body.boardingHouseId))) return errorResponse("Nha tro khong ton tai");
    if (!isNonEmptyString(body.name)) return errorResponse("Ten phong la bat buoc");
    if (!price || !area || !capacity) return errorResponse("Gia, dien tich va suc chua phai lon hon 0");
    if (body.status && !Object.values(RoomStatus).includes(body.status)) return errorResponse("Trang thai khong hop le");
    const slug = await getUniqueRoomSlug(isNonEmptyString(body.slug) ? body.slug : body.name);
    return successResponse(await createRoom({
      boardingHouseId: body.boardingHouseId,
      name: body.name.trim(),
      slug,
      price,
      area,
      capacity,
      status: body.status ?? RoomStatus.AVAILABLE,
      description: isNonEmptyString(body.description) ? body.description.trim() : undefined,
      isActive: typeof body.isActive === "boolean" ? body.isActive : true,
      amenityIds: Array.isArray(body.amenityIds) ? body.amenityIds.filter(isNonEmptyString) : undefined
    }), 201);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
