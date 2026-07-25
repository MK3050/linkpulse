import { NextRequest } from "next/server";
import { AuthService } from "@/services/auth.service";
import { apiSuccess } from "@/lib/api/response";
import { clearAuthCookies, REFRESH_TOKEN_COOKIE } from "@/lib/auth/cookies";

export async function POST(req: NextRequest) {
  try {
    const rawRefreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    await AuthService.logout(rawRefreshToken);

    const response = apiSuccess(null, "Logged out successfully", 200);
    return clearAuthCookies(response);
  } catch {
    const response = apiSuccess(null, "Logged out", 200);
    return clearAuthCookies(response);
  }
}
