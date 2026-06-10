import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { createAdminSessionToken, getAdminSessionCookieOptions } from "@/lib/admin-auth";
import { isNonEmptyString } from "@/lib/validations";
import { verifyAdminLogin } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!isNonEmptyString(body.email) || !isNonEmptyString(body.password)) {
      return errorResponse("Email va mat khau la bat buoc");
    }

    const user = await verifyAdminLogin(body.email.trim(), body.password);

    if (!user) {
      return errorResponse("Email hoac mat khau khong dung", 401);
    }

    const { password, ...safeUser } = user;
    void password;

    const response = successResponse(safeUser);
    response.cookies.set({
      ...getAdminSessionCookieOptions(),
      value: createAdminSessionToken({
        userId: user.id,
        email: user.email,
        role: "ADMIN"
      })
    });

    return response;
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
