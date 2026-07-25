import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { UserService } from "@/services/user.service";
import { updateProfileSchema } from "@/validators/user.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";

export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    const body = await req.json();
    const validatedData = updateProfileSchema.parse(body);

    const updatedUser = await UserService.updateProfile(user.userId, validatedData);

    return apiSuccess(updatedUser, "Profile updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return apiError(error.errors[0]?.message || "Validation error", 422);
    }
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to update profile", 500);
  }
}
