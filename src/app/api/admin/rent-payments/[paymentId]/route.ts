import { NextRequest } from "next/server";
import { ensureAdmin, getPaymentStatus } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ paymentId: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { paymentId } = await params;
    const body = await request.json();
    const current = await prisma.rentPayment.findUnique({ where: { id: paymentId } });
    if (!current) return errorResponse("Khong tim thay khoan thu", 404);
    const amount = body.amount === undefined ? Number(current.amount) : Number(body.amount);
    const paidAmount = body.markPaid ? amount : body.paidAmount === undefined ? Number(current.paidAmount) : Number(body.paidAmount);
    return successResponse(await prisma.rentPayment.update({
      where: { id: paymentId },
      data: {
        amount,
        paidAmount,
        status: getPaymentStatus(amount, paidAmount),
        paidDate: paidAmount > 0 ? new Date() : null,
        note: typeof body.note === "string" ? body.note : undefined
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
    const { paymentId } = await params;
    await prisma.rentPayment.delete({ where: { id: paymentId } });
    return successResponse({ id: paymentId });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
