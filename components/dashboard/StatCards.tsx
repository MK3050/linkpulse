import { Link as LinkIcon, Activity, BarChart3, TrendingUp } from "lucide-react";
import { formatNumber } from "@/lib/utils/formatters";

interface StatCardsProps {
  totalLinks: number;
  activeLinks: number;
  totalClicks: number;
}

export function StatCards({ totalLinks, activeLinks, totalClicks }: StatCardsProps) {
  const avgClicks = totalLinks > 0 ? (totalClicks / totalLinks).toFixed(1) : "0";

  const stats = [
    {
      title: "Total Links",
      value: formatNumber(totalLinks),
      subtext: `${activeLinks} active links`,
      icon: LinkIcon,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      title: "Active Links",
      value: formatNumber(activeLinks),
      subtext: `${totalLinks - activeLinks} expired/disabled`,
      icon: Activity,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Total Clicks",
      value: formatNumber(totalClicks),
      subtext: "Across all shortened links",
      icon: BarChart3,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    },
    {
      title: "Avg Clicks / Link",
      value: avgClicks,
      subtext: "Platform engagement ratio",
      icon: TrendingUp,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, idx) => (
        <div
          key={idx}
          className="bg-slate-900/70 border border-slate-800/80 backdrop-blur-md rounded-2xl p-5 shadow-xl flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{stat.title}</p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">{stat.value}</h3>
            <p className="text-[11px] text-slate-500 mt-1">{stat.subtext}</p>
          </div>
          <div className={`p-3 rounded-2xl border ${stat.color}`}>
            <stat.icon className="w-5 h-5" />
          </div>
        </div>
      ))}
    </div>
  );
}
