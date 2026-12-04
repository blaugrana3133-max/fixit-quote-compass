import { describe, expect, it } from "vitest";
import { matchesSearchQuery, normalizeSearchText } from "@/lib/search";

describe("normalizeSearchText", () => {
  it("ignores accents and letter case", () => {
    expect(normalizeSearchText("  ÉLECTROMÉNAGER ")).toBe("electromenager");
  });

  it("trims and collapses whitespace", () => {
    expect(normalizeSearchText("  trottinette   électrique  ")).toBe("trottinette electrique");
  });

  it("normalizes punctuation", () => {
    expect(normalizeSearchText("PS5 / Xbox-Series")).toBe("ps5 xbox series");
  });

  it("normalizes French ligatures", () => {
    expect(normalizeSearchText("cœur et œuvre")).toBe("coeur et oeuvre");
  });
});

describe("matchesSearchQuery", () => {
  const catalogueEntry = "Smartphones iPhone Samsung écran cassé batterie charge android";

  it("matches all query words across the searchable text", () => {
    expect(matchesSearchQuery(catalogueEntry, "batterie iphone")).toBe(true);
  });

  it("ignores accents and case in a query", () => {
    expect(matchesSearchQuery("Trottinettes électriques", "TROTTINETTE ELECTRIQUE")).toBe(true);
  });

  it("returns true for an empty query", () => {
    expect(matchesSearchQuery(catalogueEntry, "   ")).toBe(true);
  });

  it("returns false when one query word is missing", () => {
    expect(matchesSearchQuery(catalogueEntry, "batterie télévision")).toBe(false);
  });
});
