"use client";

import type { Platform } from "@/types";
import { SOURCE_MAX_CHARS } from "@/lib/platforms";
import { SAMPLES, type Sample } from "@/lib/samples";
import { PlatformSelector } from "./PlatformSelector";

export type Language = "zh-TW" | "en";

export function Composer({
  source,
  setSource,
  selected,
  onTogglePlatform,
  brandVoice,
  setBrandVoice,
  language,
  setLanguage,
  onGenerate,
  onLoadSample,
  running,
}: {
  source: string;
  setSource: (v: string) => void;
  selected: Set<Platform>;
  onTogglePlatform: (id: Platform) => void;
  brandVoice: string;
  setBrandVoice: (v: string) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  onGenerate: () => void;
  onLoadSample: (s: Sample) => void;
  running: boolean;
}) {
  const len = source.trim().length;
  const over = len > SOURCE_MAX_CHARS;
  const canGenerate = len > 0 && !over && selected.size > 0 && !running;

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      {/* source label + try-example */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-medium uppercase tracking-wider text-ink-soft">
          素材
        </label>
        <div className="flex items-center gap-1.5 text-xs text-ink-soft">
          <span>試試範例：</span>
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={running}
              onClick={() => onLoadSample(s)}
              className="rounded-full border border-line px-2.5 py-0.5 transition-colors hover:border-ink/40 hover:text-ink disabled:opacity-50"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={source}
        onChange={(e) => setSource(e.target.value)}
        rows={7}
        placeholder="貼上一篇文章、一段新聞稿，或單純一個主題。例如：「我們推出了 AI 會議助手，會後 30 秒自動產出結構化筆記與待辦……」"
        className={[
          "scroll-thin w-full resize-y rounded-xl border bg-paper px-4 py-3 leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-soft/55",
          over ? "border-warn focus:border-warn" : "border-line focus:border-accent/50",
        ].join(" ")}
      />
      <div className="mt-1 flex justify-end">
        <span className={`text-xs tabular-nums ${over ? "text-warn font-medium" : "text-ink-soft/70"}`}>
          {len.toLocaleString()} / {SOURCE_MAX_CHARS.toLocaleString()}
          {over && " ・ 太長了"}
        </span>
      </div>

      {/* platforms */}
      <div className="mt-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-soft">
          平台（可多選）
        </p>
        <PlatformSelector selected={selected} onToggle={onTogglePlatform} disabled={running} />
      </div>

      {/* brand voice + language */}
      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-ink-soft">
            品牌語氣（選填）
          </label>
          <input
            type="text"
            value={brandVoice}
            onChange={(e) => setBrandVoice(e.target.value)}
            placeholder="例：專業但親切，面向開發者"
            className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/55 focus:border-accent/50"
          />
        </div>
        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-ink-soft">
            輸出語言
          </label>
          <div className="inline-flex rounded-xl border border-line bg-paper p-1">
            {(["zh-TW", "en"] as Language[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLanguage(l)}
                className={[
                  "rounded-lg px-3 py-1.5 text-sm transition-colors",
                  language === l ? "bg-ink text-paper" : "text-ink-soft hover:text-ink",
                ].join(" ")}
              >
                {l === "zh-TW" ? "中文" : "EN"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* generate */}
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate}
          className={[
            "rounded-xl px-7 py-3 text-sm font-medium transition-all",
            canGenerate
              ? "bg-accent text-white hover:brightness-95 active:scale-[0.99]"
              : "cursor-not-allowed bg-line text-ink-soft",
          ].join(" ")}
        >
          {running ? "生成中…" : "一鍵生成"}
        </button>
      </div>
    </div>
  );
}
