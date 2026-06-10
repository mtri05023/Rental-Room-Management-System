import { NextRequest } from "next/server";
import { RoomStatus } from "@prisma/client";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { isNonEmptyString, toOptionalPositiveNumber } from "@/lib/validations";
import { deleteRoom, getRoomById, getUniqueRoomSlug, updateRoom } from "@/services/room.service";

type RouteContext = { params: Promise<{ roomId: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { roomId } = await params;
    const room = await getRoomById(roomId);
    return room ? successResponse(room) : errorResponse("Khong tim thay phong", 404);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { roomId } = await params;
    const body = await request.json();
    if (body.status && !Object.values(RoomStatus).includes(body.status)) return errorResponse("Trang thai khong hop le");
    const slug = isNonEmptyString(body.slug) ? await getUniqueRoomSlug(body.slug, roomId) : undefined;
    return successResponse(await updateRoom(roomId, {
      boardingHouseId: isNonEmptyString(body.boardingHouseId) ? body.boardingHouseId : undefined,
      name: isNonEmptyString(body.name) ? body.name.trim() : undefined,
      slug,
      price: toOptionalPositiveNumber(body.price),
      area: toOptionalPositiveNumber(body.area),
      capacity: toOptionalPositiveNumber(body.capacity),
      status: body.status,
      description: isNonEmptyString(body.description) ? body.description.trim() : body.description === "" ? null : undefined,
      isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      amenityIds: Array.isArray(body.amenityIds) ? body.amenityIds.filter(isNonEmptyString) : undefined
    }));
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { roomId } = await params;
    await deleteRoom(roomId);
    return successResponse({ id: roomId });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
