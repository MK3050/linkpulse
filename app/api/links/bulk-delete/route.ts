import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { LinkService } from "@/services/link.service";
import { bulkDeleteSchema } from "@/validators/link.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    const body = await req.json();
    const validatedData = bulkDeleteSchema.parse(body);

    const result = await LinkService.bulkDeleteLinks(user.userId, validatedData.ids);

    return apiSuccess(result, `${result.count} links deleted successfully`);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return apiError(error.errors[0]?.message || "Validation error", 422);
    }
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Bulk delete failed", 500);
  }
}
