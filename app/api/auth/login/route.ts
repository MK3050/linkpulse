import { NextRequest } from "next/server";
import { AuthService } from "@/services/auth.service";
import { loginSchema } from "@/validators/auth.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import { setAuthCookies } from "@/lib/auth/cookies";
import { AppError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = loginSchema.parse(body);

    const result = await AuthService.login(validatedData);

    const response = apiSuccess(
      { user: result.user },
      "Logged in successfully",
      200
    );

    return setAuthCookies(response, result.accessToken, result.refreshToken);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return apiError(error.errors[0]?.message || "Validation failed", 422, error.errors);
    }
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("Login Route Error:", error);
    return apiError("Internal server error", 500);
  }
}
