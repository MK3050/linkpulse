import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { AuthService } from "@/services/auth.service";
import { apiSuccess, apiError } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";

export async function GET(req: NextRequest) {
  try {
    const authUser = await getAuthUser(req);
    const user = await AuthService.getCurrentUser(authUser.userId);

    return apiSuccess({ user });
  } catch (error: any) {
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Unauthenticated", 401);
  }
}
