import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { getHouseById } from "@/services/house.service";

type RouteContext = {
  params: Promise<{ houseId: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { houseId } = await params;
    const house = await getHouseById(houseId);

    if (!house) {
      return errorResponse("Khong tim thay nha tro", 404);
    }

    return successResponse(house);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
