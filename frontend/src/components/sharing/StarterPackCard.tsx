"use client";

import { useState } from "react";
import { Clock, Code2, Download, Flame, FolderPlus } from "lucide-react";
import { exportStarterPackPng } from "@/lib/card-exporter";
import { buildStarterPack } from "@/lib/social-generators";
import type { AnnualRecapData, BrandColor } from "@/types/gitlore";

const TILE_STYLE: Record<BrandColor, string> = {
  orange: "bg-[#FF5738] text-[#F5F1E8]",
  purple: "bg-[#7957FF] text-[#F5F1E8]",
  pink: "bg-[#FF79B9] text-[#151515]",
  lime: "bg-[#F5F1E8] text-[#151515]",
  black: "bg-[#151515] text-[#F5F1E8]",
  cream: "bg-[#F5F1E8] text-[#151515]",
};

function TileIcon({ kind }: { kind: "folder" | "code" | "flame" | "clock" }) {
  switch (kind) {
    case "folder":
      return <FolderPlus className="h-7 w-7" />;
    case "code":
      return <Code2 className="h-7 w-7" />;
    case "flame":
      return <Flame className="h-7 w-7" />;
    case "clock":
      return <Clock className="h-7 w-7" />;
  }
}

export function StarterPackCard({
  recap,
  showUsername = true,
}: {
  recap: AnnualRecapData;
  showUsername?: boolean;
}) {
  const [downloading, setDownloading] = useState(false);
  const items = recap.starterPack ?? buildStarterPack(recap);

  async function handleDownload() {
    setDownloading(true);
    try {
      const blob = await exportStarterPackPng(recap, showUsername);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gitwrapped-${recap.year}-starter-pack.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="lore-card-lg rounded-3xl bg-[#D5FF36] p-6 text-[#151515] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-lore text-xs font-bold uppercase tracking-wider">
            {showUsername ? `@${recap.user.username} · ` : ""}YOUR {recap.year} STARTER PACK
          </span>
          <span className="rounded-md border-2 border-[#151515] bg-[#151515] px-2.5 py-0.5 font-mono-lore text-[10px] font-bold text-[#D5FF36]">
            INSTAGRAM / TIKTOK READY
          </span>
        </div>

        <h3 className="mt-2 font-punch text-3xl leading-none uppercase sm:text-4xl">
          {recap.personality.title}
        </h3>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {items.map((item, idx) => (
            <div
              key={item.title}
              className={`lore-card flex flex-col justify-between rounded-2xl p-5 ${
                TILE_STYLE[item.accent]
              } ${idx % 2 === 0 ? "-rotate-1" : "rotate-1"}`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg border-2 border-[#151515] bg-[#151515] px-2.5 py-1 font-mono-lore text-[10px] font-bold text-[#D5FF36]">
                  {item.sticker}
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#151515] bg-[#F5F1E8] text-[#151515]">
                  <TileIcon kind={item.icon} />
                </div>
              </div>
              <div className="mt-5">
                <div className="font-punch text-xl uppercase leading-tight">
                  {item.title}
                </div>
                <div className="mt-1 font-mono-lore text-xs font-bold opacity-90">
                  {item.subtitle}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between rounded-2xl border-[3px] border-[#151515] bg-[#151515] px-5 py-4 text-[#D5FF36]">
          <span className="font-punch text-2xl uppercase">THAT&apos;S SO YOU.</span>
          <span className="font-punch text-xl text-[#F5F1E8]">gitwrapped.</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#FF5738] px-6 py-3.5 font-punch text-sm uppercase text-[#F5F1E8]"
      >
        <Download className="h-4 w-4" />
        {downloading ? "Rendering Starter Pack..." : "Download Starter Pack PNG (1080×1350)"}
      </button>
    </div>
  );
}
