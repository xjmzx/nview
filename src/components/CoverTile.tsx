import { CoverArt } from "./CoverArt";
import { SourceDot } from "./SourceDot";
import type { Release } from "../lib/nostr";

interface Props {
  release: Release;
  onSelect: () => void;
}

// Image-only cover-wall tile: just the artwork and a tiny medium dot. Every
// other detail expands on tap. Mirrors the glmps `grid-xs` view.
export function CoverTile({ release, onSelect }: Props) {
  const isPhysical = release.medium?.trim().toLowerCase() === "physical";
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        title={`${release.artist} – ${release.title}`}
        className="group relative block w-full aspect-square rounded-md
                   overflow-hidden bg-surface active:opacity-80 transition"
      >
        <CoverArt
          src={release.image}
          alt={release.title}
          className="w-full h-full"
        />
        {/* The cover overlay the whole suite shares: the medium glyph and
            the source dot on ONE background. ndisc and glmps draw the same
            mark; only the tokens are this app's. The backdrop is what makes
            a hollow ring survive a pale cover. The box is the cover wall's,
            so the marks are a step smaller than the roomier views'. */}
        <span
          title={isPhysical ? "physical release" : "digital release"}
          className={
            "absolute top-1 left-1 z-10 inline-flex items-center gap-0.5 " +
            "rounded border bg-bg/80 backdrop-blur-sm px-1 py-0.5 " +
            (isPhysical
              ? "border-physical/40 text-physical"
              : "border-surface text-muted")
          }
        >
          <svg width="5" height="5" viewBox="0 0 6 6" aria-hidden="true" className="shrink-0">
            <circle
              cx="3"
              cy="3"
              r="2.2"
              fill={isPhysical ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1"
            />
          </svg>
          <SourceDot release={release} size={6} max={2} />
        </span>
      </button>
    </li>
  );
}
