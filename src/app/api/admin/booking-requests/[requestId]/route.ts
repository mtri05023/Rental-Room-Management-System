import { NextRequest } from "next/server";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ requestId: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { requestId } = await params;
    const booking = await prisma.bookingRequest.findUnique({
      where: { id: requestId },
      include: { room: { include: { boardingHouse: true, images: true, amenities: { include: { amenity: true } } } } }
    });
    return booking ? successResponse(booking) : errorResponse("Khong tim thay yeu cau", 404);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { requestId } = await params;
    await prisma.bookingRequest.delete({ where: { id: requestId } });
    return successResponse({ id: requestId });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
