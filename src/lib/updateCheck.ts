// n-suite update check (notify-only), vendored from ndisc's
// src/lib/updateCheck.ts (SUITE.md § Version format). Two nview differences:
//
// 1. Every nview release so far is a pre-release (v0.1.0-beta.N), which
//    GitHub's /releases/latest skips. So this reads the newest few releases
//    and takes the highest version that is not a draft, pre-releases included.
// 2. It runs only in the Android build, which is the one people install from
//    GitHub (the sideloaded APK). iOS gets no check and no GitHub link: App
//    Store and TestFlight builds may not send people elsewhere to install. The
//    web/PWA build updates itself, so a check there has nothing to offer.
//
// Nothing is downloaded or installed: the version chip shows a dot and links
// out to the release page.
//
// Privacy: each check tells GitHub this device's IP and which app asked. The
// check can be switched off from the chip's popover; the choice is kept in
// localStorage. A fresh result is cached for a day so restarts don't re-ask.

import { Capacitor } from "@capacitor/core";

export const APP_REPO = "xjmzx/nview";
export const REPO_URL = `https://github.com/${APP_REPO}`;

const platform = Capacitor.getPlatform();
/** The daily check, the update dot and the release link. */
export const UPDATES_SUPPORTED = platform === "android";
/** A link to the source repo. Not on iOS (see above). */
export const SHOW_REPO_LINK = platform !== "ios";

const CHECK_EVERY_MS = 24 * 60 * 60 * 1000;
const ENABLED_KEY = "updateCheck.enabled";
const CACHE_KEY = "updateCheck.cache";

export type LatestRelease = {
  version: string; // tag without the leading "v"
  url: string; // the release's html page
  publishedAt: string | null;
};

type Cache = { repo: string; checkedAt: number; latest: LatestRelease | null };

export function loadEnabled(): boolean {
  try {
    return localStorage.getItem(ENABLED_KEY) !== "false";
  } catch {
    return true;
  }
}

export function saveEnabled(on: boolean): void {
  try {
    localStorage.setItem(ENABLED_KEY, on ? "true" : "false");
  } catch {
    /* storage unavailable — the choice lasts this session only */
  }
}

export function loadCache(): Cache | null {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as Cache | null;
    return c && c.repo === APP_REPO && typeof c.checkedAt === "number" ? c : null;
  } catch {
    return null;
  }
}

function saveCache(latest: LatestRelease | null): Cache {
  const c: Cache = { repo: APP_REPO, checkedAt: Date.now(), latest };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {
    /* ignore */
  }
  return c;
}

export function cacheIsFresh(c: Cache | null): boolean {
  return !!c && Date.now() - c.checkedAt < CHECK_EVERY_MS;
}

export const RECHECK_MS = CHECK_EVERY_MS;

// The newest ten releases are plenty to find the highest one. An empty list
// (no releases yet) answers null, not an error.
export async function fetchLatest(): Promise<Cache> {
  const res = await fetch(`https://api.github.com/repos/${APP_REPO}/releases?per_page=10`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const list = (await res.json()) as {
    tag_name?: string;
    html_url?: string;
    published_at?: string | null;
    draft?: boolean;
  }[];
  if (!Array.isArray(list)) throw new Error("unexpected releases payload");
  let best: LatestRelease | null = null;
  for (const r of list) {
    if (r.draft || !r.tag_name || !r.html_url) continue;
    const version = r.tag_name.replace(/^v/, "");
    if (!best || compareSemver(version, best.version) > 0) {
      best = { version, url: r.html_url, publishedAt: r.published_at ?? null };
    }
  }
  return saveCache(best);
}

// Semver precedence: major.minor.patch numerically, then a version WITH a
// pre-release suffix sorts below the same version without one
// (0.9.2-beta.1 < 0.9.2), and pre-release identifiers compare dot by dot,
// numeric ones numerically. Build metadata (+…) is ignored.
export function compareSemver(a: string, b: string): number {
  const split = (v: string) => {
    const [core, pre] = v.replace(/^v/, "").split("+")[0].split(/-(.*)/s);
    const nums = core.split(".").map((n) => parseInt(n, 10) || 0);
    while (nums.length < 3) nums.push(0);
    return { nums, pre: pre ? pre.split(".") : [] };
  };
  const x = split(a);
  const y = split(b);
  for (let i = 0; i < 3; i++) {
    if (x.nums[i] !== y.nums[i]) return x.nums[i] < y.nums[i] ? -1 : 1;
  }
  if (!x.pre.length || !y.pre.length) {
    return x.pre.length === y.pre.length ? 0 : x.pre.length ? -1 : 1;
  }
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i];
    const q = y.pre[i];
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    const pn = /^\d+$/.test(p);
    const qn = /^\d+$/.test(q);
    if (pn && qn) {
      if (+p !== +q) return +p < +q ? -1 : 1;
    } else if (pn !== qn) {
      return pn ? -1 : 1;
    } else if (p !== q) {
      return p < q ? -1 : 1;
    }
  }
  return 0;
}
