import { buildCodingConfessions, buildMultiCategoryRoasts, buildStarterPack } from "@/lib/social-generators";
import type { AnnualRecapData } from "@/types/gitlore";

export type CardFormat = "story" | "square" | "linkedin";

export interface CardExportOptions {
  format: CardFormat;
  showUsername: boolean;
  accentTheme?: "orange" | "purple" | "lime" | "pink";
}

const DIMENSIONS: Record<CardFormat, { width: number; height: number; label: string }> = {
  story: { width: 1080, height: 1920, label: "Instagram Story (1080×1920)" },
  square: { width: 1080, height: 1080, label: "Square Social Post (1080×1080)" },
  linkedin: { width: 1200, height: 627, label: "LinkedIn Card (1200×627)" },
};

export function getFormatDimensions(format: CardFormat) {
  return DIMENSIONS[format];
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[]
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error("Failed to render PNG blob."));
      else resolve(blob);
    }, "image/png");
  });
}

function drawHalftone(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = "rgba(21,21,21,0.14)";
  for (let x = 24; x < width; x += 36) {
    for (let y = 24; y < height; y += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export async function exportDeveloperCardPng(
  recap: AnnualRecapData,
  options: CardExportOptions
): Promise<Blob> {
  const { width, height } = DIMENSIONS[options.format];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  const themes = {
    orange: { bg: "#FF5738", accent: "#D5FF36", secondary: "#7957FF", text: "#F5F1E8" },
    purple: { bg: "#7957FF", accent: "#D5FF36", secondary: "#FF79B9", text: "#F5F1E8" },
    lime: { bg: "#D5FF36", accent: "#FF5738", secondary: "#7957FF", text: "#151515" },
    pink: { bg: "#FF79B9", accent: "#D5FF36", secondary: "#151515", text: "#151515" },
  };
  const theme = themes[options.accentTheme ?? "purple"];

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, width, height);
  drawHalftone(ctx, width, height);

  const pad = options.format === "linkedin" ? 48 : 72;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  ctx.fillStyle = "#151515";
  roundRect(ctx, pad + 16, pad + 16, cardW, cardH, 36);
  ctx.fill();

  ctx.fillStyle = "#F5F1E8";
  ctx.strokeStyle = "#151515";
  ctx.lineWidth = 8;
  roundRect(ctx, pad, pad, cardW, cardH, 36);
  ctx.fill();
  ctx.stroke();

  const headerH = options.format === "linkedin" ? 72 : 96;
  ctx.fillStyle = "#151515";
  roundRect(ctx, pad, pad, cardW, headerH, [32, 32, 0, 0]);
  ctx.fill();

  ctx.fillStyle = "#D5FF36";
  ctx.font = `900 ${options.format === "linkedin" ? 32 : 42}px "Space Grotesk", Arial, sans-serif`;
  ctx.fillText("gitwrapped.", pad + 36, pad + headerH * 0.65);

  ctx.fillStyle = "#F5F1E8";
  ctx.font = `700 ${options.format === "linkedin" ? 20 : 26}px "JetBrains Mono", monospace`;
  const tagText = `${recap.year} EDITION${recap.isDemo ? " · DEMO" : ""}`;
  const tagW = ctx.measureText(tagText).width;
  ctx.fillText(tagText, pad + cardW - tagW - 36, pad + headerH * 0.63);

  const innerX = pad + 44;
  const innerW = cardW - 88;
  let cursorY = pad + headerH + (options.format === "linkedin" ? 42 : 64);

  ctx.fillStyle = "#151515";
  ctx.font = `700 ${options.format === "linkedin" ? 22 : 30}px "JetBrains Mono", monospace`;
  const handle = options.showUsername
    ? `@${recap.user.username}`
    : "ANONYMOUS DEVELOPER";
  ctx.fillText(handle, innerX, cursorY);

  cursorY += options.format === "linkedin" ? 56 : 86;

  const archBoxH = options.format === "story" ? 310 : options.format === "square" ? 230 : 145;
  ctx.fillStyle = theme.accent;
  ctx.strokeStyle = "#151515";
  ctx.lineWidth = 6;
  roundRect(ctx, innerX, cursorY, innerW, archBoxH, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#151515";
  ctx.font = `700 ${options.format === "linkedin" ? 18 : 24}px "JetBrains Mono", monospace`;
  ctx.fillText("DEVELOPER ARCHETYPE", innerX + 28, cursorY + 42);

  ctx.font = `900 ${options.format === "linkedin" ? 34 : 46}px "Space Grotesk", Arial, sans-serif`;
  ctx.fillText(recap.personality.title, innerX + 28, cursorY + (options.format === "linkedin" ? 105 : 118));

  if (options.format !== "linkedin") {
    ctx.font = `600 26px "Inter", Arial, sans-serif`;
    drawWrappedText(ctx, recap.personality.tagline, innerX + 28, cursorY + 174, innerW - 56, 36);
  }

  cursorY += archBoxH + (options.format === "linkedin" ? 28 : 44);

  const stats = [
    { label: "COMMITS", val: recap.totals.commits.toLocaleString(), bg: "#FF5738", fg: "#F5F1E8" },
    { label: "TOP LANGUAGE", val: recap.topLanguage.name, bg: "#7957FF", fg: "#F5F1E8" },
    { label: "ACTIVE REPOS", val: String(recap.totals.repositoriesTouched), bg: "#FF79B9", fg: "#151515" },
    { label: "PEAK MONTH", val: recap.peakMonth, bg: "#151515", fg: "#D5FF36" },
  ];

  const cols = options.format === "linkedin" ? 4 : 2;
  const gap = 20;
  const cellW = (innerW - gap * (cols - 1)) / cols;
  const cellH = options.format === "story" ? 220 : options.format === "square" ? 165 : 125;

  stats.forEach((s, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const sx = innerX + col * (cellW + gap);
    const sy = cursorY + row * (cellH + gap);

    ctx.fillStyle = s.bg;
    ctx.strokeStyle = "#151515";
    ctx.lineWidth = 5;
    roundRect(ctx, sx, sy, cellW, cellH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = s.fg;
    ctx.font = `700 ${options.format === "linkedin" ? 16 : 22}px "JetBrains Mono", monospace`;
    ctx.fillText(s.label, sx + 22, sy + 42);

    ctx.font = `900 ${options.format === "linkedin" ? 30 : 44}px "Space Grotesk", Arial, sans-serif`;
    ctx.fillText(s.val, sx + 22, sy + cellH - 30);
  });

  if (options.format === "story") {
    const bannerY = pad + cardH - 220;
    ctx.fillStyle = "#151515";
    roundRect(ctx, innerX, bannerY, innerW, 110, 20);
    ctx.fill();
    ctx.fillStyle = "#D5FF36";
    ctx.font = `700 28px "JetBrains Mono", monospace`;
    ctx.fillText(`MAIN CHARACTER REPO: ${recap.mainCharacterRepo.name}`, innerX + 28, bannerY + 64);
  }

  ctx.fillStyle = "#151515";
  ctx.font = `700 ${options.format === "linkedin" ? 18 : 24}px "JetBrains Mono", monospace`;
  ctx.fillText("YOUR COMMITS HAVE A STORY. — GITWRAPPED", innerX, pad + cardH - 34);

  return canvasToBlob(canvas);
}

export async function exportStarterPackPng(
  recap: AnnualRecapData,
  showUsername: boolean
): Promise<Blob> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  ctx.fillStyle = "#D5FF36";
  ctx.fillRect(0, 0, width, height);
  drawHalftone(ctx, width, height);

  const items = recap.starterPack ?? buildStarterPack(recap);
  const bgMap: Record<string, string> = {
    orange: "#FF5738",
    purple: "#7957FF",
    pink: "#FF79B9",
    lime: "#F5F1E8",
  };
  const fgMap: Record<string, string> = {
    orange: "#F5F1E8",
    purple: "#F5F1E8",
    pink: "#151515",
    lime: "#151515",
  };

  ctx.fillStyle = "#151515";
  ctx.font = `700 26px "JetBrains Mono", monospace`;
  ctx.fillText(
    showUsername ? `@${recap.user.username} · ${recap.year} STARTER PACK` : `YOUR ${recap.year} STARTER PACK`,
    72,
    92
  );

  ctx.font = `900 54px "Space Grotesk", Arial, sans-serif`;
  ctx.fillText(recap.personality.title, 72, 162);

  const gap = 32;
  const tileW = (width - 144 - gap) / 2;
  const tileH = 380;

  items.slice(0, 4).forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 72 + col * (tileW + gap);
    const y = 220 + row * (tileH + gap);

    ctx.fillStyle = "#151515";
    roundRect(ctx, x + 12, y + 12, tileW, tileH, 28);
    ctx.fill();

    ctx.fillStyle = bgMap[item.accent] || "#F5F1E8";
    ctx.strokeStyle = "#151515";
    ctx.lineWidth = 6;
    roundRect(ctx, x, y, tileW, tileH, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#151515";
    roundRect(ctx, x + 28, y + 28, 190, 46, 12);
    ctx.fill();
    ctx.fillStyle = "#D5FF36";
    ctx.font = `700 20px "JetBrains Mono", monospace`;
    ctx.fillText(item.sticker, x + 44, y + 58);

    ctx.fillStyle = fgMap[item.accent] || "#151515";
    ctx.font = `900 38px "Space Grotesk", Arial, sans-serif`;
    drawWrappedText(ctx, item.title, x + 28, y + 170, tileW - 56, 48);

    ctx.font = `700 24px "JetBrains Mono", monospace`;
    drawWrappedText(ctx, item.subtitle, x + 28, y + 300, tileW - 56, 32);
  });

  ctx.fillStyle = "#151515";
  roundRect(ctx, 72, 1080, width - 144, 170, 28);
  ctx.fill();

  ctx.fillStyle = "#D5FF36";
  ctx.font = `900 54px "Space Grotesk", Arial, sans-serif`;
  ctx.fillText("THAT'S SO YOU.", 112, 1168);

  ctx.fillStyle = "#F5F1E8";
  ctx.font = `700 28px "JetBrains Mono", monospace`;
  ctx.fillText("gitwrapped.", width - 220, 1166);

  return canvasToBlob(canvas);
}

export interface CarouselSlideSpec {
  index: number;
  title: string;
  platformHint: string;
  bg: string;
  fg: string;
  accent: string;
  kicker: string;
  headline: string;
  body: string;
  footerTag: string;
}

export function getCarouselSlides(
  recap: AnnualRecapData,
  showUsername: boolean
): CarouselSlideSpec[] {
  const confessions = recap.confessions ?? buildCodingConfessions(recap);
  const roasts = recap.roasts.length > 0 ? recap.roasts : buildMultiCategoryRoasts(recap);
  const topUnlocked = recap.achievements.find((a) => a.unlocked) ?? recap.achievements[0];
  const handle = showUsername ? `@${recap.user.username}` : "My 2026 Code";

  return [
    {
      index: 0,
      title: "My Developer Personality",
      platformHint: "Instagram Stories / Carousel 1",
      bg: "#7957FF",
      fg: "#F5F1E8",
      accent: "#D5FF36",
      kicker: `${handle} · ${recap.year} ARCHETYPE`,
      headline: recap.personality.title,
      body: recap.personality.tagline,
      footerTag: "SLIDE 1/6 · GITWRAPPED",
    },
    {
      index: 1,
      title: "My Coding Year in Numbers",
      platformHint: "Instagram Carousel 2",
      bg: "#151515",
      fg: "#F5F1E8",
      accent: "#FF5738",
      kicker: `${handle} · THE RECEIPTS`,
      headline: `${recap.totals.commits.toLocaleString()} COMMITS`,
      body: `${recap.totals.repositoriesTouched} active repos · ${recap.totals.pullRequests} PRs · Top language: ${recap.topLanguage.name} (${recap.topLanguage.percentage.toFixed(1)}%).`,
      footerTag: "SLIDE 2/6 · GITWRAPPED",
    },
    {
      index: 2,
      title: "My Developer Starter Pack",
      platformHint: "Instagram / TikTok",
      bg: "#D5FF36",
      fg: "#151515",
      accent: "#FF79B9",
      kicker: `${handle} · STARTER PACK`,
      headline: "ONE MORE PROJECT.",
      body: `${recap.totals.repositoriesTouched} repos started · ${recap.languages.length} languages explored · Peak era: ${recap.peakMonth} (${recap.peakWeekday}s).`,
      footerTag: "SLIDE 3/6 · THAT'S SO YOU",
    },
    {
      index: 3,
      title: "My Coding Confession",
      platformHint: "Instagram Stories",
      bg: "#FF79B9",
      fg: "#151515",
      accent: "#151515",
      kicker: `${handle} · CONFESSION BOOTH`,
      headline: confessions[0]?.confession ?? "I started more projects than I finished.",
      body: confessions[0]?.receipt ?? `${recap.totals.repositoriesTouched} repositories in ${recap.year}`,
      footerTag: "SLIDE 4/6 · GITWRAPPED",
    },
    {
      index: 4,
      title: "My Biggest Achievement",
      platformHint: "LinkedIn / Discord",
      bg: "#FF5738",
      fg: "#F5F1E8",
      accent: "#D5FF36",
      kicker: `${handle} · BADGE UNLOCKED`,
      headline: topUnlocked ? topUnlocked.name.toUpperCase() : "MAIN CHARACTER ENERGY",
      body: topUnlocked ? `${topUnlocked.description} (${topUnlocked.progressLabel})` : `${recap.totals.commits} commits recorded.`,
      footerTag: "SLIDE 5/6 · GITWRAPPED",
    },
    {
      index: 5,
      title: "My GitHub Roast",
      platformHint: "Instagram / X",
      bg: "#151515",
      fg: "#D5FF36",
      accent: "#FF5738",
      kicker: `${handle} · ROAST MY GITHUB`,
      headline: roasts[1]?.headline ?? roasts[0]?.headline ?? "TOO MANY TABS",
      body: roasts[1]?.roast ?? roasts[0]?.roast ?? "Your commit history speaks for itself.",
      footerTag: "SLIDE 6/6 · GITWRAPPED",
    },
  ];
}

export async function exportCarouselSlidePng(
  recap: AnnualRecapData,
  slideIndex: number,
  showUsername: boolean
): Promise<Blob> {
  const slides = getCarouselSlides(recap, showUsername);
  const spec = slides[slideIndex] ?? slides[0];

  const width = 1080;
  const height = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  ctx.fillStyle = spec.bg;
  ctx.fillRect(0, 0, width, height);
  drawHalftone(ctx, width, height);

  ctx.fillStyle = "#151515";
  roundRect(ctx, 84, 84, width - 144, height - 144, 36);
  ctx.fill();

  ctx.fillStyle = "#F5F1E8";
  ctx.strokeStyle = "#151515";
  ctx.lineWidth = 8;
  roundRect(ctx, 68, 68, width - 144, height - 144, 36);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = spec.accent;
  roundRect(ctx, 112, 120, 480, 56, 16);
  ctx.fill();

  ctx.fillStyle = spec.accent === "#151515" || spec.accent === "#FF5738" ? "#F5F1E8" : "#151515";
  ctx.font = `700 22px "JetBrains Mono", monospace`;
  ctx.fillText(spec.kicker.slice(0, 36), 132, 156);

  ctx.fillStyle = "#151515";
  ctx.font = `900 58px "Space Grotesk", Arial, sans-serif`;
  drawWrappedText(ctx, spec.headline, 112, 285, width - 240, 72);

  ctx.fillStyle = "#151515";
  ctx.font = `600 32px "Inter", Arial, sans-serif`;
  drawWrappedText(ctx, spec.body, 112, 590, width - 240, 46);

  ctx.fillStyle = "#151515";
  ctx.font = `700 24px "JetBrains Mono", monospace`;
  ctx.fillText(spec.footerTag, 112, height - 132);
  ctx.fillText("gitwrapped.", width - 220, height - 132);

  return canvasToBlob(canvas);
}
