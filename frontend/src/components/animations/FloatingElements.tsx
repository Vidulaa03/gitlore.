"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function BrandLogo({
  inverse = false,
  size = "md",
}: {
  inverse?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "text-xl",
    md: "text-2xl sm:text-3xl",
    lg: "text-4xl sm:text-5xl",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-punch tracking-tighter lowercase select-none ${sizes[size]} ${
        inverse ? "text-[#F5F1E8]" : "text-[#151515]"
      }`}
    >
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#151515] bg-[#D5FF36] text-xs font-black text-[#151515] shadow-[2px_2px_0px_#151515]">
        {"</>"}
      </span>
      <span>
        gitwrapped<span className="text-[#FF5738]">.</span>
      </span>
    </span>
  );
}

export function StarBurstSticker({
  className = "",
  fill = "#D5FF36",
  label,
}: {
  className?: string;
  fill?: string;
  label?: string;
}) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full drop-shadow-[4px_4px_0px_#151515]"
        aria-hidden="true"
      >
        <path
          d="M60 4 L71 32 L100 18 L86 47 L116 58 L87 71 L103 99 L73 87 L62 116 L49 87 L19 101 L34 72 L4 61 L33 48 L17 20 L47 33 Z"
          fill={fill}
          stroke="#151515"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
      {label ? (
        <span className="absolute font-mono-lore text-[10px] font-bold tracking-wider uppercase text-[#151515] text-center leading-tight px-2">
          {label}
        </span>
      ) : null}
    </div>
  );
}

export function ScribbleArrow({
  className = "",
  stroke = "#151515",
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg
      viewBox="0 0 140 60"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 42 C 36 10, 82 8, 126 30"
        stroke={stroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M110 14 L130 31 L107 44"
        stroke={stroke}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PixelCommitSprite({
  className = "",
  color = "#7957FF",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`drop-shadow-[4px_4px_0px_#151515] ${className}`}
      aria-hidden="true"
    >
      <rect x="16" y="8" width="32" height="8" fill={color} stroke="#151515" strokeWidth="2" />
      <rect x="8" y="16" width="48" height="28" fill={color} stroke="#151515" strokeWidth="2" />
      <rect x="16" y="22" width="10" height="10" fill="#F5F1E8" />
      <rect x="38" y="22" width="10" height="10" fill="#F5F1E8" />
      <rect x="20" y="26" width="4" height="4" fill="#151515" />
      <rect x="42" y="26" width="4" height="4" fill="#151515" />
      <rect x="20" y="36" width="24" height="4" fill="#D5FF36" />
      <rect x="14" y="44" width="12" height="12" fill={color} stroke="#151515" strokeWidth="2" />
      <rect x="38" y="44" width="12" height="12" fill={color} stroke="#151515" strokeWidth="2" />
    </svg>
  );
}

export function FloatingDrift({
  children,
  className = "",
  yOffset = 10,
  rotate = 4,
  duration = 4.2,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  yOffset?: number;
  rotate?: number;
  duration?: number;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      animate={{
        y: [-yOffset, yOffset, -yOffset],
        rotate: [-rotate, rotate, -rotate],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {children}
    </motion.div>
  );
}

export function DemoBadge({ label = "ILLUSTRATIVE SAMPLE DATA" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-[11px] font-bold uppercase tracking-wider text-[#151515] shadow-[2px_2px_0px_#151515]">
      <span className="h-2 w-2 rounded-full bg-[#FF5738]" />
      {label}
    </span>
  );
}
