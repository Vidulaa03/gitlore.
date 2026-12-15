"use client";

import { motion, useReducedMotion } from "framer-motion";

interface PaletteConfig {
  blobA: string;
  blobB: string;
  ribbon: string;
  ring: string;
}

const SLIDE_PALETTES: Record<number, PaletteConfig> = {
  1: { blobA: "#FF5738", blobB: "#D5FF36", ribbon: "#FF79B9", ring: "#151515" },
  2: { blobA: "#7957FF", blobB: "#FF5738", ribbon: "#D5FF36", ring: "#FF79B9" },
  3: { blobA: "#7957FF", blobB: "#FF79B9", ribbon: "#FF5738", ring: "#151515" },
  4: { blobA: "#7957FF", blobB: "#D5FF36", ribbon: "#151515", ring: "#FF79B9" },
  5: { blobA: "#D5FF36", blobB: "#FF79B9", ribbon: "#7957FF", ring: "#151515" },
  6: { blobA: "#D5FF36", blobB: "#7957FF", ribbon: "#FF5738", ring: "#151515" },
  7: { blobA: "#D5FF36", blobB: "#FF5738", ribbon: "#FF79B9", ring: "#151515" },
  8: { blobA: "#FF79B9", blobB: "#7957FF", ribbon: "#D5FF36", ring: "#FF5738" },
  9: { blobA: "#7957FF", blobB: "#D5FF36", ribbon: "#FF79B9", ring: "#151515" },
  10: { blobA: "#FF5738", blobB: "#7957FF", ribbon: "#FF79B9", ring: "#151515" },
};

/**
 * Rich, layered Spotify-Wrapped-inspired graphic stage backdrop for every Recap slide.
 * Renders crisp comic shapes, halftone bands, and subtle floating accents without cluttering foreground text.
 */
export function SlideStageBackdrop({ slideId }: { slideId: number }) {
  const prefersReduced = useReducedMotion();
  const c = SLIDE_PALETTES[slideId] ?? SLIDE_PALETTES[1];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Top-right sweeping halftone geometric circle */}
      <motion.div
        animate={prefersReduced ? undefined : { rotate: [0, 8, 0], scale: [1, 1.03, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-28 -right-28 h-72 w-72 rounded-full border-[4px] border-[#151515] opacity-35 sm:h-96 sm:w-96 lg:opacity-45"
        style={{ backgroundColor: c.blobA }}
      />

      {/* Bottom-left rounded architectural block */}
      <motion.div
        animate={prefersReduced ? undefined : { rotate: [-12, -6, -12], y: [0, -10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-24 -left-24 h-64 w-64 -rotate-12 rounded-[3rem] border-[4px] border-[#151515] opacity-30 sm:h-80 sm:w-80 lg:opacity-40"
        style={{ backgroundColor: c.blobB }}
      />

      {/* Diagonal editorial stripe / tape ribbon */}
      <div
        className="absolute top-[18%] -left-16 hidden h-10 w-64 -rotate-12 rounded-full border-[3px] border-[#151515] opacity-40 lg:block"
        style={{ backgroundColor: c.ribbon }}
      />

      {/* Bottom-right concentric graphic ring */}
      <div
        className="absolute right-[6%] bottom-[12%] hidden h-28 w-28 rounded-full border-[4px] border-dashed opacity-35 lg:block"
        style={{ borderColor: c.ring }}
      />

      {/* Floating crisp SVG star sparkle */}
      <svg
        viewBox="0 0 80 80"
        className="absolute top-[14%] right-[12%] hidden h-10 w-10 opacity-50 lg:block"
      >
        <path
          d="M40 4 L48 32 L76 40 L48 48 L40 76 L32 48 L4 40 L32 32 Z"
          fill={c.blobB}
          stroke="#151515"
          strokeWidth="3"
        />
      </svg>

      {/* Subtle corner halftone overlay patch */}
      <div className="bg-halftone-light absolute top-0 right-0 h-1/2 w-1/2 opacity-35" />
    </div>
  );
}
