import { NextRequest, NextResponse } from "next/server";
import type { GoogleGenAI } from "@google/genai";
import type { GenerateRequest, Platform, PlatformPost } from "@/types";
import { PLATFORMS, countChars, SOURCE_MAX_CHARS } from "@/lib/platforms";
import { getClient, MODEL, tryParseJson } from "@/lib/gemini";
import { buildSystemPrompt } from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

type ModelOut = { hook?: string; post?: string; hashtags?: string[]; notes?: string };

// App-level error with a stable code the UI can branch on.
class GenError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status = 422) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function POST(req: NextRequest) {
  let body: GenerateRequest;
  try {
    body = (await req.json()) as GenerateRequest;
  } catch {
    return NextResponse.json({ error: "無效的請求內容。", code: "bad_request" }, { status: 400 });
  }

  const source = body.source?.trim();
  const platform = body.platform;
  if (!source) {
    return NextResponse.json({ error: "請先貼上素材內容。", code: "bad_request" }, { status: 400 });
  }
  if (source.length > SOURCE_MAX_CHARS) {
    return NextResponse.json(
      {
        error: `素材太長了（${source.length} 字，上限 ${SOURCE_MAX_CHARS}）。請精簡或分段。`,
        code: "too_long",
      },
      { status: 400 },
    );
  }
  if (!platform || !PLATFORMS[platform]) {
    return NextResponse.json({ error: "平台代碼無效。", code: "bad_request" }, { status: 400 });
  }

  const language = body.language?.trim() || "zh-TW";
  const brandVoice = body.brandVoice?.trim() || "中性專業";
  const system = buildSystemPrompt(platform, language, brandVoice);

  try {
    const ai = getClient();
    const post = await generateOne(ai, system, source, platform);
    return NextResponse.json(post);
  } catch (err) {
    const c = classifyError(err);
    console.error("[generate]", platform, c.code, c.message);
    return NextResponse.json({ error: c.message, code: c.code }, { status: c.status });
  }
}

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
        temperature: 0.9,
      },
    });

    const text = response.text ?? "";

    // Detect a safety block / empty completion and surface it clearly
    // instead of letting it look like a JSON parse failure.
    if (!text.trim()) {
      const finish = response.candidates?.[0]?.finishReason;
      const blocked = response.promptFeedback?.blockReason;
      if (blocked || finish === "SAFETY" || finish === "PROHIBITED_CONTENT") {
        throw new GenError("safety", "這段內容被 Gemini 的安全機制擋下了。");
      }
      continue; // empty for another reason — let the retry run
    }

    const parsed = tryParseJson<ModelOut>(text);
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
  throw new GenError("parse", "模型回傳的格式無法解析，請再試一次。");
}

function classifyError(err: unknown): { code: string; message: string; status: number } {
  if (err instanceof GenError) {
    return { code: err.code, message: err.message, status: err.status };
  }
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  const status = (err as { status?: number })?.status;

  if (raw.includes("GEMINI_API_KEY")) {
    return { code: "invalid_key", message: "尚未設定 GEMINI_API_KEY。", status: 401 };
  }
  if (
    status === 429 ||
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota") ||
    lower.includes("rate limit")
  ) {
    return { code: "rate_limit", message: "觸發 Gemini 限流（額度上限）。", status: 429 };
  }
  if (
    status === 401 ||
    status === 403 ||
    lower.includes("api key") ||
    lower.includes("api_key_invalid") ||
    lower.includes("permission denied")
  ) {
    return { code: "invalid_key", message: "金鑰無效或沒有權限。", status: 401 };
  }
  return { code: "unknown", message: raw || "發生未知錯誤。", status: 500 };
}
