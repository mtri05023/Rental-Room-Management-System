import { NextRequest } from "next/server";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { isNonEmptyString } from "@/lib/validations";
import { createAmenity, getAllAmenities } from "@/services/amenity.service";

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;

  try {
    return successResponse(await getAllAmenities());
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function POST(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;

  try {
    const body = await request.json();

    if (!isNonEmptyString(body.name)) {
      return errorResponse("Ten tien ich la bat buoc");
    }

    return successResponse(
      await createAmenity({
        name: body.name.trim(),
        icon: isNonEmptyString(body.icon) ? body.icon.trim() : undefined
      }),
      201
    );
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
