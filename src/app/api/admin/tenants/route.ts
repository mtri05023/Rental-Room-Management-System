import { NextRequest } from "next/server";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { isNonEmptyString } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    return successResponse(await prisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        contracts: {
          include: {
            room: {
              include: {
                boardingHouse: true
              }
            },
            payments: {
              orderBy: [
                { year: "desc" },
                { month: "desc" }
              ]
            }
          },
          orderBy: { createdAt: "desc" }
        }
      }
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
    if (!isNonEmptyString(body.fullName) || !isNonEmptyString(body.phone)) return errorResponse("Ten va so dien thoai la bat buoc");
    return successResponse(await prisma.tenant.create({ data: {
      fullName: body.fullName.trim(),
      phone: body.phone.trim(),
      email: isNonEmptyString(body.email) ? body.email.trim() : undefined,
      identityNumber: isNonEmptyString(body.identityNumber) ? body.identityNumber.trim() : undefined,
      note: isNonEmptyString(body.note) ? body.note.trim() : undefined
    }}), 201);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
