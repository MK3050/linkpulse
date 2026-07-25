"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Calendar, Globe, Monitor, Compass } from "lucide-react";
import { ClicksOverTimeChart, DevicesPieChart, TopBarChart } from "@/components/dashboard/AnalyticsCharts";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime, truncateUrl } from "@/lib/utils/formatters";

export default function SingleLinkAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [timeframe, setTimeframe] = useState<"7d" | "30d" | "90d">("30d");
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/${id}?timeframe=${timeframe}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setAnalytics(json.data);
      })
      .finally(() => setLoading(false));
  }, [id, timeframe]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-72 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="py-12 text-center text-slate-400">
        Link analytics not found.
      </div>
    );
  }

  const { link, clicksOverTime, topCountries, topBrowsers, topDevices, topReferrers, recentVisitors } = analytics;

  return (
    <div className="space-y-8">
      {/* Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link href="/dashboard/links" className="text-xs text-indigo-400 font-semibold hover:underline inline-flex items-center mb-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            Back to Links
          </Link>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Analytics:</span>
            <span className="font-mono text-indigo-400">{link.customAlias || link.shortCode}</span>
          </h1>
          {link.title && <p className="text-xs text-slate-400 mt-0.5">{link.title}</p>}
          <a
            href={link.originalUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 mt-1 font-mono"
          >
            <span>{truncateUrl(link.originalUrl, 60)}</span>
            <ExternalLink className="w-3 h-3 text-slate-500" />
          </a>
        </div>

        {/* Timeframe Filter Buttons */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl shrink-0">
          {(["7d", "30d", "90d"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                timeframe === t
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t === "7d" ? "7 Days" : t === "30d" ? "30 Days" : "90 Days"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Clicks Chart */}
      <ClicksOverTimeChart data={clicksOverTime} />

      {/* Demographic Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DevicesPieChart data={topDevices} />
        <TopBarChart
          title="Top Countries"
          description="Geographic location of visitors"
          data={topCountries}
        />
        <TopBarChart
          title="Top Browsers"
          description="Browser applications used by visitors"
          data={topBrowsers}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TopBarChart
          title="Top Referrers"
          description="Websites sending traffic to your short link"
          data={topReferrers}
        />
        <Card>
          <CardHeader>
            <CardTitle>Link Summary</CardTitle>
            <CardDescription>Key metadata & total engagement</CardDescription>
          </CardHeader>
          <div className="space-y-3 text-xs mt-2">
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Total Lifetime Clicks:</span>
              <span className="font-bold text-white text-sm">{link.totalClicks}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Clicks in Selected Window:</span>
              <span className="font-bold text-indigo-400 text-sm">{analytics.totalClicksInRange}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Short Code:</span>
              <span className="font-mono text-white">{link.shortCode}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Custom Alias:</span>
              <span className="font-mono text-white">{link.customAlias || "None"}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Visitors Log Stream */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Visitors Stream</CardTitle>
          <CardDescription>Granular visitor logs (hashed IP for privacy compliance)</CardDescription>
        </CardHeader>

        {recentVisitors.length > 0 ? (
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Country / City</th>
                  <th className="py-3 px-4">Device</th>
                  <th className="py-3 px-4">Browser / OS</th>
                  <th className="py-3 px-4">Referrer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {recentVisitors.map((vis: any) => (
                  <tr key={vis.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 text-slate-400">{formatDateTime(vis.timestamp)}</td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {vis.country} {vis.city !== "Unknown" ? `(${vis.city})` : ""}
                    </td>
                    <td className="py-3 px-4 text-slate-300">{vis.device}</td>
                    <td className="py-3 px-4 text-indigo-400">
                      {vis.browser} / {vis.os}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{vis.referrer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-500 text-xs">
            No clicks recorded in this timeframe yet.
          </div>
        )}
      </Card>
    </div>
  );
}
