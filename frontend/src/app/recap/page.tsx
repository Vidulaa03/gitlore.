"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { BrandLogo, DemoBadge } from "@/components/animations/FloatingElements";
import {
  RECAP_SLIDES,
  fireCelebrationConfetti,
  renderRecapSlide,
} from "@/components/recap/RecapSlides";
import { SlideStageBackdrop } from "@/components/recap/SlideStageBackdrop";
import { useRecapData } from "@/hooks/useRecapData";
import { useSoundFx } from "@/hooks/useSoundFx";

export default function RecapPage() {
  const { recap, source, loading, resetToDemo } = useRecapData(2026);
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();
  const { soundEnabled, toggleSound, playSlide, playWin } = useSoundFx();

  const totalSlides = RECAP_SLIDES.length;
  const currentMeta = RECAP_SLIDES[slideIndex];

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      if (clamped === slideIndex) return;
      setDirection(clamped > slideIndex ? 1 : -1);
      setSlideIndex(clamped);
      if (clamped === totalSlides - 1) {
        playWin();
        fireCelebrationConfetti();
      } else {
        playSlide();
      }
    },
    [slideIndex, totalSlides, playSlide, playWin]
  );

  const goNext = useCallback(() => goToSlide(slideIndex + 1), [goToSlide, slideIndex]);
  const goPrev = useCallback(() => goToSlide(slideIndex - 1), [goToSlide, slideIndex]);
  const replay = useCallback(() => goToSlide(0), [goToSlide]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") {
        if (
          document.activeElement &&
          ["BUTTON", "A", "INPUT"].includes(document.activeElement.tagName)
        ) {
          return;
        }
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  return (
    <div
      className={`relative flex min-h-screen w-full flex-col overflow-x-hidden transition-colors duration-500 ${currentMeta.bgClass} ${currentMeta.patternClass} ${currentMeta.inkClass}`}
      onTouchStart={(e) => {
        touchStartX.current = e.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (delta < -45) goNext();
        else if (delta > 45) goPrev();
      }}
    >
      <SlideStageBackdrop slideId={currentMeta.id} />

      {/* Top Story Progress & Controls — Full Width */}
      <header className="relative z-20 w-full px-4 pt-3 pb-2 sm:px-8 lg:px-10">
        <div
          className="grid grid-cols-10 gap-1.5"
          role="tablist"
          aria-label="Recap slides"
        >
          {RECAP_SLIDES.map((s, idx) => {
            const filled = idx <= slideIndex;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === slideIndex}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                onClick={() => goToSlide(idx)}
                className="h-2.5 overflow-hidden rounded-full border border-[#151515] bg-[#151515]/20 transition-transform hover:scale-y-125"
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: filled ? "100%" : "0%",
                    backgroundColor: currentMeta.progressFill,
                  }}
                />
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              href="/"
              aria-label="Back to GitWrapped home"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-3 py-1.5 text-[#151515] shadow-[3px_3px_0px_#151515]"
            >
              <Home className="h-4 w-4" />
              <BrandLogo size="sm" />
            </Link>
            {source === "demo" ? (
              <DemoBadge label="DEMO DATA" />
            ) : (
              <span className="rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-[11px] font-bold text-[#151515]">
                {source === "public-github" ? "PUBLIC GITHUB" : "LIVE OAUTH"} · @{recap.user.username}
              </span>
            )}
            <Link
              href="/connect#add-github"
              className="rounded-xl border-2 border-[#151515] bg-[#FF5738] px-3 py-1 font-mono-lore text-[11px] font-bold uppercase text-[#F5F1E8] shadow-[2px_2px_0px_#151515] hover:opacity-90"
            >
              {source === "demo" ? "+ Add My GitHub" : "Switch GitHub"}
            </Link>
            {source === "public-github" ? (
              <button
                type="button"
                onClick={resetToDemo}
                className="rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-2.5 py-1 font-mono-lore text-[11px] font-bold uppercase text-[#151515]"
              >
                Demo
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono-lore text-xs font-bold sm:inline">
              {String(slideIndex + 1).padStart(2, "0")} / {totalSlides}
            </span>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-3 font-mono-lore text-xs font-bold text-[#151515] shadow-[2px_2px_0px_#151515]"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#FF5738]" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? "Sound On" : "Sound Off"}</span>
            </button>

            <button
              type="button"
              onClick={replay}
              className="inline-flex h-9 items-center gap-1 rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-3 font-mono-lore text-xs font-bold text-[#151515] shadow-[2px_2px_0px_#151515]"
              title="Replay from slide 1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Replay</span>
            </button>

            {slideIndex < totalSlides - 1 ? (
              <button
                type="button"
                onClick={() => goToSlide(totalSlides - 1)}
                className="inline-flex h-9 items-center gap-1 rounded-xl border-2 border-[#151515] bg-[#151515] px-3 font-mono-lore text-xs font-bold text-[#D5FF36] shadow-[2px_2px_0px_#151515]"
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Skip</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Slide Stage — Stretches Full Height & Width */}
      <main className="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
        {loading ? (
          <div className="flex flex-1 items-center justify-center font-punch text-2xl uppercase">
            Building your 2026 recap...
          </div>
        ) : (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={slideIndex}
              custom={direction}
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * 60 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -60 }
              }
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-1 w-full flex-col justify-center py-2"
            >
              {renderRecapSlide(slideIndex, recap, {
                onNext: goNext,
                onReplay: replay,
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Bottom Prev / Next Navigation Bar — Full Width */}
      <footer className="relative z-20 flex w-full items-center justify-between gap-4 px-4 pb-4 pt-2 sm:px-8 lg:px-10">
        <button
          type="button"
          onClick={goPrev}
          disabled={slideIndex === 0}
          className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#F5F1E8] px-4 py-2.5 font-display text-sm font-bold text-[#151515] disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>

        <span className="font-mono-lore text-[11px] font-bold uppercase opacity-80">
          Swipe or use ← → keys
        </span>

        <button
          type="button"
          onClick={goNext}
          disabled={slideIndex === totalSlides - 1}
          className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#151515] px-4 py-2.5 font-display text-sm font-bold text-[#D5FF36] disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </footer>
    </div>
  );
}
