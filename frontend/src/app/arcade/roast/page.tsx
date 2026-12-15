"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Copy, Flame, Receipt } from "lucide-react";
import { DemoBadge } from "@/components/animations/FloatingElements";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useRecapData } from "@/hooks/useRecapData";
import { buildMultiCategoryRoasts } from "@/lib/social-generators";
import type { RoastLine } from "@/types/gitlore";

export default function RoastPage() {
  const { recap, source } = useRecapData(2026);
  const [intensity, setIntensity] = useState<RoastLine["intensity"]>("spicy");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const roasts =
    recap.roasts.some((r) => (r.categories?.length ?? 0) > 0)
      ? recap.roasts
      : buildMultiCategoryRoasts(recap);
  const activeRoast =
    roasts.find((r) => r.intensity === intensity) ?? roasts[0];

  const categories = activeRoast?.categories ?? [];

  async function copyAllForX() {
    const summary = categories
      .map((c) => `• ${c.label}: "${c.headline}" (${c.receipt})`)
      .join("\n");
    await navigator.clipboard?.writeText(
      `My GitWrapped ${recap.year} Roast (${intensity.toUpperCase()}):\n${summary}`
    );
    setCopiedKey("all");
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function copyOne(key: string, text: string) {
    await navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#FF5738] bg-halftone py-10 text-[#151515] sm:py-14">
        <div className="mx-auto w-full max-w-[1520px] px-4 sm:px-8 lg:px-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/arcade"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-4 py-2 font-mono-lore text-xs font-bold uppercase shadow-[3px_3px_0px_#151515]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Arcade
            </Link>
            {source === "demo" ? <DemoBadge label="ROASTING DEMO STATS" /> : null}
          </div>

          <div className="lore-card-lg rounded-3xl bg-[#151515] p-7 text-[#F5F1E8] sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FF5738] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#F5F1E8]">
                  <Flame className="h-3.5 w-3.5" />
                  5-CATEGORY GITHUB ROAST
                </div>

                <h1 className="mt-4 font-punch text-4xl uppercase text-[#D5FF36] sm:text-5xl">
                  CHOOSE YOUR HEAT LEVEL.
                </h1>
                <p className="mt-2 font-display text-sm text-[#F5F1E8]/80">
                  Five distinct roast categories grounded strictly in your observable GitHub receipts —
                  made for Instagram &amp; X.
                </p>
              </div>

              <button
                type="button"
                onClick={copyAllForX}
                className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#D5FF36] px-4 py-3 font-punch text-xs uppercase text-[#151515]"
              >
                {copiedKey === "all" ? (
                  <>
                    <Check className="h-4 w-4" /> Copied Full Roast!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" /> Copy Roast for X
                  </>
                )}
              </button>
            </div>

            {/* Intensity selector */}
            <div className="mt-6 flex flex-wrap gap-3">
              {(["mild", "spicy", "unhinged"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setIntensity(lvl)}
                  className={`lore-btn rounded-xl px-5 py-2.5 font-punch text-sm uppercase ${
                    intensity === lvl
                      ? "bg-[#D5FF36] text-[#151515]"
                      : "bg-[#F5F1E8] text-[#151515]"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {categories.map((cat, idx) => (
                <motion.article
                  key={`${intensity}-${cat.category}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex flex-col justify-between rounded-2xl border-[3px] border-[#D5FF36] bg-[#F5F1E8] p-5 text-[#151515] ${
                    idx === 4 ? "md:col-span-2" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[#151515] px-2.5 py-1 font-mono-lore text-[10px] font-bold uppercase text-[#D5FF36]">
                        {cat.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyOne(
                            cat.category,
                            `${cat.label}: "${cat.headline}" — ${cat.roast} (${cat.receipt})`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[#151515] bg-white px-2.5 py-1 font-mono-lore text-[10px] font-bold"
                      >
                        {copiedKey === cat.category ? (
                          <>
                            <Check className="h-3 w-3" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Copy
                          </>
                        )}
                      </button>
                    </div>

                    <h2 className="mt-3 font-punch text-xl uppercase sm:text-2xl">
                      &ldquo;{cat.headline}&rdquo;
                    </h2>
                    <p className="mt-2 font-display text-sm leading-relaxed sm:text-base">
                      {cat.roast}
                    </p>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-2 self-start rounded-lg border-2 border-[#151515] bg-[#FF79B9] px-3 py-1 font-mono-lore text-[11px] font-bold">
                    <Receipt className="h-3.5 w-3.5" />
                    Receipt: {cat.receipt}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
