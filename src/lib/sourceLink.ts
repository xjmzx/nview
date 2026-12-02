// How a reader shows a release's `source` link. Vendored: identical in nview,
// glmps.upleb.uk and glmps.nfunc.xyz.
//
// ndisc fills the source with the release's own Discogs link when there's no
// other, so that one repeats the Discogs pill and is hidden. Any other link
// is a real source, including a Discogs master or a different Discogs
// release, and is shown with a name that says which it is.

// The Discogs release a link is the page of, or null. Discogs adds a language
// prefix (/fr/release/…) and a name after the number.
export function discogsReleaseIdOf(url: string): string | null {
  const m = url
    .trim()
    .match(/^https?:\/\/(?:www\.)?discogs\.com\/(?:[^/?#]+\/)*release\/(\d+)/i);
  return m ? m[1] : null;
}

// True when the source only repeats one of the release's own Discogs ids
// (`i` tags such as "discogs:release:12345").
export function sourceRepeatsId(
  source: string | undefined,
  externalIds: string[],
): boolean {
  const id = source ? discogsReleaseIdOf(source) : null;
  if (!id) return false;
  return externalIds.some((i) => {
    const m = i.match(/^discogs:release:0*(\d+)$/i);
    return !!m && m[1] === id.replace(/^0+(?=\d)/, "");
  });
}

// The name to show for a source the platform list doesn't name. A Discogs
// master is named as one, so it isn't taken for the exact release.
export function sourceSiteName(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  const segs = u.pathname.toLowerCase().split("/");
  if (host === "discogs.com") {
    return segs.includes("master") ? "Discogs master" : "Discogs";
  }
  if (host === "musicbrainz.org") {
    return segs.includes("release-group") ? "MusicBrainz release group" : "MusicBrainz";
  }
  return host || null;
}
