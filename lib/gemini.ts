import { GoogleGenAI } from "@google/genai";

// Free tier (Google AI Studio) covers gemini-2.5-flash and gemini-2.0-flash.
// 2.5-flash gives better quality; if you hit rate limits during heavy testing,
// set GEMINI_MODEL=gemini-2.0-flash (higher RPM on the free tier).
// Current free-tier model list: https://ai.google.dev/gemini-api/docs/pricing
export const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

let ai: GoogleGenAI | null = null;

export function getClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "缺少 GEMINI_API_KEY。請把 .env.local.example 複製成 .env.local 並填入金鑰（到 https://aistudio.google.com 取得）。",
    );
  }
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return ai;
}

/**
 * Parse the model's JSON. With responseMimeType:"application/json" Gemini
 * returns clean JSON, but we stay tolerant (strip fences / extract first
 * {...}) and return null on failure so the caller can retry.
 */
export function tryParseJson<T>(raw: string): T | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    /* fall through */
  }

  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      /* give up */
    }
  }
  return null;
}
