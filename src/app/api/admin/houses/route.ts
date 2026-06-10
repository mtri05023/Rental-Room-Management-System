import { NextRequest } from "next/server";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { createHouse, getAllHousesForAdmin } from "@/services/house.service";
import { isNonEmptyString } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    return successResponse(await getAllHousesForAdmin());
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function POST(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const body = await request.json();
    if (!isNonEmptyString(body.name) || !isNonEmptyString(body.slug) || !isNonEmptyString(body.address)) {
      return errorResponse("Ten, slug va dia chi la bat buoc");
    }
    return successResponse(
      await createHouse({
        name: body.name.trim(),
        slug: body.slug.trim(),
        address: body.address.trim(),
        area: isNonEmptyString(body.area) ? body.area.trim() : undefined,
        description: isNonEmptyString(body.description) ? body.description.trim() : undefined,
        thumbnail: isNonEmptyString(body.thumbnail) ? body.thumbnail.trim() : undefined,
        isActive: typeof body.isActive === "boolean" ? body.isActive : true
      }),
      201
    );
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
