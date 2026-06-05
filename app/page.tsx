"use client";

import { useState } from "react";
import type { Platform } from "@/types";
import { PLATFORM_LIST } from "@/lib/platforms";
import type { Sample } from "@/lib/samples";
import { Composer, type Language } from "@/components/Composer";
import { ResultCard, type CardState } from "@/components/ResultCard";

const ALL: Platform[] = ["x", "linkedin", "instagram", "facebook"];

export default function Home() {
  const [source, setSource] = useState("");
  const [brandVoice, setBrandVoice] = useState("");
  const [language, setLanguage] = useState<Language>("zh-TW");
  const [selected, setSelected] = useState<Set<Platform>>(new Set(ALL));

  const [cards, setCards] = useState<Partial<Record<Platform, CardState>>>({});
  const [running, setRunning] = useState(false);

  function togglePlatform(id: Platform) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function loadSample(s: Sample) {
    setSource(s.source);
    setBrandVoice(s.brandVoice);
    setSelected(new Set(s.platforms));
    setCards({});
  }

  // Fire one request per platform; each card updates the moment its call returns.
  async function runPlatform(platform: Platform) {
    setCards((prev) => ({ ...prev, [platform]: { status: "loading" } }));
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          platform,
          language,
          brandVoice: brandVoice.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCards((prev) => ({
          ...prev,
          [platform]: { status: "error", error: data.error ?? "生成失敗。", code: data.code },
        }));
        return;
      }
      setCards((prev) => ({ ...prev, [platform]: { status: "done", post: data } }));
    } catch {
      setCards((prev) => ({
        ...prev,
        [platform]: { status: "error", error: "連線失敗，請檢查網路後重試。", code: "network" },
      }));
    }
  }

  async function generate() {
    const targets = ALL.filter((p) => selected.has(p));
    if (!source.trim() || targets.length === 0) return;
    setRunning(true);
    setCards(Object.fromEntries(targets.map((p) => [p, { status: "loading" }])));
    await Promise.allSettled(targets.map(runPlatform));
    setRunning(false);
  }

  const visible = PLATFORM_LIST.filter((c) => cards[c.id]);
  const hasResults = visible.length > 0;

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="mb-9">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.22em] text-accent">
          一稿 · 多平台
        </p>
        <h1 className="font-display text-5xl leading-[1.04] tracking-tight sm:text-6xl">
          社群內容工作室
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">
          貼一份素材，一鍵產出為每個平台重新思考過的貼文。語氣、長度、開頭鉤子、hashtag
          策略，全部依平台慣例調整，不是換字複製。
        </p>
      </header>

      <Composer
        source={source}
        setSource={setSource}
        selected={selected}
        onTogglePlatform={togglePlatform}
        brandVoice={brandVoice}
        setBrandVoice={setBrandVoice}
        language={language}
        setLanguage={setLanguage}
        onGenerate={generate}
        onLoadSample={loadSample}
        running={running}
      />

      <div className="mt-10">
        {hasResults ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((cfg, i) => (
              <ResultCard
                key={cfg.id}
                platform={cfg.id}
                state={cards[cfg.id]!}
                index={i}
                onRegenerate={() => runPlatform(cfg.id)}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-ink-soft/70">
            生成的貼文會出現在這裡。
          </p>
        )}
      </div>
    </main>
  );
}
