/** Normalize user-facing search text: ignore accents, case, punctuation and repeated whitespace. */
export function normalizeSearchText(value: string): string {
  return value
    .replace(/[œŒ]/g, (letter) => letter === "Œ" ? "OE" : "oe")
    .replace(/[æÆ]/g, (letter) => letter === "Æ" ? "AE" : "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Match every meaningful query word, even when the words appear in different fields. */
export function matchesSearchQuery(searchableText: string, query: string): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;
  const searchableWords = normalizeSearchText(searchableText);
  return normalizedQuery.split(" ").every((word) => searchableWords.includes(word));
}
