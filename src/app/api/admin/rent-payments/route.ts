import { NextRequest } from "next/server";
import { PaymentStatus } from "@prisma/client";
import { ensureAdmin, getPaymentStatus } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

const includePayment = {
  contract: { include: { tenant: true, room: { include: { boardingHouse: true } } } }
};

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { searchParams } = new URL(request.url);
    const month = Number(searchParams.get("month")) || undefined;
    const year = Number(searchParams.get("year")) || undefined;
    const status = searchParams.get("status");
    return successResponse(await prisma.rentPayment.findMany({
      where: {
        month,
        year,
        status: status && Object.values(PaymentStatus).includes(status as PaymentStatus) ? status as PaymentStatus : undefined
      },
      include: includePayment,
      orderBy: [{ year: "desc" }, { month: "desc" }, { createdAt: "desc" }]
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
    const amount = Number(body.amount);
    const paidAmount = Number(body.paidAmount) || 0;
    if (!body.contractId || !body.month || !body.year || amount <= 0) return errorResponse("Hop dong, thang, nam va so tien la bat buoc");
    return successResponse(await prisma.rentPayment.create({
      data: {
        contractId: body.contractId,
        month: Number(body.month),
        year: Number(body.year),
        amount,
        paidAmount,
        status: getPaymentStatus(amount, paidAmount),
        paidDate: paidAmount > 0 ? new Date() : null,
        note: typeof body.note === "string" ? body.note : undefined
      },
      include: includePayment
    }), 201);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
