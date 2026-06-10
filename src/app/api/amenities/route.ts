import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { getAllAmenities } from "@/services/amenity.service";

export async function GET() {
  try {
    const amenities = await getAllAmenities();
    return successResponse(amenities);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
