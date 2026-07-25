import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { AnalyticsService } from "@/services/analytics.service";
import { apiSuccess, apiError } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    const overview = await AnalyticsService.getOverviewAnalytics(user.userId);

    return apiSuccess(overview);
  } catch (error: any) {
    if (error instanceof AppError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to fetch overview analytics", 500);
  }
}
