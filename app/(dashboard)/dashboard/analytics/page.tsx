"use client";

import { useEffect, useState } from "react";
import { ClicksOverTimeChart } from "@/components/dashboard/AnalyticsCharts";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCards } from "@/components/dashboard/StatCards";

export default function GlobalAnalyticsPage() {
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/overview")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setOverview(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Global Analytics</h1>
        <p className="text-xs text-slate-400 mt-1">Aggregate traffic insights across all your shortened links</p>
      </div>

      <StatCards
        totalLinks={overview?.totalLinks || 0}
        activeLinks={overview?.activeLinks || 0}
        totalClicks={overview?.totalClicks || 0}
      />

      {overview?.clicksOverTime && (
        <ClicksOverTimeChart data={overview.clicksOverTime} />
      )}
    </div>
  );
}
