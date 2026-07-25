import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { UserService } from "@/services/user.service";
import { changePasswordSchema } from "@/validators/user.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    const body = await req.json();
    const validatedData = changePasswordSchema.parse(body);

    await UserService.changePassword(user.userId, validatedData);

    return apiSuccess(null, "Password changed successfully. Please log in again if required.");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return apiError(error.errors[0]?.message || "Validation error", 422);
    }
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to change password", 500);
  }
}
