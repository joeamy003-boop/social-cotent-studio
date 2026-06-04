"use client";

import { useState } from "react";
import type { PlatformPost } from "@/types";
import { PLATFORMS } from "@/lib/platforms";
import { PlatformBadge } from "./PlatformBadge";

export type CardState =
  | { status: "loading" }
  | { status: "done"; post: PlatformPost }
  | { status: "error"; error: string };

export function ResultCard({
  state,
  platform,
  onRegenerate,
  index,
}: {
  state: CardState;
  platform: keyof typeof PLATFORMS;
  onRegenerate: () => void;
  index: number;
}) {
  const cfg = PLATFORMS[platform];
  const [copied, setCopied] = useState<"" | "post" | "tags">("");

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
    <article
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface animate-fade-up"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="h-1" style={{ background: cfg.gradient ?? cfg.color }} />

      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* header */}
        <header className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <PlatformBadge cfg={cfg} size={26} />
            <div className="leading-tight">
              <div className="font-display text-lg font-semibold">
                {cfg.label}
              </div>
              <div className="text-xs text-ink-soft">{cfg.blurb}</div>
            </div>
          </div>
          {state.status === "done" && (
            <CharMeter count={state.post.charCount} limit={cfg.charLimit} />
          )}
        </header>

        {state.status === "loading" && <LoadingBody />}

        {state.status === "error" && (
          <ErrorBody message={state.error} onRetry={onRegenerate} />
        )}

        {state.status === "done" && (
          <DoneBody
            post={state.post}
            copied={copied}
            onCopyPost={() => copy("post", state.post.post)}
            onCopyTags={() =>
              copy(
                "tags",
                state.post.hashtags.map((t) => `#${t}`).join(" "),
              )
            }
            onRegenerate={onRegenerate}
          />
        )}
      </div>
    </article>
  );
}

function CharMeter({
  count,
  limit,
}: {
  count: number;
  limit: number | null;
}) {
  if (limit === null) {
    return (
      <span className="text-xs tabular-nums text-ink-soft">{count} 字</span>
    );
  }
  const over = count > limit;
  const near = !over && count > limit * 0.9;
  const color = over
    ? "text-warn font-semibold"
    : near
      ? "text-amber-600"
      : "text-ink-soft";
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
        <div
          key={i}
          className="shimmer h-3 rounded bg-paper"
          style={{ width: `${w}%` }}
        />
      ))}
      <div className="pt-1 text-xs text-ink-soft">為這個平台重新改寫中…</div>
    </div>
  );
}

function ErrorBody({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-lg border border-warn/30 bg-warn/5 p-3 text-sm text-warn">
      {message}
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 block rounded-md border border-warn/40 px-3 py-1 text-xs hover:bg-warn/10"
      >
        重試
      </button>
    </div>
  );
}

function DoneBody({
  post,
  copied,
  onCopyPost,
  onCopyTags,
  onRegenerate,
}: {
  post: PlatformPost;
  copied: "" | "post" | "tags";
  onCopyPost: () => void;
  onCopyTags: () => void;
  onRegenerate: () => void;
}) {
  return (
    <>
      <p className="post-body scroll-thin max-h-80 overflow-y-auto text-[15px] leading-relaxed">
        {post.post}
      </p>

      {post.hashtags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {post.hashtags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-paper px-2 py-0.5 text-xs text-ink-soft"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {post.notes && (
        <p className="text-xs text-ink-soft">💡 {post.notes}</p>
      )}

      <footer className="mt-auto flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onCopyPost}
          className="flex-1 rounded-lg bg-ink px-3 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink/90"
        >
          {copied === "post" ? "已複製 ✓" : "複製貼文"}
        </button>
        {post.hashtags.length > 0 && (
          <button
            type="button"
            onClick={onCopyTags}
            className="rounded-lg border border-line px-3 py-2 text-sm text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
          >
            {copied === "tags" ? "已複製 ✓" : "複製標籤"}
          </button>
        )}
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
