"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Lock, ShieldCheck, Users } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useRecapData } from "@/hooks/useRecapData";

export default function CodingTwinPage() {
  const { recap } = useRecapData(2026);
  const [optedIn, setOptedIn] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#7957FF] bg-grid-dark py-10 text-[#F5F1E8] sm:py-14">
        <div className="mx-auto w-full max-w-[1520px] px-4 sm:px-8 lg:px-10 space-y-8">
          <Link
            href="/arcade"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-4 py-2 font-mono-lore text-xs font-bold uppercase text-[#151515] shadow-[3px_3px_0px_#151515]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Arcade
          </Link>

          <section className="lore-card-lg rounded-3xl bg-[#F5F1E8] p-7 text-[#151515] sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
              <Users className="h-3.5 w-3.5" />
              COMING SOON · OPT-IN PREVIEW
            </div>

            <h1 className="mt-4 font-punch text-4xl uppercase sm:text-5xl">
              FIND YOUR CODING TWIN.
            </h1>

            <p className="mt-3 max-w-2xl font-display text-base text-[#151515]/85">
              Coding Twin matches opted-in developers with similar language stacks,
              archetypes, and seasonal coding rhythms.
            </p>

            {/* Honest policy notice: never fake matching users */}
            <div className="mt-6 rounded-2xl border-[3px] border-[#151515] bg-[#FF79B9] p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <h2 className="font-punch text-base uppercase">
                    Why You See Zero Fake Matches Right Now
                  </h2>
                  <p className="mt-1 font-display text-sm font-medium">
                    GitWrapped refuses to invent synthetic developer profiles or fake
                    match percentages. Real Coding Twin matching activates once a
                    sufficient opt-in community cohort is connected on the backend.
                  </p>
                </div>
              </div>
            </div>

            {/* Preview of your matching vector */}
            <div className="mt-6 rounded-2xl border-2 border-[#151515] bg-white p-5">
              <div className="font-mono-lore text-xs font-bold uppercase text-[#7957FF]">
                YOUR MATCHING FINGERPRINT PREVIEW
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border-2 border-[#151515] bg-[#F5F1E8] p-3">
                  <div className="font-mono-lore text-[10px] uppercase">Archetype</div>
                  <div className="font-punch text-sm">{recap.personality.title}</div>
                </div>
                <div className="rounded-xl border-2 border-[#151515] bg-[#F5F1E8] p-3">
                  <div className="font-mono-lore text-[10px] uppercase">Primary Stack</div>
                  <div className="font-punch text-sm">{recap.topLanguage.name}</div>
                </div>
                <div className="rounded-xl border-2 border-[#151515] bg-[#F5F1E8] p-3">
                  <div className="font-mono-lore text-[10px] uppercase">Peak Rhythm</div>
                  <div className="font-punch text-sm">{recap.peakMonth}</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#151515] bg-[#151515] p-5 text-[#F5F1E8]">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-[#D5FF36]" />
                <div>
                  <div className="font-display text-sm font-bold">
                    Join Coding Twin Opt-In Waitlist (Local Preview)
                  </div>
                  <div className="font-mono-lore text-xs text-[#F5F1E8]/70">
                    Strictly opt-in. Your public handle is only shared when you consent.
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOptedIn((v) => !v)}
                className={`lore-btn rounded-xl px-5 py-2.5 font-punch text-xs uppercase ${
                  optedIn
                    ? "bg-[#D5FF36] text-[#151515]"
                    : "bg-[#FF5738] text-[#F5F1E8]"
                }`}
              >
                {optedIn ? "Opted In ✓" : "Notify Me"}
              </button>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
