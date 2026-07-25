"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { LinkModal } from "@/components/dashboard/LinkModal";
import { ToastProvider } from "@/components/ui/toast";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setUser(data.data.user);
      })
      .catch(() => {});
  }, []);

  const handleModalSuccess = () => {
    // Dispatch event to refresh links across dashboard pages
    window.dispatchEvent(new Event("link-created"));
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar
            onOpenCreateModal={() => setIsModalOpen(true)}
            userEmail={user?.email}
            userName={user?.name}
          />
          <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
            {children}
          </main>
        </div>

        <LinkModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleModalSuccess}
        />
      </div>
    </ToastProvider>
  );
}
