import type { Platform } from "@/types";

// The prompt library, imported verbatim. These strings are the single source
// of truth for every platform rule — this file only concatenates them in the
// order the interface contract (prompts/_interface.md §2) specifies. It does
// NOT define or rewrite any platform rule.
import basePrompt from "@/prompts/_base.md";
import xPrompt from "@/prompts/x-twitter.md";
import linkedinPrompt from "@/prompts/linkedin.md";
import instagramPrompt from "@/prompts/instagram.md";
import facebookPrompt from "@/prompts/facebook.md";

const PLATFORM_PROMPT: Record<Platform, string> = {
  x: xPrompt,
  linkedin: linkedinPrompt,
  instagram: instagramPrompt,
  facebook: facebookPrompt,
};

/**
 * Build the system prompt for one platform.
 *
 *   system = _base.md
 *          + "\n\n---\n\n"
 *          + {platform}.md
 *          + 【本次任務參數】(language + brandVoice)
 */
export function buildSystemPrompt(
  platform: Platform,
  language: string,
  brandVoice: string,
): string {
  return [
    basePrompt.trim(),
    "---",
    PLATFORM_PROMPT[platform].trim(),
    `【本次任務參數】\n輸出語言：${language}\n品牌語氣：${brandVoice}`,
  ].join("\n\n");
}
