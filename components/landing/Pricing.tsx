import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for individuals and side projects.",
    features: [
      "Up to 100 Short Links",
      "Standard Analytics (30 days)",
      "Random & Custom Aliases",
      "QR Code Generator",
      "Community Support",
    ],
    cta: "Start Free",
    popular: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    description: "For creators, startups, and growth marketers.",
    features: [
      "Unlimited Short Links",
      "90-Day Deep Click Analytics",
      "Password Protected Links",
      "Custom Expiration Dates",
      "Bulk Link Management",
      "Priority Email Support",
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "$49",
    period: "/month",
    description: "For teams requiring custom domains & SLAs.",
    features: [
      "Everything in Pro",
      "Custom Domain Support",
      "Unlimited Click History",
      "Dedicated Redis Instance",
      "API Access & Webhooks",
      "24/7 Phone & Slack Support",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export function Pricing() {
  return (
    <section className="py-24 bg-slate-950 relative border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
            Pricing Plans
          </h2>
          <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Transparent pricing for teams of any scale.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-8 relative flex flex-col justify-between transition ${
                plan.popular
                  ? "bg-slate-900 border-2 border-indigo-500 shadow-2xl shadow-indigo-500/10 scale-105 z-10"
                  : "bg-slate-900/60 border border-slate-800"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Most Popular
                </div>
              )}

              <div>
                <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                <p className="text-xs text-slate-400 mt-1">{plan.description}</p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                  {plan.period && <span className="text-slate-400 text-sm">{plan.period}</span>}
                </div>

                <ul className="mt-8 space-y-3">
                  {plan.features.map((f, fIdx) => (
                    <li key={fIdx} className="flex items-center text-xs text-slate-300 gap-2.5">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link href="/signup">
                  <Button
                    variant={plan.popular ? "primary" : "outline"}
                    className="w-full"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
