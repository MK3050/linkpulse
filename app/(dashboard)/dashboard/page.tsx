"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Link as LinkIcon, ArrowUpRight, Copy, Check, QrCode, Lock, BarChart2 } from "lucide-react";
import { StatCards } from "@/components/dashboard/StatCards";
import { ClicksOverTimeChart } from "@/components/dashboard/AnalyticsCharts";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, truncateUrl } from "@/lib/utils/formatters";
import { QRModal } from "@/components/dashboard/QRModal";
import { useToast } from "@/components/ui/toast";

export default function DashboardOverviewPage() {
  const { toast } = useToast();
  const [overview, setOverview] = useState<any>(null);
  const [recentLinks, setRecentLinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/analytics/overview").then((res) => res.json()),
      fetch("/api/links?limit=5").then((res) => res.json()),
    ])
      .then(([overviewRes, linksRes]) => {
        if (overviewRes.success) setOverview(overviewRes.data);
        if (linksRes.success) setRecentLinks(linksRes.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    window.addEventListener("link-created", fetchData);
    return () => window.removeEventListener("link-created", fetchData);
  }, []);

  const copyShortLink = (shortCode: string, id: string) => {
    const fullUrl = `${window.location.origin}/${shortCode}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    toast("Link copied to clipboard", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="space-y-6">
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
      {/* Page Title Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Overview</h1>
        <p className="text-xs text-slate-400 mt-1">Real-time performance and link analytics</p>
      </div>

      {/* Metrics Cards */}
      <StatCards
        totalLinks={overview?.totalLinks || 0}
        activeLinks={overview?.activeLinks || 0}
        totalClicks={overview?.totalClicks || 0}
      />

      {/* Analytics Chart */}
      {overview?.clicksOverTime && (
        <ClicksOverTimeChart data={overview.clicksOverTime} />
      )}

      {/* Recent Links Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Short Links</CardTitle>
            <CardDescription>Your latest created shortened URLs</CardDescription>
          </div>
          <Link href="/dashboard/links">
            <Button size="sm" variant="outline">
              View All Links
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>

        {recentLinks.length > 0 ? (
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Short Code / Title</th>
                  <th className="py-3 px-4">Destination URL</th>
                  <th className="py-3 px-4">Clicks</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentLinks.map((link) => {
                  const shortUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/${link.customAlias || link.shortCode}`;
                  return (
                    <tr key={link.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-semibold text-white">
                        <div className="flex items-center gap-2">
                          <span className="text-indigo-400 font-mono">{link.customAlias || link.shortCode}</span>
                          {link.passwordHash && <span title="Password Protected"><Lock className="w-3 h-3 text-purple-400" /></span>}
                        </div>
                        {link.title && <p className="text-[11px] text-slate-400 font-normal mt-0.5">{link.title}</p>}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono">{truncateUrl(link.originalUrl)}</td>
                      <td className="py-3.5 px-4 font-semibold text-white">{link.clicks}</td>
                      <td className="py-3.5 px-4">
                        {link.isActive ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Disabled</Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{formatDate(link.createdAt)}</td>
                      <td className="py-3.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => copyShortLink(link.customAlias || link.shortCode, link.id)}
                          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                          title="Copy Link"
                        >
                          {copiedId === link.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => setQrUrl(shortUrl)}
                          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                          title="Show QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        <Link href={`/dashboard/analytics/${link.id}`}>
                          <button
                            className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg hover:bg-slate-800 transition"
                            title="Analytics"
                          >
                            <BarChart2 className="w-4 h-4" />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 text-sm">
            No links created yet. Click "Create Link" above to shorten your first URL.
          </div>
        )}
      </Card>

      <QRModal
        isOpen={Boolean(qrUrl)}
        onClose={() => setQrUrl(null)}
        url={qrUrl || ""}
      />
    </div>
  );
}
