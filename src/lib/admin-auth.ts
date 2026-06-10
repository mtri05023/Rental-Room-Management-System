import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "admin_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

type AdminSessionPayload = {
  userId: string;
  email: string;
  role: "ADMIN";
  exp: number;
};

function secret() {
  return process.env.ADMIN_SESSION_SECRET || "change-me";
}

function base64UrlEncode(value: string) {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createAdminSessionToken(payload: Omit<AdminSessionPayload, "exp">) {
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE
    })
  );
  return `${body}.${sign(body)}`;
}

export function verifyAdminSessionToken(token?: string): AdminSessionPayload | null {
  if (!token) return null;

  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = sign(body);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(body)) as AdminSessionPayload;
    if (payload.role !== "ADMIN" || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getAdminSessionCookieOptions() {
  return {
    name: COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE
  };
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const session = verifyAdminSessionToken(cookieStore.get(COOKIE_NAME)?.value);

  if (!session) return null;

  return prisma.user.findUnique({
    where: { id: session.userId }
  });
}

export function getAdminSessionFromRequest(request: NextRequest) {
  return verifyAdminSessionToken(request.cookies.get(COOKIE_NAME)?.value);
}

export async function requireAdminFromRequest(request: NextRequest) {
  const session = getAdminSessionFromRequest(request);
  if (!session) return null;

  return prisma.user.findUnique({
    where: { id: session.userId }
  });
}

export { COOKIE_NAME };
