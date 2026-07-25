import { Link, ShieldCheck, BarChart3, ArrowRight } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Paste & Customize URL",
    description: "Input any destination URL, assign a custom alias, set an optional expiration date, or lock with a password.",
    icon: Link,
  },
  {
    step: "02",
    title: "Sub-Millisecond Speed",
    description: "Our Redis cache layer verifies parameters and routes visitors instantly using high-performance HTTP 302 redirects.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Track Real-time Analytics",
    description: "Inspect total clicks, visitor geographic distribution, devices, operating systems, and referrers in your dashboard.",
    icon: BarChart3,
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-slate-900/40 relative border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-xs font-semibold text-purple-400 uppercase tracking-widest">
            Workflow
          </h2>
          <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            How LinkPulse Works in 3 Steps
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((s, idx) => (
            <div
              key={idx}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 relative flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-4xl font-extrabold text-slate-700 tracking-tighter">
                    {s.step}
                  </span>
                  <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
                    <s.icon className="w-6 h-6" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
