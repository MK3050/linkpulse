import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { LinkService } from "@/services/link.service";
import { createLinkSchema } from "@/validators/link.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    const body = await req.json();
    const validatedData = createLinkSchema.parse(body);

    const link = await LinkService.createLink(user.userId, validatedData);

    return apiSuccess(link, "Short link created successfully", 201);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return apiError(error.errors[0]?.message || "Validation error", 422, error.errors);
    }
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("Create Link Error:", error);
    return apiError("Failed to create link", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    const { searchParams } = new URL(req.url);

    const query = {
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 10,
      search: searchParams.get("search") || undefined,
      status: (searchParams.get("status") as any) || "all",
      sortBy: (searchParams.get("sortBy") as any) || "createdAt",
      sortOrder: (searchParams.get("sortOrder") as any) || "desc",
    };

    const result = await LinkService.getUserLinks(user.userId, query);

    return apiSuccess(result.links, "Links retrieved successfully", 200, result.meta);
  } catch (error: any) {
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("Get Links Error:", error);
    return apiError("Failed to fetch links", 500);
  }
}
