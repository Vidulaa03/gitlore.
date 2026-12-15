"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Download, Eye, EyeOff, IdCard, Share2 } from "lucide-react";
import { DemoBadge } from "@/components/animations/FloatingElements";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { DeveloperCard } from "@/components/sharing/DeveloperCard";
import { StarterPackCard } from "@/components/sharing/StarterPackCard";
import { WrappedCarouselStudio } from "@/components/sharing/WrappedCarouselStudio";
import { useRecapData } from "@/hooks/useRecapData";
import {
  exportDeveloperCardPng,
  getFormatDimensions,
  type CardFormat,
} from "@/lib/card-exporter";

type ThemeOption = "purple" | "orange" | "lime" | "pink";
type StudioTab = "card" | "starter-pack" | "carousel";

export default function ProfilePage() {
  const { recap, source } = useRecapData(2026);
  const [activeTab, setActiveTab] = useState<StudioTab>("card");
  const [format, setFormat] = useState<CardFormat>("story");
  const [theme, setTheme] = useState<ThemeOption>("purple");
  const [showUsername, setShowUsername] = useState(true);
  const [publicConsent, setPublicConsent] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      const blob = await exportDeveloperCardPng(recap, {
        format,
        showUsername,
        accentTheme: theme,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gitwrapped-${recap.year}-${format}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopyLink() {
    const url = `${window.location.origin}/profile?year=${recap.year}${
      showUsername ? `&u=${encodeURIComponent(recap.user.username)}` : ""
    }`;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleNativeShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `GitWrapped ${recap.year} Developer Card`,
          text: `${recap.personality.title} · ${recap.totals.commits} commits · Top language: ${recap.topLanguage.name}`,
          url,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyLink();
  }

  const dims = getFormatDimensions(format);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F5F1E8] bg-grid-paper py-10 sm:py-14">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-8 lg:px-10 space-y-10">
          <header className="flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-[#151515] pb-6">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
                  <IdCard className="h-4 w-4" />
                  SOCIAL SHARE STUDIO
                </span>
                {source === "demo" ? <DemoBadge label="DEMO CARD PREVIEW" /> : null}
              </div>
              <h1 className="mt-4 font-punch text-4xl uppercase sm:text-5xl">
                CONTENT MADE TO SHARE.
              </h1>
              <p className="mt-2 font-display text-sm text-[#151515]/80">
                Export your Developer ID Card, 2026 Starter Pack, 6-Slide Wrapped Carousel,
                Coding Confessions, and Group Chat Challenge.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/connect#add-github"
                className="lore-btn rounded-xl bg-[#FF5738] px-4 py-2.5 font-mono-lore text-xs font-bold uppercase text-[#F5F1E8]"
              >
                {source === "demo" ? "+ Add My Own GitHub" : "Switch GitHub"}
              </Link>
              <Link
                href="/recap"
                className="lore-btn rounded-xl bg-[#151515] px-4 py-2.5 font-mono-lore text-xs font-bold uppercase text-[#D5FF36]"
              >
                Open Full Recap →
              </Link>
            </div>
          </header>

          {/* Studio Mode Tabs */}
          <div className="flex flex-wrap gap-2.5">
            {(
              [
                { id: "card", label: "Developer ID Card" },
                { id: "starter-pack", label: "2026 Starter Pack" },
                { id: "carousel", label: "6-Slide Carousel & Confessions" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`lore-btn rounded-xl px-4 py-2.5 font-punch text-xs uppercase ${
                  activeTab === tab.id
                    ? "bg-[#7957FF] text-[#F5F1E8]"
                    : "bg-white text-[#151515]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "card" ? (
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-6">
                <DeveloperCard
                  recap={recap}
                  showUsername={showUsername}
                  accentTheme={theme}
                />
                <p className="mt-3 text-center font-mono-lore text-xs text-[#151515]/70">
                  Move cursor over card for interactive 3D tilt · Private repo names
                  never appear on exported cards.
                </p>
              </div>

              <div className="lore-card-lg space-y-6 rounded-3xl bg-white p-6 sm:p-8 lg:col-span-6">
                <div>
                  <h2 className="font-mono-lore text-xs font-bold uppercase tracking-wider text-[#7957FF]">
                    1. Choose Export Format
                  </h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {(["story", "square", "linkedin"] as const).map((fmt) => {
                      const info = getFormatDimensions(fmt);
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setFormat(fmt)}
                          className={`rounded-xl border-2 border-[#151515] p-3 text-left transition-colors ${
                            format === fmt ? "bg-[#D5FF36]" : "bg-[#F5F1E8]"
                          }`}
                        >
                          <div className="font-punch text-sm uppercase">{fmt}</div>
                          <div className="font-mono-lore text-[10px]">
                            {info.width}×{info.height}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="font-mono-lore text-xs font-bold uppercase tracking-wider text-[#7957FF]">
                    2. Card Colourway
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(
                      [
                        { id: "purple", label: "Electric Purple", bg: "bg-[#7957FF] text-white" },
                        { id: "orange", label: "Electric Orange", bg: "bg-[#FF5738] text-white" },
                        { id: "lime", label: "Acid Lime", bg: "bg-[#D5FF36] text-[#151515]" },
                        { id: "pink", label: "Bubblegum Pink", bg: "bg-[#FF79B9] text-[#151515]" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTheme(t.id)}
                        className={`rounded-xl border-2 border-[#151515] px-3 py-2 font-mono-lore text-xs font-bold ${t.bg} ${
                          theme === t.id ? "ring-2 ring-[#151515] ring-offset-2" : "opacity-85"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] p-4">
                  <button
                    type="button"
                    onClick={() => setShowUsername((v) => !v)}
                    className="flex w-full items-center justify-between font-display text-sm font-bold"
                  >
                    <span className="flex items-center gap-2">
                      {showUsername ? (
                        <Eye className="h-4 w-4 text-[#7957FF]" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-[#FF5738]" />
                      )}
                      Show GitHub username on card
                    </span>
                    <span className="rounded bg-[#151515] px-2 py-0.5 font-mono-lore text-[10px] text-[#D5FF36]">
                      {showUsername ? "VISIBLE" : "HIDDEN"}
                    </span>
                  </button>

                  <label className="flex items-start gap-2 pt-2 border-t border-[#151515]/15 font-display text-xs">
                    <input
                      type="checkbox"
                      checked={publicConsent}
                      onChange={(e) => setPublicConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#7957FF]"
                    />
                    <span>
                      I consent to generating a shareable public card summary (never
                      exposes private repository names or email addresses).
                    </span>
                  </label>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="lore-btn flex items-center justify-center gap-2 rounded-2xl bg-[#FF5738] px-6 py-4 font-punch text-base uppercase text-[#F5F1E8]"
                  >
                    <Download className="h-5 w-5" />
                    {downloading
                      ? "Rendering High-Res PNG..."
                      : `Download ${dims.label}`}
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="lore-btn flex items-center justify-center gap-2 rounded-xl bg-[#D5FF36] px-4 py-3 font-display text-sm font-bold text-[#151515]"
                    >
                      <Share2 className="h-4 w-4" />
                      Share
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="lore-btn flex items-center justify-center gap-2 rounded-xl bg-[#151515] px-4 py-3 font-display text-sm font-bold text-[#F5F1E8]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-[#D5FF36]" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Link
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "starter-pack" ? (
            <div className="mx-auto max-w-2xl">
              <StarterPackCard recap={recap} showUsername={showUsername} />
            </div>
          ) : null}

          {activeTab === "carousel" ? (
            <WrappedCarouselStudio recap={recap} showUsername={showUsername} />
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}
