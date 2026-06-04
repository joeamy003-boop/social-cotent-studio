// Types mirror the interface contract in prompts/_interface.md.
// The app speaks exactly this shape to/from the prompt library.

export type Platform = "x" | "linkedin" | "instagram" | "facebook";

/** Per the contract: one API request per platform. */
export interface GenerateRequest {
  /** Raw material: article, press release, pasted URL content, or a topic. */
  source: string;
  platform: Platform;
  /** Output language. Defaults to "zh-TW". */
  language?: string;
  /** Brand voice description. Defaults to "中性專業". */
  brandVoice?: string;
}

/**
 * The object the model returns (contract §3). `charCount` is recomputed
 * server-side from `post` for reliability; everything else comes from the model.
 */
export interface PlatformPost {
  platform: Platform;
  /** Opening hook (first line), pulled out for UI emphasis. */
  hook: string;
  /** The complete, ready-to-paste post (hashtags already placed per platform). */
  post: string;
  /** Suggested hashtags WITHOUT the # — the UI decides how to render them. */
  hashtags: string[];
  charCount: number;
  /** Optional reminder, e.g. "IG 的 hashtag 建議放留言區". */
  notes?: string;
}
