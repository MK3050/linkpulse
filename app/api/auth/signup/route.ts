import { NextRequest } from "next/server";
import { AuthService } from "@/services/auth.service";
import { signupSchema } from "@/validators/auth.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import { setAuthCookies } from "@/lib/auth/cookies";
import { AppError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = signupSchema.parse(body);

    const result = await AuthService.signup(validatedData);

    const response = apiSuccess(
      { user: result.user },
      "Account created successfully",
      201
    );

    return setAuthCookies(response, result.accessToken, result.refreshToken);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return apiError(error.errors[0]?.message || "Validation failed", 422, error.errors);
    }
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("Signup Route Error:", error);
    return apiError("Internal server error", 500);
  }
}
