import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { getPublicRoomById } from "@/services/room.service";

type RouteContext = {
  params: Promise<{ roomId: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { roomId } = await params;
    const room = await getPublicRoomById(roomId);

    if (!room) {
      return errorResponse("Phong nay hien khong kha dung", 404);
    }

    return successResponse(room);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
