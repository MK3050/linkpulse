import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { AnalyticsService } from "@/services/analytics.service";
import { apiSuccess, apiError } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    const { searchParams } = new URL(req.url);
    const timeframe = (searchParams.get("timeframe") as any) || "30d";

    const analytics = await AnalyticsService.getLinkAnalytics(user.userId, id, timeframe);

    return apiSuccess(analytics);
  } catch (error: any) {
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to fetch link analytics", 500);
  }
}
