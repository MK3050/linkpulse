"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Copy,
  Check,
  QrCode,
  Edit2,
  Trash2,
  Lock,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, truncateUrl } from "@/lib/utils/formatters";
import { LinkModal } from "@/components/dashboard/LinkModal";
import { QRModal } from "@/components/dashboard/QRModal";
import { useToast } from "@/components/ui/toast";

export default function LinksManagementPage() {
  const { toast } = useToast();
  const [links, setLinks] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modals state
  const [editLink, setEditLink] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState<string | null>(null);

  const fetchLinks = (page = 1) => {
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "10",
      search,
      status: statusFilter,
    });

    fetch(`/api/links?${params.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setLinks(json.data);
          if (json.meta) setMeta(json.meta);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLinks(1);
  }, [search, statusFilter]);

  const handleCopy = (shortCode: string, id: string) => {
    const fullUrl = `${window.location.origin}/${shortCode}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    toast("Link copied to clipboard", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this short link?")) return;
    try {
      const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast("Link deleted successfully", "success");
        fetchLinks(meta.page);
      }
    } catch {
      toast("Failed to delete link", "error");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} selected links?`)) return;

    try {
      const res = await fetch("/api/links/bulk-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (res.ok) {
        toast(`${selectedIds.length} links deleted`, "success");
        setSelectedIds([]);
        fetchLinks(1);
      }
    } catch {
      toast("Bulk delete failed", "error");
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === links.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(links.map((l) => l.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Link Management</h1>
          <p className="text-xs text-slate-400 mt-1">Search, filter, edit, and organize all your short links</p>
        </div>

        {selectedIds.length > 0 && (
          <Button variant="danger" size="sm" onClick={handleBulkDelete}>
            <Trash2 className="w-4 h-4 mr-1.5" />
            <span>Delete Selected ({selectedIds.length})</span>
          </Button>
        )}
      </div>

      {/* Search & Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search by title, code, or URL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="expired">Expired Only</option>
              <option value="disabled">Disabled Only</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Links Table */}
      <Card>
        {loading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : links.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 w-8">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === links.length && links.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="py-3 px-4">Short Link / Title</th>
                  <th className="py-3 px-4">Destination URL</th>
                  <th className="py-3 px-4">Clicks</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {links.map((link) => {
                  const shortSlug = link.customAlias || link.shortCode;
                  const fullShortUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/${shortSlug}`;
                  const isSelected = selectedIds.includes(link.id);

                  return (
                    <tr
                      key={link.id}
                      className={`hover:bg-slate-800/40 transition ${
                        isSelected ? "bg-indigo-950/20" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(link.id)}
                          className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        <div className="flex items-center gap-2">
                          <span className="text-indigo-400 font-mono">{shortSlug}</span>
                          {link.passwordHash && (
                            <span title="Password Protected"><Lock className="w-3 h-3 text-purple-400" /></span>
                          )}
                        </div>
                        {link.title && (
                          <p className="text-[11px] text-slate-400 font-normal mt-0.5">{link.title}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono">
                        {truncateUrl(link.originalUrl)}
                      </td>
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
                          onClick={() => handleCopy(shortSlug, link.id)}
                          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                          title="Copy Link"
                        >
                          {copiedId === link.id ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => setQrUrl(fullShortUrl)}
                          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                          title="QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditLink(link);
                            setIsEditModalOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg hover:bg-slate-800 transition"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <Link href={`/dashboard/analytics/${link.id}`}>
                          <button
                            className="p-1.5 text-slate-400 hover:text-purple-400 rounded-lg hover:bg-slate-800 transition"
                            title="Analytics"
                          >
                            <BarChart2 className="w-4 h-4" />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDelete(link.id)}
                          className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-500 text-sm">
            No matching links found. Try adjusting your search query or filter.
          </div>
        )}

        {/* Pagination Bar */}
        {meta.totalPages > 1 && (
          <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing Page {meta.page} of {meta.totalPages} ({meta.total} total links)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={meta.page <= 1}
                onClick={() => fetchLinks(meta.page - 1)}
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={meta.page >= meta.totalPages}
                onClick={() => fetchLinks(meta.page + 1)}
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <LinkModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditLink(null);
        }}
        onSuccess={() => fetchLinks(meta.page)}
        editLink={editLink}
      />

      <QRModal
        isOpen={Boolean(qrUrl)}
        onClose={() => setQrUrl(null)}
        url={qrUrl || ""}
      />
    </div>
  );
}
