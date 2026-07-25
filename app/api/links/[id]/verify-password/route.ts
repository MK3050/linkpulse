import { NextRequest } from "next/server";
import { LinkService } from "@/services/link.service";
import { verifyPasswordSchema } from "@/validators/link.schema";
import { apiSuccess, apiError } from "@/lib/api/response";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const validatedData = verifyPasswordSchema.parse(body);

    const isValid = await LinkService.verifyLinkPassword(id, validatedData.password);

    if (!isValid) {
      return apiError("Incorrect link password", 401);
    }

    return apiSuccess({ verified: true }, "Password verified successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return apiError("Password is required", 422);
    }
    return apiError("Password verification failed", 500);
  }
}
