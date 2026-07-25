"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, LogOut, User, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopbarProps {
  onOpenCreateModal?: () => void;
  userEmail?: string;
  userName?: string;
}

export function Topbar({ onOpenCreateModal, userEmail, userName }: TopbarProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  return (
    <header className="h-16 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 flex items-center justify-between z-20">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-bold text-white tracking-tight hidden sm:block">Dashboard</h1>
      </div>

      <div className="flex items-center gap-3">
        {onOpenCreateModal && (
          <Button size="sm" onClick={onOpenCreateModal}>
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Create Link</span>
          </Button>
        )}

        <div className="h-6 w-[1px] bg-slate-800 hidden sm:block" />

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-indigo-500/20">
              {userName ? userName.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">{userName || "User"}</p>
              <p className="text-[10px] text-slate-400 leading-tight truncate max-w-[120px]">{userEmail}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            title="Log Out"
            className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-900 rounded-xl transition border border-transparent hover:border-slate-800"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
