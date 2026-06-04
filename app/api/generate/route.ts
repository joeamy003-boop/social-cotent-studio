import { NextRequest, NextResponse } from "next/server";
import type { GoogleGenAI } from "@google/genai";
import type { GenerateRequest, Platform, PlatformPost } from "@/types";
import { PLATFORMS, countChars } from "@/lib/platforms";
import { getClient, MODEL, tryParseJson } from "@/lib/gemini";
import { buildSystemPrompt } from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

// What the model is asked to return (charCount/platform are authored server-side).
type ModelOut = {
  hook?: string;
  post?: string;
  hashtags?: string[];
  notes?: string;
};

export async function POST(req: NextRequest) {
  let body: GenerateRequest;
  try {
    body = (await req.json()) as GenerateRequest;
  } catch {
    return NextResponse.json({ error: "無效的請求內容。" }, { status: 400 });
  }

  const source = body.source?.trim();
  const platform = body.platform;
  if (!source) {
    return NextResponse.json({ error: "請先貼上素材內容。" }, { status: 400 });
  }
  if (!platform || !PLATFORMS[platform]) {
    return NextResponse.json({ error: "平台代碼無效。" }, { status: 400 });
  }

  const language = body.language?.trim() || "zh-TW";
  const brandVoice = body.brandVoice?.trim() || "中性專業";
  const system = buildSystemPrompt(platform, language, brandVoice);

  try {
    const ai = getClient();
    const post = await generateOne(ai, system, source, platform);
    return NextResponse.json(post);
  } catch (err) {
    const message = err instanceof Error ? err.message : "發生未知錯誤。";
    console.error("[generate]", platform, message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Per the contract: ask for valid-JSON-only; if parsing fails, retry once with
// a hardened instruction appended. (responseMimeType already enforces JSON, so
// the retry is just a safety net.)
const HARDEN =
  "\n\n（重要）只輸出一個合法的 JSON 物件，不要任何前後說明文字，也不要 markdown 程式碼框。";

async function generateOne(
  ai: GoogleGenAI,
  system: string,
  source: string,
  platform: Platform,
): Promise<PlatformPost> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const userContent = attempt === 0 ? source : source + HARDEN;
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: userContent,
      config: {
        systemInstruction: system,
        responseMimeType: "application/json",
        maxOutputTokens: 4096,
        temperature: 0.65,
      },
    });

    const parsed = tryParseJson<ModelOut>(response.text ?? "");
    if (parsed && typeof parsed.post === "string" && parsed.post.trim()) {
      const hashtags = Array.isArray(parsed.hashtags)
        ? parsed.hashtags.map((t) => String(t).replace(/^#+/, "").trim()).filter(Boolean)
        : [];
      return {
        platform,
        hook: parsed.hook?.trim() ?? "",
        post: parsed.post,
        hashtags,
        charCount: countChars(parsed.post, platform),
        notes: parsed.notes?.trim() || undefined,
      };
    }
  }
  throw new Error("模型回傳的格式無法解析，請再試一次。");
}
