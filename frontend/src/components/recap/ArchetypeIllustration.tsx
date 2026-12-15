"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ArchetypeId } from "@/types/gitlore";

export function ArchetypeIllustration({ archetype }: { archetype: ArchetypeId }) {
  const prefersReduced = useReducedMotion();

  const colors: Record<ArchetypeId, { main: string; eye: string; badge: string }> = {
    THE_SIDE_QUEST_ADDICT: { main: "#D5FF36", eye: "#FF5738", badge: "#7957FF" },
    THE_MASTER_BUILDER: { main: "#7957FF", eye: "#D5FF36", badge: "#F5F1E8" },
    THE_2AM_CLUB: { main: "#151515", eye: "#D5FF36", badge: "#FF79B9" },
    THE_GROUP_PROJECT_SURVIVOR: { main: "#FF79B9", eye: "#151515", badge: "#D5FF36" },
    THE_LANGUAGE_HOPPER: { main: "#FF5738", eye: "#D5FF36", badge: "#7957FF" },
    THE_FIX_IT_FREAK: { main: "#D5FF36", eye: "#151515", badge: "#FF5738" },
    THE_ONE_PERSON_ARMY: { main: "#F5F1E8", eye: "#FF5738", badge: "#151515" },
  };

  const c = colors[archetype];

  return (
    <motion.div
      animate={prefersReduced ? undefined : { y: [-6, 6, -6], rotate: [-2, 2, -2] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      className="relative mx-auto h-44 w-44 sm:h-52 sm:w-52"
    >
      <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-[8px_8px_0px_#151515]">
        <circle cx="100" cy="100" r="88" fill={c.badge} stroke="#151515" strokeWidth="5" />
        <rect
          x="45"
          y="42"
          width="110"
          height="112"
          rx="26"
          fill={c.main}
          stroke="#151515"
          strokeWidth="6"
        />
        <path d="M100 16 L100 42" stroke="#151515" strokeWidth="6" strokeLinecap="round" />
        <circle cx="100" cy="16" r="10" fill="#FF79B9" stroke="#151515" strokeWidth="4" />
        <rect x="65" y="74" width="22" height="24" rx="6" fill="#F5F1E8" stroke="#151515" strokeWidth="4" />
        <rect x="113" y="74" width="22" height="24" rx="6" fill="#F5F1E8" stroke="#151515" strokeWidth="4" />
        <circle cx="76" cy="86" r="6" fill={c.eye} />
        <circle cx="124" cy="86" r="6" fill={c.eye} />
        <path
          d="M72 120 Q100 140 128 120"
          fill="none"
          stroke={archetype === "THE_2AM_CLUB" ? "#D5FF36" : "#151515"}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  );
}
