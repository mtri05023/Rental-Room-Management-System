import { NextRequest } from "next/server";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { isNonEmptyString } from "@/lib/validations";
import { deleteAmenity, updateAmenity } from "@/services/amenity.service";

type RouteContext = {
  params: Promise<{ amenityId: string }>;
};

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;

  try {
    const { amenityId } = await params;
    const body = await request.json();

    if (body.name !== undefined && !isNonEmptyString(body.name)) {
      return errorResponse("Ten tien ich khong duoc rong");
    }

    return successResponse(
      await updateAmenity(amenityId, {
        name: isNonEmptyString(body.name) ? body.name.trim() : undefined,
        icon: isNonEmptyString(body.icon) ? body.icon.trim() : body.icon === null ? null : undefined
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
    const { amenityId } = await params;
    await deleteAmenity(amenityId);
    return successResponse({ id: amenityId });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
