# Changelog

**Contract:** `release.v2` @ `b2e2524831d1d92595972024363b757e65fd0ba9c60d8ee17ecdabd6dbffcda8`
(2026-12 additive `acquired` tag; 2026-11b genre round — 74 active slugs, 5 genre slots + additive `discs` tag)

**Feed contract:** `feed.v1` @ `077fe7a6f70831ccf7c9640185c29e0b9c289ea22a1e4283064a1803ed1ea50c`
(kind:31239 feed-note channel — frozen 2026-06-23, pinned by `schema/feed.v1.json.sha256`)

ndisc-mobile is a read-only consumer of the **ndisc** Nostr wire contract. The
contract is vendored verbatim under `schema/` and pinned by SHA-256. Source of
truth: [xjmzx/ndisc](https://github.com/xjmzx/ndisc) — ndisc wins on any
discrepancy. A change to the emitted event format is a coordinated
`release.vN+1.json` bump, never an edit to a shipped version. This file tracks
the shared `release.vN` contract; the app's own version lives in `package.json`.

## Unreleased

### Added — a dot per source (release.v2 `acquired`, re-vendored 2026-12-10)

- `release.v2.json` re-vendored from ndisc: SHA `1c3169bb…` → `b2e2524c…`.
  Additive: an optional, repeatable `acquired` tag,
  `["acquired", <name>, <colour>, "partial"?]`, one per source, up to five.
- `Release.acquired` (`parseAcquired`): strict-but-recoverable, as in glmps.
- `SourceDot` draws one dot per source, in order, in the owner's colours (grey
  for a neutral source, faded when partial); the cover tile shows two and a
  "+n". Without `acquired` tags it falls back to the `source` link's platform.
- Shows only on releases ndisc has republished since it started publishing
  sources.

## 0.1.0-beta.12 — 2026-12-06

### The cover wall names the source (2026-12-06)

- A cover tile showed a bare dot for the medium and nothing about where the
  release came from. It now draws the overlay the rest of the suite uses: the
  medium glyph and the source dot on one background, so the mark means the
  same thing here as on a card. The backdrop is what keeps a hollow ring
  readable over pale artwork.
- `SourceDot` takes a size, so the cover wall can scale its dot down with the
  tile. Every existing caller keeps the size it had.

## 0.1.0-beta.11 — 2026-12-02

### A Discogs master shows as a source (2026-12-02)

- The source link was hidden whenever it was on discogs.com and the release had a Discogs ID, to avoid repeating the Discogs pill. ndisc 0.14.0 can now save a Discogs master as a release's source next to its ID, and that was hidden too. Now only a link to the release's own Discogs release is hidden.
- A master is named "Discogs master", so it isn't taken for the exact release, and a link to a different Discogs release is named "Discogs".
- The rule is in `src/lib/sourceLink.ts`, vendored byte-identical with glmps.upleb.uk and glmps.nfunc.xyz, with ten tests.

### Sublabels show their parent label (2026-11-27)

- `labels.v1` re-vendored from ndisc (2026-11-26 amendment: optional `parent`). The release screen reads the author's labels manifest and shows a "part of" row under a sublabel's label.

### New iOS icon (2026-11-27)

- A lavender mark on a #616194 ground, square and full-bleed, with no alpha channel. iOS applies its own corner mask.

## 0.1.0-beta.10 — 2026-11-08

### nos.lol and relay.primal.net are dropped from saved lists (2026-11-08)

- The May 2026 first run seeded three relays. Neither public relay holds this discography — checked 2026-10-02, when the owner key's releases were found to be unretained on both — so an upgraded install drops them once, leaving `relay.nfunc.xyz`.
- Onboarding was never involved: it is gated on `ndisc-mobile.onboarded`, so an installed app never consults `DEFAULT_RELAYS` again, and beta.9's single-relay default could not reach a device. `migrateRetiredRelays` had rewritten `relay.fizx.uk` in place, which is why nfunc already sat first.
- The drop is flagged (`ndisc-mobile.migrated.publicRelaysDropped`), not recognised by value: after that rewrite a saved list is byte-identical to one where someone added the two back deliberately, so only a flag tells the cases apart. Prune once, record it, and anything re-added afterwards survives. A list left empty by the prune falls back to the default.
- `prunePublicRelays` is a separate function from `migrateRetiredRelays` — a retired relay has a replacement, these have none — and the load decision moved into a pure `resolveStoredRelays`, so the flag behaviour is tested without a DOM. Eleven new cases.
- Relay copy no longer recommends two or three relays for coverage: adding one is still supported, but the suite publishes to `relay.nfunc.xyz` alone.

### release.v2 — 2026-11b genre round, re-vendored 2026-11-07

- Source: [xjmzx/ndisc](https://github.com/xjmzx/ndisc) `schema/release.v2.json`. SHA-256 `03f312cf…` → `1c3169bb…`. Additive, **not** a v3 bump: every existing slug is kept.
- Genre vocabulary 41 → **74 active slugs**, in three groups replacing acoustic / electronic / bridge / tertiary: **electronicDance**, **otherGenres** and **combining** (combining forms stack onto any genre: dub + techno, post + punk, classical + contemporary). Group names are palette + semantic only.
- `genre.ts` swaps the four group constants for `GENRE_ELECTRONIC_DANCE` / `GENRE_OTHER` / `GENRE_COMBINING`; `GENRE_ORDER` follows. The genre filter still lists only genres present in the data.
- `index.css` gains the 33 new `--c-g-*` triplets, same values as ndisc and glmps.

## 0.1.0-beta.9 — 2026-11-05

### relay.fizx.uk is gone — relay.nfunc.xyz is the only default (2026-11-05)

- The fizx box was decommissioned and `relay.fizx.uk` no longer resolves. `DEFAULT_RELAYS` is now `relay.nfunc.xyz` alone.
- Saved relay lists are migrated on launch: a stored `relay.fizx.uk` becomes `relay.nfunc.xyz` in the same place, no duplicates, written back to storage (`migrateRetiredRelays` in `useRelays`, with tests).
- Onboarding no longer claims the discography is published on relay.fizx.uk. README updated.

### release.v2 — 2026-11 genre round, re-vendored 2026-11-05

- Source: [xjmzx/ndisc](https://github.com/xjmzx/ndisc). `schema/release.v2.json` SHA-256 `91e16cf1…` → `03f312cf…`; `.sha256` re-pinned. Additive, **not** a v3 bump.
- Genre vocabulary 38 → **41 active slugs**: **`minimal`** (electronic), **`abstract`** + **`world`** (tertiary). Labels display verbatim.
- `genreInvariants.slotCap` 3 → **5**: `normaliseGenres` now keeps up to five ordered `genre` tags (first = highest priority). `GenreDotChip` already renders every slot, so rows, cards and the detail view show up to five dots.
- `index.css` gains theme-neutral `--c-g-{minimal,abstract,world}` hue vars.

## feed.v1 — feed-note channel (kind:31239), vendored 2026-06-23

- Source: [xjmzx/ndisc](https://github.com/xjmzx/ndisc) `schema/feed.v1.json`, frozen 2026-06-23. `schema/feed.v1.json` pinned by `schema/feed.v1.json.sha256` (`077fe7a6…`).
- Adds the **feed-note channel**: kind:31239 notes (`d=glmps:<id>`, optional `a` release reference, repeatable `image`/`r`/`t`, `alt` fallback, body in `content`), the NIP-51 contributor registry (kind:30000, `d=glmps:contributors`), the NIP-72 per-note sign-off (kind:4550), and the client-side trust gate + NIP-09 kind:5 deletes. All authority roots on the single owner key.
- Shared read template `src/lib/feed.ts` (`parseFeedNote`/`resolveFeed`/`releaseIdFromRef`) is byte-identical across ndisc / ndisc.view / glmps.
- Surfaced as the **Current** view — kind:31239 notes matched against the discography; a note's `a` hydrates artist/title/cover from the local kind:31237, with a "release not in view" affordance when unmatched. Owner-only in v1.
- Coordinated wave with glmps×2 — all consumers + ndisc cite the same SHA.

## release.v2 — 2026-06b genre round, re-vendored 2026-06-23

- Source: [xjmzx/ndisc @ 28cc116](https://github.com/xjmzx/ndisc). `schema/release.v2.json` SHA-256 `179fd563…` → `91e16cf1…`; `.sha256` re-pinned. Additive, **not** a v3 bump.
- Genre vocabulary 35 → **38 active slugs**. Two 1:1 renames done additively (new slug active, old retired to `deprecated`, kept valid for legacy reads): **`poetry` → `spoken`**, **`spiritual` → `conscious`**. New slugs: **`disco`** + **`spoken`** (acoustic), **`garage`** (electronic), **`conscious`** + **`turntablism`** (tertiary).
- `genre.ts` slug arrays updated (helpers unchanged); `index.css` gains `--c-g-{disco,spoken,garage,conscious,turntablism}` hue vars. `poetry`/`spiritual` colours retained for legacy rendering.

## release.v2 — `discs` tag amendment, re-vendored 2026-06-20

- Source: [xjmzx/ndisc @ 018eb34](https://github.com/xjmzx/ndisc/blob/018eb34/schema/release.v2.json).
- `schema/release.v2.json` SHA-256 `179fd563…` (was `99a9b269…`, the 2026-06 genre restructure); `schema/release.v2.json.sha256` re-pinned to match.
- Adds the `discs` tag — optional, integer-as-string: the release's **total disc count**. A release property like `tracks`, NOT a per-device count. ndisc derives it from the Discogs format breakdown (2x LP → 2; digital folder imports carry no disc count). Additive + backward-compatible (old consumers ignore it); **not** a v3 bump.
- Parser: `parseRelease` reads `discs` → `Release.discs?: number` (strict-but-recoverable — a non-positive/garbage value drops out). Surfaced only for genuine multi-disc releases (`> 1`): an "N discs" entry in the card/row meta line + a `discs` cell in the detail metadata strip. ndisc emits when `> 0`; single-disc is kept off the UI.

## release.v2 — vendored (genre restructure, 2026-06-20)

- `schema/release.v2.json` SHA-256 `99a9b269…` — the 35-slug genre restructure (acoustic / electronic / bridge / tertiary; four compound slash-pairs deprecated). Vendored verbatim from xjmzx/ndisc.
- Parser ports the glmps `normaliseGenres` invariants (distinct slugs, slot cap 3, dense ordering; unknown slugs dropped).

## release.v1 — vendored

- `schema/release.v1.json` retained in-tree as the historic fixture; some events on the relays predate v2. Covers kind:31237 releases and kind:5 (NIP-09) deletions.
