/** Small, privacy-friendly browser storage helpers. They never throw when storage is blocked. */
export function readStringList(storage: Pick<Storage, "getItem"> | null | undefined, key: string): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function writeStringList(storage: Pick<Storage, "setItem"> | null | undefined, key: string, values: string[]): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify([...new Set(values)].filter((value) => typeof value === "string")));
    return true;
  } catch {
    return false;
  }
}
