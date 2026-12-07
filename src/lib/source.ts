import type { Release } from "./nostr";

// Source platforms recognised from a release's published `source` tag (an
// http(s) URL). The reader half of the desktop ndisc app's lib/source.ts: the
// SOURCE_PLATFORMS roster below is copied from there, entries, domains and
// colours alike, so the same link gives the same dot across the suite. Change
// it in ndisc first, then here, in nview and in all three glmps forks (the
// fizx one is a local-only mirror). Colours are platform BRAND colours, a
// shared constant, NOT the site palette. The medium glyph's SHAPE already
// encodes digital vs physical, so colour answers one question: *which store*.
//
// What a reader cannot see. ndisc colours most of the catalogue from a
// per-release source label (Bandcamp, Apple Music, Record Store, …) that is
// stored locally and never published, and from a Bandcamp purchase id that is
// not published either. A reader has only the `source` link, which for most
// releases is a Discogs catalogue page: a release link, not a store, so it
// draws no dot. A reader therefore shows a dot on far fewer releases than
// ndisc does, and the ones it shows can still differ: ndisc keeps a "Record
// Store" release grey even when its link points at a store.
//
// There is deliberately no guess from the notes (the event content). Readers
// used to call a release Bandcamp when its notes mentioned "bandcamp"; in the
// catalogue those words are leftover "Visit https://….bandcamp.com" file
// comments, not receipts, and they painted Apple Music and Record Store
// releases Bandcamp blue.
export interface SourcePlatform {
  key: string;
  label: string;
  domain?: string; // matched as a substring of the lowercased source URL
  color: string;
}

export const SOURCE_PLATFORMS: SourcePlatform[] = [
  // Digital stores — a download you own, each recognisable at a glance.
  { key: "bandcamp", label: "Bandcamp", domain: "bandcamp.com", color: "#1da0c3" },
  { key: "boomkat", label: "Boomkat", domain: "boomkat.com", color: "#9d9d64" },
  { key: "bleep", label: "Bleep", domain: "bleep.com", color: "#e05a9c" },
  { key: "warp", label: "Warp", domain: "warp.net", color: "#3f5bf6" },
  { key: "planetmu", label: "Planet Mu", domain: "planet.mu", color: "#a8c94a" },
  // CPU's own shop (Bandcamp-backed; sells downloads and vinyl).
  { key: "cpu", label: "CPU Records", domain: "shop.cpurecords.net", color: "#ffffff" },
  // Streaming/catalogue links, which ndisc's link box saves as the source.
  { key: "applemusic", label: "Apple Music", domain: "music.apple.com", color: "#fa2d48" },
  { key: "spotify", label: "Spotify", domain: "open.spotify.com", color: "#1db954" },
  // Physical marketplace. A Discogs *catalogue* link (www.discogs.com) is a
  // release link, not an acquisition source, so it never tints. Only Discogs'
  // own shop (newreleases.discogs.com, a purchase) matches.
  { key: "discogs", label: "Discogs", domain: "newreleases.discogs.com", color: "#5e5c64" },
];

// The platform a release's source link points at, or null.
export function sourcePlatform(r: Release): SourcePlatform | null {
  const src = (r.source ?? "").toLowerCase();
  if (!src) return null;
  for (const p of SOURCE_PLATFORMS) {
    if (p.domain && src.includes(p.domain)) return p;
  }
  return null;
}
