import { NextRequest } from "next/server";
import { ContractStatus, RoomStatus } from "@prisma/client";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { isNonEmptyString, toPositiveNumber } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    return successResponse(await prisma.rentalContract.findMany({
      include: { tenant: true, room: { include: { boardingHouse: true } }, payments: true },
      orderBy: { createdAt: "desc" }
    }));
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function POST(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const body = await request.json();
    const monthlyRent = toPositiveNumber(body.monthlyRent);
    const deposit = Number(body.deposit) || 0;
    if (!isNonEmptyString(body.roomId) || !isNonEmptyString(body.tenantId) || !body.startDate || !monthlyRent) {
      return errorResponse("Phong, khach thue, ngay bat dau va tien thue la bat buoc");
    }
    const contract = await prisma.$transaction(async (tx) => {
      const created = await tx.rentalContract.create({
        data: {
          roomId: body.roomId,
          tenantId: body.tenantId,
          startDate: new Date(body.startDate),
          endDate: body.endDate ? new Date(body.endDate) : undefined,
          monthlyRent,
          deposit,
          status: body.status ?? ContractStatus.ACTIVE,
          note: isNonEmptyString(body.note) ? body.note.trim() : undefined
        },
        include: { tenant: true, room: { include: { boardingHouse: true } } }
      });
      if (created.status === ContractStatus.ACTIVE) {
        await tx.room.update({ where: { id: body.roomId }, data: { status: RoomStatus.RENTED } });
      }
      return created;
    });
    return successResponse(contract, 201);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
