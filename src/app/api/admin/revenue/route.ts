import { NextRequest } from "next/server";
import { PaymentStatus } from "@prisma/client";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { getRevenueReport } from "@/lib/revenue";

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    return successResponse(await getRevenueReport({
      month: Number(searchParams.get("month")) || undefined,
      year: Number(searchParams.get("year")) || undefined,
      houseId: searchParams.get("houseId") || undefined,
      status: status && Object.values(PaymentStatus).includes(status as PaymentStatus) ? status as PaymentStatus : undefined
    }));
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
