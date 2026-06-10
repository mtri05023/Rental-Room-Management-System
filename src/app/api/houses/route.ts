import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { getAllHouses } from "@/services/house.service";

export async function GET() {
  try {
    const houses = await getAllHouses();
    return successResponse(houses);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
