"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, Download, Images, MessageSquareQuote, Users } from "lucide-react";
import {
  exportCarouselSlidePng,
  getCarouselSlides,
} from "@/lib/card-exporter";
import {
  buildCodingConfessions,
  encodeGroupChallenge,
} from "@/lib/social-generators";
import type { AnnualRecapData } from "@/types/gitlore";

export function WrappedCarouselStudio({
  recap,
  showUsername = true,
}: {
  recap: AnnualRecapData;
  showUsername?: boolean;
}) {
  const slides = getCarouselSlides(recap, showUsername);
  const confessions = recap.confessions ?? buildCodingConfessions(recap);
  const [activeSlide, setActiveSlide] = useState(0);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [challengeCopied, setChallengeCopied] = useState(false);

  const current = slides[activeSlide];

  async function downloadSingle(index: number) {
    const blob = await exportCarouselSlidePng(recap, index, showUsername);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gitwrapped-${recap.year}-slide-${index + 1}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function downloadAllCarousel() {
    setDownloadingAll(true);
    try {
      for (let i = 0; i < slides.length; i++) {
        await downloadSingle(i);
        await new Promise((r) => setTimeout(r, 180));
      }
    } finally {
      setDownloadingAll(false);
    }
  }

  async function copyConfession(id: string, text: string, receipt: string) {
    await navigator.clipboard?.writeText(`"${text}" — ${receipt} (via GitWrapped)`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  async function copyGroupChallenge() {
    const token = encodeGroupChallenge({
      challenger: showUsername ? recap.user.username : "MysteryDev",
      archetype: recap.personality.title,
      commits: recap.totals.commits,
      topLanguage: recap.topLanguage.name,
    });
    const url = `${window.location.origin}/arcade?challenge=${encodeURIComponent(token)}`;
    await navigator.clipboard?.writeText(url);
    setChallengeCopied(true);
    setTimeout(() => setChallengeCopied(false), 2200);
  }

  return (
    <div className="space-y-10">
      {/* E. Developer Wrapped 6-Slide Carousel */}
      <section className="lore-card-lg rounded-3xl bg-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#FF79B9] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
              <Images className="h-3.5 w-3.5" />
              6-SLIDE WRAPPED CAROUSEL
            </span>
            <h2 className="mt-2 font-punch text-2xl uppercase sm:text-3xl">
              EXPORT YOUR CODING YEAR IN 6 SLIDES
            </h2>
          </div>

          <button
            type="button"
            onClick={downloadAllCarousel}
            disabled={downloadingAll}
            className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#151515] px-4 py-2.5 font-punch text-xs uppercase text-[#D5FF36]"
          >
            <Download className="h-4 w-4" />
            {downloadingAll ? "Exporting 6 PNGs..." : "Download All 6 Slides"}
          </button>
        </div>

        {/* Slide selector pills */}
        <div className="flex flex-wrap gap-2">
          {slides.map((s) => (
            <button
              key={s.index}
              type="button"
              onClick={() => setActiveSlide(s.index)}
              className={`rounded-xl border-2 border-[#151515] px-3 py-1.5 font-mono-lore text-xs font-bold ${
                activeSlide === s.index ? "bg-[#D5FF36]" : "bg-[#F5F1E8]"
              }`}
            >
              0{s.index + 1}. {s.title}
            </button>
          ))}
        </div>

        {/* Active slide visual */}
        <div
          className="lore-card-lg rounded-3xl p-6 sm:p-8"
          style={{ backgroundColor: current.bg, color: current.fg }}
        >
          <div className="rounded-2xl border-[3px] border-[#151515] bg-[#F5F1E8] p-6 text-[#151515]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="rounded-lg px-3 py-1 font-mono-lore text-xs font-bold uppercase"
                style={{
                  backgroundColor: current.accent,
                  color:
                    current.accent === "#151515" || current.accent === "#FF5738"
                      ? "#F5F1E8"
                      : "#151515",
                }}
              >
                {current.kicker}
              </span>
              <span className="font-mono-lore text-[11px] font-bold text-[#151515]/70">
                Best for: {current.platformHint}
              </span>
            </div>

            <h3 className="mt-6 font-punch text-3xl leading-tight uppercase sm:text-4xl">
              {current.headline}
            </h3>
            <p className="mt-3 font-display text-base font-medium leading-relaxed sm:text-lg">
              {current.body}
            </p>

            <div className="mt-8 flex items-center justify-between border-t-2 border-[#151515]/15 pt-4 font-mono-lore text-xs font-bold">
              <span>{current.footerTag}</span>
              <span>gitwrapped.</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveSlide((i) => Math.max(0, i - 1))}
              disabled={activeSlide === 0}
              className="lore-btn inline-flex items-center gap-1 rounded-xl bg-[#F5F1E8] px-3.5 py-2 font-mono-lore text-xs font-bold disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide((i) => Math.min(slides.length - 1, i + 1))}
              disabled={activeSlide === slides.length - 1}
              className="lore-btn inline-flex items-center gap-1 rounded-xl bg-[#F5F1E8] px-3.5 py-2 font-mono-lore text-xs font-bold disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => downloadSingle(activeSlide)}
            className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#FF5738] px-4 py-2 font-punch text-xs uppercase text-[#F5F1E8]"
          >
            <Download className="h-4 w-4" />
            Download Slide 0{activeSlide + 1} PNG
          </button>
        </div>
      </section>

      {/* C. Coding Confessions */}
      <section className="lore-card-lg rounded-3xl bg-[#7957FF] p-6 text-[#F5F1E8] sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#151515]">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            CODING CONFESSIONS
          </span>
          <span className="font-mono-lore text-[11px] text-[#D5FF36]">
            Playful commentary generated from real activity receipts
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {confessions.map((c) => (
            <div
              key={c.id}
              className="lore-card flex flex-col justify-between rounded-2xl bg-[#F5F1E8] p-5 text-[#151515]"
            >
              <div>
                <p className="font-punch text-lg leading-snug">
                  &ldquo;{c.confession}&rdquo;
                </p>
                <p className="mt-2 font-mono-lore text-xs font-bold text-[#7957FF]">
                  Receipt: {c.receipt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyConfession(c.id, c.confession, c.receipt)}
                className="mt-4 inline-flex items-center gap-1.5 self-start rounded-lg border-2 border-[#151515] bg-[#D5FF36] px-3 py-1.5 font-mono-lore text-xs font-bold"
              >
                {copiedId === c.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied Confession
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy for Stories
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* D. Group Chat Challenge */}
      <section className="lore-card-lg rounded-3xl bg-[#151515] p-6 text-[#F5F1E8] sm:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#F5F1E8] bg-[#FF5738] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
              <Users className="h-3.5 w-3.5" />
              GROUP CHAT CHALLENGE
            </span>
            <h2 className="font-punch text-2xl uppercase text-[#D5FF36] sm:text-3xl">
              DROP THIS IN THE DISCORD OR GROUP CHAT.
            </h2>
            <p className="max-w-xl font-display text-sm text-[#F5F1E8]/80">
              Generate a shareable challenge link encoding your archetype ({recap.personality.title}),
              commit stats, and top language so friends can compare stats and play the Arcade against you.
            </p>
          </div>

          <button
            type="button"
            onClick={copyGroupChallenge}
            className="lore-btn shrink-0 inline-flex items-center gap-2 rounded-2xl bg-[#D5FF36] px-6 py-4 font-punch text-sm uppercase text-[#151515]"
          >
            {challengeCopied ? (
              <>
                <Check className="h-4 w-4" /> Challenge Link Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" /> Copy Group Chat Challenge
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
