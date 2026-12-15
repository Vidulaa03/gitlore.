"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motion } from "framer-motion";
import { ArrowDownRight, Flame, GitBranch, Github, Play, Terminal } from "lucide-react";
import {
  DemoBadge,
  FloatingDrift,
  PixelCommitSprite,
  ScribbleArrow,
  StarBurstSticker,
} from "@/components/animations/FloatingElements";

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
      });
      gsap.from(".hero-card-pop", {
        scale: 0.88,
        rotation: -6,
        opacity: 0,
        duration: 0.75,
        delay: 0.2,
        stagger: 0.1,
        ease: "back.out(1.6)",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b-[3px] border-[#151515] bg-[#F5F1E8] bg-grid-paper"
    >
      {/* Colourful kinetic background blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full border-[3px] border-[#151515] bg-[#FF5738] opacity-25 lg:-top-24 lg:-right-24 lg:h-80 lg:w-80 lg:opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 -left-20 h-48 w-48 rotate-12 rounded-[2.5rem] border-[3px] border-[#151515] bg-[#7957FF] opacity-30 lg:h-64 lg:w-64 lg:opacity-100"
      />

      {/* Top chaotic marquee strip */}
      <div className="overflow-hidden border-b-[3px] border-[#151515] bg-[#151515] py-2 text-[#D5FF36]">
        <div className="animate-lore-marquee font-mono-lore text-xs font-bold tracking-widest uppercase">
          <span className="mx-6">✦ 2026 ANNUAL DEVELOPER RECAP</span>
          <span className="mx-6 text-[#FF79B9]">✦ YOUR COMMITS HAVE A STORY</span>
          <span className="mx-6 text-[#F5F1E8]">✦ PERSONALITY ARCHETYPES</span>
          <span className="mx-6 text-[#FF5738]">✦ ROAST MY GITHUB</span>
          <span className="mx-6 text-[#D5FF36]">✦ ZERO PRODUCTIVITY SCORING</span>
          <span className="mx-6">✦ 2026 ANNUAL DEVELOPER RECAP</span>
          <span className="mx-6 text-[#FF79B9]">✦ YOUR COMMITS HAVE A STORY</span>
          <span className="mx-6 text-[#F5F1E8]">✦ PERSONALITY ARCHETYPES</span>
          <span className="mx-6 text-[#FF5738]">✦ ROAST MY GITHUB</span>
          <span className="mx-6 text-[#D5FF36]">✦ ZERO PRODUCTIVITY SCORING</span>
        </div>
      </div>

      <div className="relative mx-auto grid w-full max-w-[1600px] gap-12 px-4 pt-12 pb-16 sm:px-8 lg:px-10 lg:grid-cols-12 lg:items-center lg:pt-16 lg:pb-24">
        {/* Left: Oversized expressive typography */}
        <div className="relative z-10 lg:col-span-7">
          <div className="hero-stagger mb-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#151515] bg-[#FF79B9] px-3.5 py-1 font-mono-lore text-xs font-bold uppercase tracking-wider text-[#151515] shadow-[3px_3px_0px_#151515]">
              <Flame className="h-3.5 w-3.5" />
              2026 Edition Is Live
            </span>
            <span className="font-mono-lore text-xs font-bold uppercase tracking-wider text-[#151515]/70">
              For beginners, hobbyists &amp; OSS legends
            </span>
          </div>

          <h1 className="hero-stagger font-punch text-[2.9rem] leading-[0.92] tracking-tight text-[#151515] uppercase sm:text-6xl lg:text-[5.1rem]">
            YOUR{" "}
            <span className="relative inline-block -rotate-2 rounded-xl border-[3px] border-[#151515] bg-[#D5FF36] px-3 py-0.5 shadow-[5px_5px_0px_#151515]">
              COMMITS
            </span>
            <br />
            HAVE A{" "}
            <span className="relative inline-block rotate-1 bg-[#7957FF] px-3 py-0.5 text-[#F5F1E8] border-[3px] border-[#151515] shadow-[5px_5px_0px_#151515]">
              STORY.
            </span>
          </h1>

          <p className="hero-stagger mt-7 max-w-xl font-display text-lg font-medium leading-snug text-[#151515]/90 sm:text-2xl">
            Every commit. Every late-night experiment. Every project you brought
            to life. Let&apos;s see what your year looked like.
          </p>

          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/connect#add-github"
              className="lore-btn inline-flex items-center gap-3 rounded-2xl bg-[#FF5738] px-7 py-4 font-punch text-base tracking-wide text-[#F5F1E8] uppercase sm:text-lg"
            >
              <Github className="h-5 w-5" />
              ADD MY OWN GITHUB
              <ArrowDownRight className="h-5 w-5" />
            </Link>

            <a
              href="#how-it-works"
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#F5F1E8] px-6 py-4 font-display text-base font-bold text-[#151515] uppercase"
            >
              SEE WHAT IT&apos;S ABOUT
            </a>

            <Link
              href="/recap"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-[#151515] bg-[#D5FF36]/60 px-4 py-2.5 font-mono-lore text-xs font-bold uppercase text-[#151515] hover:bg-[#D5FF36]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Try Demo Recap
            </Link>
          </div>

          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-5 font-mono-lore text-xs font-semibold text-[#151515]/75">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#D5FF36] border border-[#151515]" />
              Public repos by default
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#7957FF] border border-[#151515]" />
              Private repos optional
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF79B9] border border-[#151515]" />
              1-click data deletion
            </span>
          </div>
        </div>

        {/* Right: Maximalist layered collage preview */}
        <div className="relative z-10 lg:col-span-5">
          <div className="relative mx-auto max-w-md pt-6 pb-8">
            {/* Floating stickers */}
            <FloatingDrift
              className="absolute -top-4 -left-4 z-30 h-24 w-24 sm:-left-8"
              yOffset={8}
              rotate={8}
            >
              <StarBurstSticker fill="#D5FF36" label="MAIN CHAR" />
            </FloatingDrift>

            <FloatingDrift
              className="absolute -right-2 -bottom-2 z-30 h-16 w-16"
              yOffset={10}
              rotate={-6}
              delay={0.6}
            >
              <PixelCommitSprite color="#FF79B9" />
            </FloatingDrift>

            <ScribbleArrow
              className="absolute -top-8 right-10 z-20 hidden w-28 -rotate-12 sm:block"
              stroke="#151515"
            />

            {/* Main stacked poster card */}
            <motion.div
              whileHover={{ rotate: 0, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 280, damping: 20 }}
              className="hero-card-pop lore-card-lg relative rotate-2 rounded-3xl bg-[#7957FF] p-6 text-[#F5F1E8]"
            >
              <div className="flex items-center justify-between gap-2">
                <DemoBadge label="SAMPLE PREVIEW" />
                <span className="font-mono-lore text-xs font-bold text-[#D5FF36]">
                  #GITWRAPPED2026
                </span>
              </div>

              <div className="mt-5 rounded-2xl border-[3px] border-[#151515] bg-[#151515] p-5 text-[#F5F1E8]">
                <div className="flex items-center justify-between">
                  <span className="font-mono-lore text-xs uppercase text-[#FF79B9]">
                    Archetype Unlocked
                  </span>
                  <Terminal className="h-4 w-4 text-[#D5FF36]" />
                </div>
                <p className="mt-1 font-punch text-2xl leading-none tracking-tight text-[#D5FF36] sm:text-3xl">
                  THE SIDE QUEST ADDICT
                </p>
                <p className="mt-2 text-xs text-[#F5F1E8]/80">
                  &ldquo;You came to build one project. You left with seven unfinished ideas.&rdquo;
                </p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-[#151515]">
                <div className="rounded-xl border-2 border-[#151515] bg-[#FF5738] p-3 text-[#F5F1E8]">
                  <div className="font-mono-lore text-[10px] uppercase">Commits</div>
                  <div className="font-punch text-xl">1,248</div>
                </div>
                <div className="rounded-xl border-2 border-[#151515] bg-[#D5FF36] p-3">
                  <div className="font-mono-lore text-[10px] uppercase">Top Lang</div>
                  <div className="font-punch text-xl">TS</div>
                </div>
                <div className="rounded-xl border-2 border-[#151515] bg-[#FF79B9] p-3">
                  <div className="font-mono-lore text-[10px] uppercase">Streak</div>
                  <div className="font-punch text-xl">29d</div>
                </div>
              </div>

              {/* Mini sticker row */}
              <div className="mt-4 flex items-center justify-between rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-3 py-2 text-[#151515]">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-[#7957FF]" />
                  <span className="font-mono-lore text-xs font-bold">
                    Main repo: synth-canvas
                  </span>
                </div>
                <span className="rounded-md bg-[#151515] px-2 py-0.5 font-mono-lore text-[10px] font-bold text-[#D5FF36]">
                  412 commits
                </span>
              </div>
            </motion.div>

            {/* Secondary tilted sticker card */}
            <div className="hero-card-pop lore-card mt-4 -rotate-2 rounded-2xl bg-[#FF79B9] px-4 py-3 text-[#151515]">
              <div className="flex items-center justify-between font-mono-lore text-xs font-bold">
                <span>PLOT TWIST: +410% RUST IN OCTOBER</span>
                <span className="rounded bg-[#151515] px-2 py-0.5 text-[#F5F1E8]">
                  CARD READY
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
