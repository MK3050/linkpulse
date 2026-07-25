import Link from "next/link";
import { Link2, ArrowRight, Shield, BarChart3, Lock, Zap } from "lucide-react";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Pricing } from "@/components/landing/Pricing";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "LinkPulse - Enterprise URL Shortener & Visitor Analytics Platform",
  description:
    "Shorten URLs with sub-millisecond Redis redirection, password protection, custom expiration, and real-time visitor analytics.",
  openGraph: {
    title: "LinkPulse - Enterprise URL Shortener",
    description: "Amplify your audience reach with custom branded links and real-time click tracking.",
    url: "https://linkpulse.vercel.app",
    siteName: "LinkPulse",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LinkPulse - Enterprise URL Shortener",
    description: "Shorten links with Redis fast redirects and visitor analytics.",
  },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Navigation Header */}
      <header className="fixed top-0 inset-x-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-white font-bold text-lg">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <Link2 className="w-5 h-5" />
            </div>
            <span className="tracking-tight text-xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-indigo-200 bg-clip-text text-transparent">
              LinkPulse
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#how-it-works" className="hover:text-white transition">How it Works</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
            <a href="#faq" className="hover:text-white transition">FAQ</a>
          </nav>

          <div className="flex items-center space-x-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log In</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Hero />
        <div id="features"><Features /></div>
        <div id="how-it-works"><HowItWorks /></div>
        <div id="pricing"><Pricing /></div>
        <div id="faq"><FAQ /></div>

        {/* Bottom CTA Banner */}
        <section className="py-20 bg-gradient-to-r from-indigo-900/40 via-purple-900/40 to-slate-900 border-t border-slate-800 relative overflow-hidden">
          <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Ready to power up your links?
            </h2>
            <p className="mt-4 text-slate-300 text-base sm:text-lg max-w-2xl mx-auto">
              Join thousands of developers, creators, and teams tracking millions of clicks with LinkPulse.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Link href="/signup">
                <Button size="lg">
                  Create Free Account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
