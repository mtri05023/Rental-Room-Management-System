import { NextRequest } from "next/server";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { isNonEmptyString } from "@/lib/validations";

type RouteContext = { params: Promise<{ tenantId: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { tenantId } = await params;
    const body = await request.json();
    return successResponse(await prisma.tenant.update({ where: { id: tenantId }, data: {
      fullName: isNonEmptyString(body.fullName) ? body.fullName.trim() : undefined,
      phone: isNonEmptyString(body.phone) ? body.phone.trim() : undefined,
      email: isNonEmptyString(body.email) ? body.email.trim() : null,
      identityNumber: isNonEmptyString(body.identityNumber) ? body.identityNumber.trim() : null,
      note: isNonEmptyString(body.note) ? body.note.trim() : null
    }}));
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const { tenantId } = await params;
    await prisma.tenant.delete({ where: { id: tenantId } });
    return successResponse({ id: tenantId });
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
