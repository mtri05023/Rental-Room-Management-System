import { NextRequest } from "next/server";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ imageId: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { imageId } = await params;
    const body = await request.json();
    const image = await prisma.roomImage.findUnique({ where: { id: imageId } });
    if (!image) return errorResponse("Khong tim thay anh", 404);
    if (body.isMain) await prisma.roomImage.updateMany({ where: { roomId: image.roomId }, data: { isMain: false } });
    return successResponse(await prisma.roomImage.update({
      where: { id: imageId },
      data: {
        imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : undefined,
        altText: typeof body.altText === "string" ? body.altText : undefined,
        isMain: typeof body.isMain === "boolean" ? body.isMain : undefined,
        sortOrder: body.sortOrder === undefined ? undefined : Number(body.sortOrder)
      }
    }));
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { imageId } = await params;
    await prisma.roomImage.delete({ where: { id: imageId } });
    return successResponse({ id: imageId });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
