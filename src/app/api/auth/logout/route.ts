import { successResponse } from "@/lib/api-response";
import { getAdminSessionCookieOptions } from "@/lib/admin-auth";

export async function POST() {
  const response = successResponse({ message: "Logged out" });
  response.cookies.set({
    ...getAdminSessionCookieOptions(),
    value: "",
    maxAge: 0
  });
  return response;
}
