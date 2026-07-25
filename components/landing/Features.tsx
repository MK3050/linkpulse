import { Zap, Shield, BarChart2, Globe, Clock, Key, Sparkles, Sliders } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Sub-Millisecond Redirection",
    description: "Powered by Upstash Redis caching and edge execution, ensuring instant HTTP 302 redirects.",
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: BarChart2,
    title: "Granular Click Analytics",
    description: "Track OS, browser, device, top countries, referrers, and daily clicks with visual Recharts charts.",
    color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    icon: Key,
    title: "Password-Protected Links",
    description: "Restrict sensitive URLs behind bcrypt-hashed password challenges before access.",
    color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
  {
    icon: Clock,
    title: "Custom Expiration Dates",
    description: "Schedule auto-expiring links for limited-time promotions, campaigns, or secure sharing.",
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    icon: Globe,
    title: "Custom Branded Aliases",
    description: "Replace random strings with memorable, branded short slugs like linkpulse.vercel.app/summer-sale.",
    color: "text-pink-400 bg-pink-500/10 border-pink-500/20",
  },
  {
    icon: Shield,
    title: "Enterprise JWT Security",
    description: "HttpOnly cookie authentication with refresh token rotation and bcrypt password protection.",
    color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
];

export function Features() {
  return (
    <section className="py-24 bg-slate-950 relative border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
            Capabilities & Architecture
          </h2>
          <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Everything you need for link control & insights.
          </p>
          <p className="mt-4 text-slate-400 text-sm sm:text-base">
            Built from the ground up with clean architecture, strict TypeScript, and battle-tested databases.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((item, idx) => (
            <div
              key={idx}
              className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700 transition-all duration-300 hover:-translate-y-1 group"
            >
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 ${item.color}`}>
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
