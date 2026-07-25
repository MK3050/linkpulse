import { NextRequest } from "next/server";
import { AuthService } from "@/services/auth.service";
import { apiSuccess, apiError } from "@/lib/api/response";
import { setAuthCookies, clearAuthCookies, REFRESH_TOKEN_COOKIE } from "@/lib/auth/cookies";
import { AppError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const rawRefreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    if (!rawRefreshToken) {
      const resp = apiError("Refresh token missing", 401);
      return clearAuthCookies(resp);
    }

    const result = await AuthService.refreshTokens(rawRefreshToken);

    const response = apiSuccess(
      { user: result.user },
      "Token refreshed successfully",
      200
    );

    return setAuthCookies(response, result.accessToken, result.refreshToken);
  } catch (error: any) {
    if (error instanceof AppError) {
      const resp = apiError(error.message, error.statusCode);
      return clearAuthCookies(resp);
    }
    const resp = apiError("Failed to refresh token", 401);
    return clearAuthCookies(resp);
  }
}
