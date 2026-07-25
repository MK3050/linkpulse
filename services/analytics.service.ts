import { prisma } from "@/lib/db/prisma";
import { NotFoundError, ForbiddenError } from "@/lib/api/errors";

export class AnalyticsService {
  static async getLinkAnalytics(userId: string, linkId: string, timeframe: "7d" | "30d" | "90d" = "30d") {
    const link = await prisma.link.findUnique({
      where: { id: linkId },
    });

    if (!link) {
      throw new NotFoundError("Link not found");
    }

    if (link.userId !== userId) {
      throw new ForbiddenError("You do not have permission to view analytics for this link");
    }

    const days = timeframe === "7d" ? 7 : timeframe === "90d" ? 90 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const clicks = await prisma.click.findMany({
      where: {
        linkId,
        timestamp: { gte: startDate },
      },
      orderBy: { timestamp: "desc" },
    });

    // 1. Time Series Chart Data (Group by date)
    const timeSeriesMap = new Map<string, number>();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      timeSeriesMap.set(dateStr, 0);
    }

    clicks.forEach((c) => {
      const dateStr = c.timestamp.toISOString().split("T")[0];
      if (timeSeriesMap.has(dateStr)) {
        timeSeriesMap.set(dateStr, (timeSeriesMap.get(dateStr) || 0) + 1);
      }
    });

    const clicksOverTime = Array.from(timeSeriesMap.entries()).map(([date, clicks]) => ({
      date,
      clicks,
    }));

    // 2. Aggregate breakdown helper
    const aggregateField = (field: keyof typeof clicks[0]) => {
      const countMap = new Map<string, number>();
      clicks.forEach((c) => {
        const val = (c[field] as string) || "Unknown";
        countMap.set(val, (countMap.get(val) || 0) + 1);
      });

      return Array.from(countMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
    };

    const topCountries = aggregateField("country").slice(0, 10);
    const topBrowsers = aggregateField("browser").slice(0, 10);
    const topDevices = aggregateField("device");
    const topReferrers = aggregateField("referrer").slice(0, 10);
    const topOS = aggregateField("os").slice(0, 10);

    const recentVisitors = clicks.slice(0, 20).map((c) => ({
      id: c.id,
      timestamp: c.timestamp,
      country: c.country || "Unknown",
      city: c.city || "Unknown",
      device: c.device || "Desktop",
      browser: c.browser || "Unknown",
      os: c.os || "Unknown",
      referrer: c.referrer || "Direct",
    }));

    return {
      link: {
        id: link.id,
        title: link.title,
        shortCode: link.shortCode,
        customAlias: link.customAlias,
        originalUrl: link.originalUrl,
        totalClicks: link.clicks,
        createdAt: link.createdAt,
      },
      timeframe,
      totalClicksInRange: clicks.length,
      clicksOverTime,
      topCountries,
      topBrowsers,
      topDevices,
      topReferrers,
      topOS,
      recentVisitors,
    };
  }

  static async getOverviewAnalytics(userId: string) {
    const totalLinks = await prisma.link.count({ where: { userId } });
    const activeLinks = await prisma.link.count({
      where: {
        userId,
        isActive: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });

    const links = await prisma.link.findMany({
      where: { userId },
      select: { id: true, clicks: true },
    });

    const totalClicks = links.reduce((sum, link) => sum + link.clicks, 0);

    // Get 30-day click activity across all links for user
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    const userLinkIds = links.map((l) => l.id);

    const clicks = await prisma.click.findMany({
      where: {
        linkId: { in: userLinkIds },
        timestamp: { gte: startDate },
      },
    });

    const timeSeriesMap = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      timeSeriesMap.set(dateStr, 0);
    }

    clicks.forEach((c) => {
      const dateStr = c.timestamp.toISOString().split("T")[0];
      if (timeSeriesMap.has(dateStr)) {
        timeSeriesMap.set(dateStr, (timeSeriesMap.get(dateStr) || 0) + 1);
      }
    });

    const clicksOverTime = Array.from(timeSeriesMap.entries()).map(([date, clicks]) => ({
      date,
      clicks,
    }));

    return {
      totalLinks,
      activeLinks,
      totalClicks,
      clicksOverTime,
    };
  }
}
