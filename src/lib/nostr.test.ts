import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Event as NostrEvent } from "nostr-tools";
import { parseAcquired, parseLabelLibrary, parseRelease } from "./nostr";

// Parse-conformance test — pins parseRelease to the frozen release.v1
// contract (schema/release.v1.json, canonical in xjmzx/ndisc). A failure
// means this viewer's parsing drifted from the wire. Sibling of ndisc's
// Rust `mod schema_v1` test and glmps's parse-conformance test.
function fixture(name: string): NostrEvent {
  const url = new URL(`../../schema/fixtures/${name}`, import.meta.url);
  return JSON.parse(readFileSync(url, "utf8")) as NostrEvent;
}

describe("parseRelease — release.v1 conformance", () => {
  it("parses a fully-populated release", () => {
    const r = parseRelease(fixture("release-31237.full.json"));
    expect(r).not.toBeNull();
    expect(r!.d).toBe("disco-vault:42");
    expect(r!.artist).toBe("Aphex Twin");
    expect(r!.title).toBe("Selected Ambient Works 85-92");
    expect(r!.medium).toBe("digital");
    expect(r!.year).toBe("1992");
    // `i` external-id tags (NIP-73) — 0-2 occurrences.
    expect(r!.externalIds).toContain("discogs:release:12345");
  });

  it("accepts a titleless release — gates on `d` alone, falls back for display", () => {
    // The conformance point: release.v1 guarantees only `d`; title/artist
    // are omitted when empty. parseRelease must NOT reject this event.
    const r = parseRelease(fixture("release-31237.titleless.json"));
    expect(r).not.toBeNull();
    expect(r!.d).toBe("disco-vault:7");
    expect(r!.title).toBe("Untitled");
    expect(r!.artist).toBe("Unknown Artist");
  });

  it("rejects an event with no `d` tag", () => {
    const noD = {
      id: "00",
      pubkey: "00",
      created_at: 0,
      kind: 31237,
      content: "",
      sig: "00",
      tags: [
        ["title", "T"],
        ["artist", "A"],
      ],
    } as unknown as NostrEvent;
    expect(parseRelease(noD)).toBeNull();
  });
});

describe("parseLabelLibrary — labels.v1 conformance", () => {
  it("parses a valid labels.v1 manifest", () => {
    const ev = fixture("labels-31238.full.json");
    const lib = parseLabelLibrary(ev);
    expect(lib).not.toBeNull();
    expect(lib!.schemaVersion).toBe("labels.v1");
    expect(Object.keys(lib!.labels).sort()).toEqual([
      "Móatún 7",
      "Planet Mu",
      "Skam Records",
    ]);
    expect(lib!.labels["Planet Mu"].image).toBe(
      "https://i.nostr.build/bV9Z0xnHFrTVHBaB.png",
    );
  });

  it("rejects a manifest with the wrong schemaVersion", () => {
    const ev = {
      content: JSON.stringify({
        schemaVersion: "labels.v2",
        labels: { "x": { image: "https://example/x.jpg" } },
      }),
    } as unknown as NostrEvent;
    expect(parseLabelLibrary(ev)).toBeNull();
  });

  it("rejects a manifest with no labels object", () => {
    const ev = {
      content: JSON.stringify({ schemaVersion: "labels.v1" }),
    } as unknown as NostrEvent;
    expect(parseLabelLibrary(ev)).toBeNull();
  });

  it("drops entries with a non-string image — forward-compat for extra fields", () => {
    const ev = {
      content: JSON.stringify({
        schemaVersion: "labels.v1",
        labels: {
          good: { image: "https://example/good.jpg", country: "GB" },
          bad: { image: 42 },
          empty: {},
        },
      }),
    } as unknown as NostrEvent;
    const lib = parseLabelLibrary(ev);
    expect(lib).not.toBeNull();
    expect(Object.keys(lib!.labels)).toEqual(["good"]);
    expect(lib!.labels.good.image).toBe("https://example/good.jpg");
  });

  it("keeps parent (sublabels), with or without an image", () => {
    const ev = {
      content: JSON.stringify({
        schemaVersion: "labels.v1",
        labels: {
          Clone: { image: "https://example/clone.jpg" },
          "Clone Aqualung Series": { image: "https://example/aq.jpg", parent: "Clone" },
          "Clone Basement Series": { parent: "Clone" },
          Self: { image: "https://example/self.jpg", parent: "Self" },
        },
      }),
    } as unknown as NostrEvent;
    const lib = parseLabelLibrary(ev)!;
    expect(lib.labels["Clone Aqualung Series"]).toEqual({
      image: "https://example/aq.jpg",
      parent: "Clone",
    });
    expect(lib.labels["Clone Basement Series"]).toEqual({ parent: "Clone" });
    expect(lib.labels.Clone.parent).toBeUndefined();
    expect(lib.labels.Self.parent).toBeUndefined();
  });
});

describe("parseAcquired — release.v2 `acquired` (2026-12)", () => {
  const ev = (tags: string[][]) =>
    ({ kind: 31237, content: "", tags: [["d", "disco-vault:1"], ...tags] }) as unknown as NostrEvent;

  it("keeps every source in order, with colour, grey and partial", () => {
    expect(
      parseAcquired(
        ev([
          ["acquired", "Bandcamp", "#1DA0C3"],
          ["acquired", "Apple Music", "#fa2d48", "partial"],
          ["acquired", "Record Store", ""],
        ]),
      ),
    ).toEqual([
      { name: "Bandcamp", color: "#1da0c3", partial: false },
      { name: "Apple Music", color: "#fa2d48", partial: true },
      { name: "Record Store", color: null, partial: false },
    ]);
  });

  it("drops nameless tags, greys a bad colour, stops at five", () => {
    const got = parseAcquired(
      ev([
        ["acquired", ""],
        ["acquired", "A", "red"],
        ...["B", "C", "D", "E", "F"].map((n) => ["acquired", n, "#000000"]),
      ]),
    );
    expect(got.map((a) => a.name)).toEqual(["A", "B", "C", "D", "E"]);
    expect(got[0].color).toBeNull();
  });

  it("is empty with no acquired tags, and parseRelease carries it", () => {
    expect(parseAcquired(ev([]))).toEqual([]);
    expect(parseRelease(ev([["acquired", "Bandcamp", "#1da0c3"]]))?.acquired).toHaveLength(1);
  });
});
