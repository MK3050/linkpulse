import Link from "next/link";
import { Link2, Github, Twitter, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 py-16 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2 text-white font-bold text-lg">
              <div className="p-1.5 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-lg text-white">
                <Link2 className="w-4 h-4" />
              </div>
              <span>LinkPulse</span>
            </Link>
            <p className="text-slate-400 max-w-sm leading-relaxed">
              Enterprise URL shortener & real-time analytics platform built with Next.js 15, React 19, Prisma, Neon PostgreSQL, and Upstash Redis.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider mb-3">Product</h4>
            <ul className="space-y-2">
              <li><Link href="#features" className="hover:text-white transition">Features</Link></li>
              <li><Link href="#pricing" className="hover:text-white transition">Pricing</Link></li>
              <li><Link href="/login" className="hover:text-white transition">Dashboard</Link></li>
              <li><Link href="/signup" className="hover:text-white transition">Sign Up</Link></li>
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider mb-3">Resources</h4>
            <ul className="space-y-2">
              <li><a href="https://neon.tech" target="_blank" rel="noreferrer" className="hover:text-white transition">Neon PostgreSQL</a></li>
              <li><a href="https://upstash.com" target="_blank" rel="noreferrer" className="hover:text-white transition">Upstash Redis</a></li>
              <li><a href="https://nextjs.org" target="_blank" rel="noreferrer" className="hover:text-white transition">Next.js 15 Docs</a></li>
              <li><a href="https://prisma.io" target="_blank" rel="noreferrer" className="hover:text-white transition">Prisma ORM</a></li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider mb-3">Legal</h4>
            <ul className="space-y-2">
              <li><span className="hover:text-white transition cursor-pointer">Privacy Policy</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Terms of Service</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Security Policy</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} LinkPulse Inc. All rights reserved.</p>
          <div className="flex items-center space-x-4">
            <span className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:text-white cursor-pointer transition">
              <Github className="w-4 h-4" />
            </span>
            <span className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:text-white cursor-pointer transition">
              <Twitter className="w-4 h-4" />
            </span>
            <span className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:text-white cursor-pointer transition">
              <Linkedin className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
