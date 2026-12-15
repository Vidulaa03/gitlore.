"use client";

import { motion } from "framer-motion";
import { Github, Share2, Sparkles } from "lucide-react";
import { ScribbleArrow } from "@/components/animations/FloatingElements";

const STEPS = [
  {
    number: "01",
    title: "CONNECT YOUR GITHUB",
    copy: "Sign in with official GitHub OAuth. Pick public repos only or opt into private repo stats — we never ask for write access.",
    bg: "bg-[#D5FF36]",
    ink: "text-[#151515]",
    badge: "30 SECONDS · READ-ONLY",
    rotate: "-rotate-1",
    icon: Github,
  },
  {
    number: "02",
    title: "DISCOVER YOUR LORE",
    copy: "Swipe through 10 animated story slides, play 5 timed Arcade games (Commit or Cap?, Debug This Mess, Build in 60), and unlock 8 internet badges.",
    bg: "bg-[#7957FF]",
    ink: "text-[#F5F1E8]",
    badge: "INTERACTIVE WRAPPED",
    rotate: "rotate-1",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "SHARE YOUR LEGEND",
    copy: "Export your Starter Pack, 6-slide Wrapped Carousel, Coding Confessions, or 5-category GitHub Roast — and challenge your group chat.",
    bg: "bg-[#FF5738]",
    ink: "text-[#F5F1E8]",
    badge: "STORY · SQUARE · LINKEDIN",
    rotate: "-rotate-1",
    icon: Share2,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative border-b-[3px] border-[#151515] bg-[#151515] bg-halftone-light py-16 text-[#F5F1E8] sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-lg border-2 border-[#F5F1E8] bg-[#FF79B9] px-3 py-1 font-mono-lore text-xs font-bold uppercase tracking-widest text-[#151515]">
              HOW GITWRAPPED WORKS
            </span>
            <h2 className="mt-4 font-punch text-4xl leading-[0.95] uppercase sm:text-6xl">
              FROM RAW COMMITS TO{" "}
              <span className="text-[#D5FF36]">MAIN CHARACTER</span> ENERGY.
            </h2>
          </div>
          <p className="max-w-sm font-display text-base text-[#F5F1E8]/80">
            Built for everyone with a GitHub account — whether you shipped 12
            commits in your first semester or 2,000 across open source.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.article
                key={step.number}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                whileHover={{ y: -6, rotate: 0 }}
                className={`relative flex flex-col justify-between rounded-3xl border-[3px] border-[#151515] p-7 shadow-[8px_8px_0px_#F5F1E8] ${step.bg} ${step.ink} ${step.rotate}`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="font-punch text-6xl leading-none tracking-tighter opacity-95">
                      {step.number}
                    </span>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-[#151515] bg-[#F5F1E8] text-[#151515] shadow-[3px_3px_0px_#151515]">
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="mt-6 inline-block rounded-md border-2 border-[#151515] bg-[#F5F1E8] px-2.5 py-0.5 font-mono-lore text-[11px] font-bold text-[#151515]">
                    {step.badge}
                  </div>

                  <h3 className="mt-4 font-punch text-2xl leading-tight uppercase sm:text-3xl">
                    {step.number} — {step.title}
                  </h3>

                  <p className="mt-3 font-display text-base font-medium leading-relaxed opacity-90">
                    {step.copy}
                  </p>
                </div>

                {index < 2 ? (
                  <ScribbleArrow
                    className="mt-6 hidden h-8 w-24 self-end lg:block"
                    stroke={step.ink === "text-[#151515]" ? "#151515" : "#F5F1E8"}
                  />
                ) : (
                  <div className="mt-6 font-mono-lore text-xs font-bold uppercase tracking-wider">
                    ★ Ready in under a minute
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
