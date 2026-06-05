import type { Platform } from "@/types";

// UI-only metadata. The actual content rules (tone, hooks, hashtag strategy)
// live entirely in prompts/*.md — nothing about them is duplicated here.
// charLimit values come from the interface contract: X 280, LinkedIn 3000,
// IG 2200, FB no hard limit (null).

export interface PlatformConfig {
  id: Platform;
  label: string;
  /** Card accent color */
  color: string;
  /** Optional gradient (Instagram) */
  gradient?: string;
  /** Recommended character ceiling, or null when there is none */
  charLimit: number | null;
  /** Short note shown under the platform name */
  blurb: string;
}

export const PLATFORMS: Record<Platform, PlatformConfig> = {
  x: {
    id: "x",
    label: "X",
    color: "#111111",
    charLimit: 280,
    blurb: "精煉 · 銳利",
  },
  linkedin: {
    id: "linkedin",
    label: "LinkedIn",
    color: "#0A66C2",
    charLimit: 3000,
    blurb: "專業 · 有人味",
  },
  instagram: {
    id: "instagram",
    label: "Instagram",
    color: "#DD2A7B",
    gradient: "linear-gradient(135deg,#F58529 0%,#DD2A7B 55%,#8134AF 100%)",
    charLimit: 2200,
    blurb: "親切 · 視覺感",
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    color: "#1877F2",
    charLimit: null,
    blurb: "敘事 · 段落分明",
  },
};

// Canonical order used everywhere in the UI.
export const PLATFORM_LIST: PlatformConfig[] = [
  PLATFORMS.x,
  PLATFORMS.linkedin,
  PLATFORMS.instagram,
  PLATFORMS.facebook,
];

const CJK = /[\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef\uac00-\ud7af]/;

/**
 * Count characters the way each platform does. X weights CJK as 2 (its real
 * rule, so the 280 budget ≈ 130 Chinese chars); others count code points.
 */
export function countChars(text: string, platform: Platform): number {
  if (platform === "x") {
    let n = 0;
    for (const ch of text) n += CJK.test(ch) ? 2 : 1;
    return n;
  }
  return [...text].length;
}

// Upper bound on the raw source input — a cost/abuse guard for the public
// deploy. Long articles fit comfortably; pasting a whole book does not.
export const SOURCE_MAX_CHARS = 10000;
