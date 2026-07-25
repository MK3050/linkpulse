"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "How does LinkPulse achieve sub-millisecond redirection?",
    a: "LinkPulse uses an Upstash Redis cache layer in front of Neon PostgreSQL. When a user clicks your short link, Redis resolves the original URL in milliseconds without hitting the relational database.",
  },
  {
    q: "Can I password protect my shortened URLs?",
    a: "Yes! You can set an optional password during link creation. Visitors will be prompted with a secure password challenge screen before being redirected to the target URL.",
  },
  {
    q: "What visitor metrics does LinkPulse capture?",
    a: "LinkPulse records timestamped click counts, user device types (Desktop, Mobile, Tablet), operating systems, browser names, top geographic countries/cities, and referring websites while hashing IP addresses for user privacy.",
  },
  {
    q: "How does Custom Alias collision prevention work?",
    a: "When you specify a custom alias, LinkPulse checks both Redis and PostgreSQL transactions to ensure the slug is unique and does not match any reserved application routes.",
  },
  {
    q: "Is LinkPulse suitable for enterprise workloads?",
    a: "Absolutely. LinkPulse is architected with clean modular layers, JWT token rotation authentication, Zod client/server validation, and normalized SQL indexes ready for production deployment.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="py-24 bg-slate-900/40 relative border-t border-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Got questions? We've got answers.
          </p>
        </div>

        <div className="mt-12 space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition"
            >
              <button
                onClick={() => toggle(idx)}
                className="w-full p-6 text-left flex items-center justify-between gap-4 focus:outline-none"
              >
                <span className="text-base font-semibold text-white">{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                    openIndex === idx ? "rotate-180 text-indigo-400" : ""
                  }`}
                />
              </button>
              {openIndex === idx && (
                <div className="px-6 pb-6 text-sm text-slate-400 leading-relaxed border-t border-slate-800/60 pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
