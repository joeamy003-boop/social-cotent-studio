"use client";

import { useEffect, useState } from "react";
import type { Platform, PlatformPost } from "@/types";
import { PLATFORMS, countChars } from "@/lib/platforms";
import { PlatformBadge } from "./PlatformBadge";

export type CardState =
  | { status: "loading" }
  | { status: "done"; post: PlatformPost }
  | { status: "error"; error: string; code?: string };

export function ResultCard({
  state,
  platform,
  onRegenerate,
  index,
}: {
  state: CardState;
  platform: Platform;
  onRegenerate: () => void;
  index: number;
}) {
  const cfg = PLATFORMS[platform];

  return (
    <article
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface animate-fade-up"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="h-1" style={{ background: cfg.gradient ?? cfg.color }} />
      <div className="flex flex-1 flex-col gap-4 p-5">
        {state.status === "done" ? (
          <DoneCard post={state.post} platform={platform} onRegenerate={onRegenerate} />
        ) : (
          <>
            <CardHeader platform={platform} />
            {state.status === "loading" ? (
              <LoadingBody />
            ) : (
              <ErrorBody message={state.error} code={state.code} onRetry={onRegenerate} />
            )}
          </>
        )}
      </div>
    </article>
  );
}

function CardHeader({
  platform,
  right,
}: {
  platform: Platform;
  right?: React.ReactNode;
}) {
  const cfg = PLATFORMS[platform];
  return (
    <header className="flex items-start justify-between">
      <div className="flex items-center gap-2.5">
        <PlatformBadge cfg={cfg} size={26} />
        <div className="leading-tight">
          <div className="font-display text-lg font-semibold">{cfg.label}</div>
          <div className="text-xs text-ink-soft">{cfg.blurb}</div>
        </div>
      </div>
      {right}
    </header>
  );
}

function DoneCard({
  post,
  platform,
  onRegenerate,
}: {
  post: PlatformPost;
  platform: Platform;
  onRegenerate: () => void;
}) {
  const cfg = PLATFORMS[platform];
  const [copied, setCopied] = useState<"" | "post" | "tags">("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.post);

  // Reset the editable draft whenever this card is (re)generated.
  useEffect(() => {
    setDraft(post.post);
    setEditing(false);
  }, [post]);

  const edited = draft.trim() !== post.post.trim();
  const charCount = countChars(draft, platform);

  // Split off the hook so we can highlight it (only when it's the lead line).
  let lead = "";
  let rest = draft;
  const hook = post.hook?.trim() ?? "";
  if (hook && draft.trimStart().startsWith(hook)) {
    lead = hook;
    rest = draft.trimStart().slice(hook.length).replace(/^\s+/, "");
  }

  async function copy(kind: "post" | "tags", text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <>
      <CardHeader
        platform={platform}
        right={
          <div className="flex items-center gap-2">
            {edited && <span className="text-xs text-ink-soft/70">已編輯</span>}
            <CharMeter count={charCount} limit={cfg.charLimit} />
          </div>
        }
      />

      {editing ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={8}
          className="scroll-thin w-full resize-y rounded-lg border border-accent/50 bg-paper px-3 py-2 text-[15px] leading-relaxed text-ink outline-none"
        />
      ) : (
        <div className="scroll-thin max-h-80 overflow-y-auto">
          {lead && (
            <p className="mb-2 border-l-2 border-accent pl-2.5 text-[15px] font-medium leading-relaxed text-ink">
              {lead}
            </p>
          )}
          <p className="post-body text-[15px] leading-relaxed">{rest}</p>
        </div>
      )}

      {post.hashtags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {post.hashtags.map((tag) => (
            <span key={tag} className="rounded-md bg-paper px-2 py-0.5 text-xs text-ink-soft">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {post.notes && <p className="text-xs text-ink-soft">💡 {post.notes}</p>}

      <footer className="mt-auto flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => copy("post", draft)}
          className="flex-1 rounded-lg bg-ink px-3 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink/90"
        >
          {copied === "post" ? "已複製 ✓" : "複製貼文"}
        </button>
        {post.hashtags.length > 0 && (
          <button
            type="button"
            onClick={() => copy("tags", post.hashtags.map((t) => `#${t}`).join(" "))}
            className="rounded-lg border border-line px-3 py-2 text-sm text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
          >
            {copied === "tags" ? "已複製 ✓" : "複製標籤"}
          </button>
        )}
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className={[
            "rounded-lg border px-3 py-2 text-sm transition-colors",
            editing
              ? "border-accent text-accent"
              : "border-line text-ink-soft hover:border-ink/40 hover:text-ink",
          ].join(" ")}
        >
          {editing ? "完成" : "編輯"}
        </button>
        <button
          type="button"
          onClick={onRegenerate}
          title="重新生成"
          className="rounded-lg border border-line px-3 py-2 text-sm text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
        >
          ↻
        </button>
      </footer>
    </>
  );
}

function CharMeter({ count, limit }: { count: number; limit: number | null }) {
  if (limit === null) {
    return <span className="text-xs tabular-nums text-ink-soft">{count} 字</span>;
  }
  const over = count > limit;
  const near = !over && count > limit * 0.9;
  const color = over ? "text-warn font-semibold" : near ? "text-amber-600" : "text-ink-soft";
  return (
    <span className={`text-xs tabular-nums ${color}`}>
      {count} / {limit}
      {over && " ⚠"}
    </span>
  );
}

function LoadingBody() {
  return (
    <div className="space-y-2.5 py-1">
      {[92, 100, 84, 96, 70].map((w, i) => (
        <div key={i} className="shimmer h-3 rounded bg-paper" style={{ width: `${w}%` }} />
      ))}
      <div className="pt-1 text-xs text-ink-soft">為這個平台重新改寫中…</div>
    </div>
  );
}

const ERROR_HINTS: Record<string, string> = {
  rate_limit: "免費額度有每分鐘／每日上限。稍等片刻再按重試，或在 .env.local 改用 gemini-2.0-flash。",
  invalid_key: "請確認 .env.local（或 Vercel 環境變數）裡的 GEMINI_API_KEY 正確。",
  safety: "換個素材或調整用字再試。",
};

function ErrorBody({
  message,
  code,
  onRetry,
}: {
  message: string;
  code?: string;
  onRetry: () => void;
}) {
  const hint = code ? ERROR_HINTS[code] : undefined;
  return (
    <div className="rounded-lg border border-warn/30 bg-warn/5 p-3 text-sm text-warn">
      <p className="font-medium">{message}</p>
      {hint && <p className="mt-1 text-xs text-warn/80">{hint}</p>}
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 rounded-md border border-warn/40 px-3 py-1 text-xs hover:bg-warn/10"
      >
        重試
      </button>
    </div>
  );
}
