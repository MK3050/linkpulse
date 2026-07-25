import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { UserService } from "@/services/user.service";
import { apiSuccess, apiError } from "@/lib/api/response";
import { clearAuthCookies } from "@/lib/auth/cookies";
import { AppError } from "@/lib/api/errors";

export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    const body = await req.json();

    if (!body.password) {
      return apiError("Password is required to confirm account deletion", 400);
    }

    await UserService.deleteAccount(user.userId, body.password);

    const response = apiSuccess(null, "Account deleted successfully");
    return clearAuthCookies(response);
  } catch (error: any) {
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to delete account", 500);
  }
}
