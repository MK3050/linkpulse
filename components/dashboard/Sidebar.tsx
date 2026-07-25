"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Link2, LayoutDashboard, Link as LinkIcon, BarChart3, Settings, User } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Links", href: "/dashboard/links", icon: LinkIcon },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800/80 flex flex-col justify-between shrink-0 hidden md:flex">
      <div>
        {/* Brand */}
        <div className="h-16 px-6 flex items-center border-b border-slate-800/60">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl text-white shadow-md shadow-indigo-500/20">
              <Link2 className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg text-white tracking-tight">LinkPulse</span>
          </Link>
        </div>

        {/* Nav Links */}
        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition",
                  isActive
                    ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/20 shadow-sm"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/60"
                )}
              >
                <item.icon className={cn("w-4 h-4", isActive ? "text-indigo-400" : "text-slate-500")} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer info */}
      <div className="p-4 border-t border-slate-800/60">
        <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-xs text-slate-400">
          <p className="font-semibold text-slate-300">LinkPulse Enterprise</p>
          <p className="mt-0.5 text-[11px] text-slate-500">v1.0.0 • Neon + Redis</p>
        </div>
      </div>
    </aside>
  );
}
