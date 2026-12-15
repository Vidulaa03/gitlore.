"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { FloatingDrift, StarBurstSticker } from "@/components/animations/FloatingElements";

export function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden bg-[#D5FF36] py-20 text-[#151515] sm:py-28">
      <FloatingDrift
        className="pointer-events-none absolute top-6 left-8 hidden h-24 w-24 md:block"
        yOffset={10}
        rotate={10}
      >
        <StarBurstSticker fill="#FF79B9" label="2026" />
      </FloatingDrift>
      <FloatingDrift
        className="pointer-events-none absolute right-10 bottom-6 hidden h-28 w-28 md:block"
        yOffset={12}
        rotate={-8}
        delay={0.4}
      >
        <StarBurstSticker fill="#7957FF" label="WRAPPED" />
      </FloatingDrift>

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#151515] bg-[#F5F1E8] px-4 py-1 font-mono-lore text-xs font-bold uppercase shadow-[3px_3px_0px_#151515]">
          <Sparkles className="h-3.5 w-3.5 text-[#FF5738]" />
          Ready in under 60 seconds
        </span>

        <h2 className="mt-6 font-punch text-4xl leading-[0.92] tracking-tight uppercase sm:text-6xl md:text-7xl">
          SO, WHAT&apos;S YOUR{" "}
          <span className="inline-block rotate-1 rounded-2xl border-[3px] border-[#151515] bg-[#FF5738] px-4 py-1 text-[#F5F1E8] shadow-[6px_6px_0px_#151515]">
            YOUR GITHUB YEAR?
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-xl font-display text-lg font-medium text-[#151515]/90 sm:text-xl">
          Connect your GitHub account to generate your personal 2026 story, or
          explore the interactive demo recap right now.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/connect"
            className="lore-btn inline-flex items-center gap-3 rounded-2xl bg-[#151515] px-8 py-4 font-punch text-lg uppercase text-[#D5FF36]"
          >
            FIND OUT NOW
            <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/recap"
            className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#F5F1E8] px-6 py-4 font-display text-base font-bold uppercase text-[#151515]"
          >
            Preview Demo Recap
          </Link>
        </div>
      </div>
    </section>
  );
}
