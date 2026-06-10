import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { getAllAreas } from "@/services/house.service";

export async function GET() {
  try {
    return successResponse(await getAllAreas());
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
