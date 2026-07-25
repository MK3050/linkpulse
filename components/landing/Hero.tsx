"use client";

import { useState } from "react";
import Link from "next/link";
import { Link2, ArrowRight, Sparkles, Copy, Check, Lock, BarChart3, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Hero() {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [shortenedUrl, setShortenedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleQuickShorten = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setTimeout(() => {
      const code = alias || Math.random().toString(36).substring(2, 9);
      setShortenedUrl(`${process.env.NEXT_PUBLIC_APP_URL || "https://linkpulse.vercel.app"}/${code}`);
      setLoading(false);
    }, 600);
  };

  const copyToClipboard = () => {
    if (shortenedUrl) {
      navigator.clipboard.writeText(shortenedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="relative pt-32 pb-20 md:pt-44 md:pb-32 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-indigo-600/20 to-purple-600/20 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-8 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Shortener & Analytics</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
          Shorten links, <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            amplify audience reach.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
          LinkPulse turns lengthy URLs into concise, password-protected short links with real-time visitor analytics, custom aliases, and enterprise security.
        </p>

        {/* Interactive Shortener Card */}
        <div className="mt-12 max-w-2xl mx-auto bg-slate-900/80 border border-slate-800 backdrop-blur-xl rounded-2xl p-4 sm:p-6 shadow-2xl">
          <form onSubmit={handleQuickShorten} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste your long link here (e.g. https://github.com/...)"
                icon={<Link2 className="w-4 h-4" />}
                required
              />
            </div>
            <div className="w-full sm:w-40">
              <Input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="Alias (opt)"
              />
            </div>
            <Button type="submit" isLoading={loading} className="shrink-0">
              <span>Shorten</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </form>

          {/* Result Box */}
          {shortenedUrl && (
            <div className="mt-4 p-4 bg-slate-950/80 border border-indigo-500/30 rounded-xl flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-2">
              <div className="text-left truncate">
                <span className="text-xs text-slate-400 block mb-0.5">Your Shortened Link</span>
                <span className="text-sm font-semibold text-indigo-400 truncate">{shortenedUrl}</span>
              </div>
              <Button size="sm" variant="secondary" onClick={copyToClipboard}>
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span className="ml-1.5">{copied ? "Copied" : "Copy"}</span>
              </Button>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/signup">
            <Button size="lg" className="w-full sm:w-auto">
              Get Started for Free
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Live Dashboard Demo
            </Button>
          </Link>
        </div>

        {/* Feature Pills */}
        <div className="mt-12 pt-8 border-t border-slate-800/60 grid grid-cols-2 md:grid-cols-4 gap-4 text-slate-400 text-xs font-medium">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Redis Cache Powered</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Lock className="w-4 h-4 text-purple-400" />
            <span>Password Protection</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <BarChart3 className="w-4 h-4 text-pink-400" />
            <span>Real-time Analytics</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Custom Expiration</span>
          </div>
        </div>
      </div>
    </section>
  );
}
