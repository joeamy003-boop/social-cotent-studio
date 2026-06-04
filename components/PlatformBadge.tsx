import type { PlatformConfig } from "@/lib/platforms";

const MARK: Record<string, string> = {
  x: "X",
  linkedin: "in",
  instagram: "IG",
  facebook: "f",
};

export function PlatformBadge({
  cfg,
  size = 28,
}: {
  cfg: PlatformConfig;
  size?: number;
}) {
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-[7px] font-display font-semibold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.46,
        background: cfg.gradient ?? cfg.color,
        lineHeight: 1,
      }}
    >
      {MARK[cfg.id] ?? cfg.label[0]}
    </span>
  );
}
