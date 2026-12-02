import { describe, expect, it } from "vitest";
import { discogsReleaseIdOf, sourceRepeatsId, sourceSiteName } from "./sourceLink";

describe("sourceRepeatsId", () => {
  const ids = ["discogs:release:5"];

  it("hides only the release's own Discogs link", () => {
    expect(sourceRepeatsId("https://www.discogs.com/release/5", ids)).toBe(true);
    expect(sourceRepeatsId("http://discogs.com/fr/release/5-Some-Name?x=1", ids)).toBe(true);
    expect(sourceRepeatsId("https://www.discogs.com/release/5", ["discogs:release:05"])).toBe(true);
  });

  it("shows any other source", () => {
    expect(sourceRepeatsId("https://www.discogs.com/master/5", ids)).toBe(false);
    expect(sourceRepeatsId("https://www.discogs.com/release/55", ids)).toBe(false);
    expect(sourceRepeatsId("https://newreleases.discogs.com/release/5", ids)).toBe(false);
    expect(sourceRepeatsId("https://x.bandcamp.com/album/y", ids)).toBe(false);
    expect(sourceRepeatsId("https://www.discogs.com/release/5", [])).toBe(false);
    expect(sourceRepeatsId("https://www.discogs.com/release/5", ["musicbrainz:release:5"])).toBe(false);
    expect(sourceRepeatsId(undefined, ids)).toBe(false);
  });
});

describe("discogsReleaseIdOf", () => {
  it("reads database release pages only", () => {
    expect(discogsReleaseIdOf("https://www.discogs.com/release/42-x")).toBe("42");
    expect(discogsReleaseIdOf("https://www.discogs.com/master/42")).toBeNull();
    expect(discogsReleaseIdOf("https://notdiscogs.com/release/42")).toBeNull();
  });
});

describe("sourceSiteName", () => {
  it("says what kind of Discogs or MusicBrainz page it is", () => {
    expect(sourceSiteName("https://www.discogs.com/master/3644829")).toBe("Discogs master");
    expect(sourceSiteName("https://www.discogs.com/release/7")).toBe("Discogs");
    expect(sourceSiteName("https://musicbrainz.org/release-group/x")).toBe("MusicBrainz release group");
    expect(sourceSiteName("https://www.example.com/record")).toBe("example.com");
    expect(sourceSiteName("not a url")).toBeNull();
  });
});
