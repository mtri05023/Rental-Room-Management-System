import { NextRequest } from "next/server";
import { ContractStatus, RoomStatus } from "@prisma/client";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ contractId: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { contractId } = await params;
    const body = await request.json();
    const contract = await prisma.$transaction(async (tx) => {
      const updated = await tx.rentalContract.update({
        where: { id: contractId },
        data: {
          roomId: body.roomId,
          tenantId: body.tenantId,
          startDate: body.startDate ? new Date(body.startDate) : undefined,
          endDate: body.endDate ? new Date(body.endDate) : body.endDate === null ? null : undefined,
          monthlyRent: body.monthlyRent === undefined ? undefined : Number(body.monthlyRent),
          deposit: body.deposit === undefined ? undefined : Number(body.deposit),
          status: body.status,
          note: typeof body.note === "string" ? body.note : undefined
        },
        include: { room: true, tenant: true }
      });
      if (updated.status === ContractStatus.ACTIVE) {
        await tx.room.update({ where: { id: updated.roomId }, data: { status: RoomStatus.RENTED } });
      }
      if (updated.status === ContractStatus.ENDED && body.makeRoomAvailable) {
        await tx.room.update({ where: { id: updated.roomId }, data: { status: RoomStatus.AVAILABLE } });
      }
      return updated;
    });
    return successResponse(contract);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { contractId } = await params;
    await prisma.rentalContract.delete({ where: { id: contractId } });
    return successResponse({ id: contractId });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
