"use client";

import type { Platform } from "@/types";
import { PLATFORM_LIST } from "@/lib/platforms";
import { PlatformBadge } from "./PlatformBadge";

export function PlatformSelector({
  selected,
  onToggle,
  disabled,
}: {
  selected: Set<Platform>;
  onToggle: (id: Platform) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {PLATFORM_LIST.map((cfg) => {
        const active = selected.has(cfg.id);
        return (
          <button
            key={cfg.id}
            type="button"
            disabled={disabled}
            onClick={() => onToggle(cfg.id)}
            aria-pressed={active}
            className={[
              "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-all disabled:opacity-50",
              active
                ? "border-ink bg-ink text-paper"
                : "border-line bg-surface text-ink-soft hover:border-ink/40 hover:text-ink",
            ].join(" ")}
          >
            <PlatformBadge cfg={cfg} size={18} />
            {cfg.label}
          </button>
        );
      })}
    </div>
  );
}
