import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { LinkService } from "@/services/link.service";
import { updateLinkSchema } from "@/validators/link.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    const link = await LinkService.getLinkById(user.userId, id);

    return apiSuccess(link);
  } catch (error: any) {
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to fetch link", 500);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    const body = await req.json();
    const validatedData = updateLinkSchema.parse(body);

    const updatedLink = await LinkService.updateLink(user.userId, id, validatedData);

    return apiSuccess(updatedLink, "Link updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return apiError(error.errors[0]?.message || "Validation error", 422, error.errors);
    }
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to update link", 500);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    await LinkService.deleteLink(user.userId, id);

    return apiSuccess(null, "Link deleted successfully");
  } catch (error: any) {
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to delete link", 500);
  }
}
