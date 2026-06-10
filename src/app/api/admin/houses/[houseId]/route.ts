import { NextRequest } from "next/server";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { deleteHouse, getHouseByIdForAdmin, updateHouse } from "@/services/house.service";
import { isNonEmptyString } from "@/lib/validations";

type RouteContext = { params: Promise<{ houseId: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { houseId } = await params;
    const house = await getHouseByIdForAdmin(houseId);
    return house ? successResponse(house) : errorResponse("Khong tim thay nha tro", 404);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { houseId } = await params;
    const body = await request.json();
    return successResponse(
      await updateHouse(houseId, {
        name: isNonEmptyString(body.name) ? body.name.trim() : undefined,
        slug: isNonEmptyString(body.slug) ? body.slug.trim() : undefined,
        address: isNonEmptyString(body.address) ? body.address.trim() : undefined,
        area: isNonEmptyString(body.area) ? body.area.trim() : null,
        description: isNonEmptyString(body.description) ? body.description.trim() : null,
        thumbnail: isNonEmptyString(body.thumbnail) ? body.thumbnail.trim() : null,
        isActive: typeof body.isActive === "boolean" ? body.isActive : undefined
      })
    );
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { houseId } = await params;
    await deleteHouse(houseId);
    return successResponse({ id: houseId });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
