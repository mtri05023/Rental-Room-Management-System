import { NextRequest } from "next/server";
import { errorResponse } from "@/lib/api-response";
import { requireAdminFromRequest } from "@/lib/admin-auth";

export async function ensureAdmin(request: NextRequest) {
  const admin = await requireAdminFromRequest(request);

  if (!admin) {
    return {
      admin: null,
      response: errorResponse("Unauthorized", 401)
    };
  }

  return {
    admin,
    response: null
  };
}

export function getPaymentStatus(amount: number, paidAmount: number) {
  if (paidAmount <= 0) return "UNPAID" as const;
  if (paidAmount < amount) return "PARTIAL" as const;
  return "PAID" as const;
}
