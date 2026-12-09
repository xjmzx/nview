import { sourcePlatform } from "../lib/source";
import type { Release } from "../lib/nostr";

type Props = {
  release: Release;
  className?: string;
  // Box size in px. The disc is 6/7 of it (r 3 in a 7 box), so the default 7
  // draws the 6px dot the cover chip and the list row share; the cover wall
  // passes 6 for a 5px one.
  size?: number;
  // Dots drawn before a "+n" (the cover wall shows two).
  max?: number;
};

// The partial fade, as ndisc draws it: near-solid on the left, a steep drop
// through the middle, a faint tail that keeps the round edge.
const FADE: [number, number][] = [
  [0, 1],
  [0.25, 0.97],
  [0.4, 0.8],
  [0.5, 0.5],
  [0.6, 0.28],
  [0.75, 0.15],
  [1, 0.1],
];

let fadeSeq = 0;

function Disc({ size, color, partial }: { size: number; color: string | null; partial: boolean }) {
  const id = partial ? `src-fade-${++fadeSeq}` : "";
  return (
    <span
      className={`inline-flex shrink-0 ${color ? "" : "text-muted"}`}
      style={color ? { color } : undefined}
    >
      <svg width={size} height={size} viewBox="0 0 7 7" aria-hidden="true">
        {partial && (
          <defs>
            <linearGradient id={id}>
              {FADE.map(([o, a]) => (
                <stop key={o} offset={o} stopColor="currentColor" stopOpacity={a} />
              ))}
            </linearGradient>
          </defs>
        )}
        <circle cx="3.5" cy="3.5" r="3" fill={partial ? `url(#${id})` : "currentColor"} />
      </svg>
    </span>
  );
}

/**
 * Where a release came from: one dot per source, in order, from its published
 * `acquired` tags (release.v2, 2026-12). Each source's name and colour are the
 * owner's own, drawn as given; grey for a neutral source, faded when that
 * source gave only part of the release. Without `acquired` tags, one dot for
 * the platform its `source` link points at (see SOURCE_PLATFORMS), or nothing.
 * Companion to the medium glyph: shape there encodes physical/digital.
 * Mirrors the desktop ndisc source dots.
 */
export function SourceDot({ release, className = "", size = 7, max = 5 }: Props) {
  const dots = release.acquired.length
    ? release.acquired
    : (() => {
        const p = sourcePlatform(release);
        return p ? [{ name: p.label, color: p.color, partial: false }] : [];
      })();
  if (!dots.length) return null;
  const shown = dots.slice(0, max);
  const more = dots.length - shown.length;
  const label = dots.map((d) => (d.partial ? `${d.name} (partial)` : d.name)).join(", ");
  return (
    <span
      title={`${dots.length > 1 ? "sources" : "source"}: ${label}`}
      aria-label={`${dots.length > 1 ? "sources" : "source"}: ${label}`}
      className={`inline-flex items-center shrink-0 ${className}`}
      style={{ gap: Math.max(1, size / 4) }}
    >
      {shown.map((d, i) => (
        <Disc key={i} size={size} color={d.color} partial={d.partial} />
      ))}
      {more > 0 && (
        <span className="text-muted leading-none" style={{ fontSize: Math.max(7, size + 1) }}>
          +{more}
        </span>
      )}
    </span>
  );
}
