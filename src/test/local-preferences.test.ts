import { describe, expect, it } from "vitest";
import { readStringList, writeStringList } from "@/lib/local-preferences";

describe("préférences locales", () => {
  it("enregistre et relit une liste sans doublons", () => {
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) };
    expect(writeStringList(storage, "checklist", ["model", "photos", "model"])).toBe(true);
    expect(readStringList(storage, "checklist")).toEqual(["model", "photos"]);
  });
  it("tolère stockage absent, bloqué ou corrompu", () => {
    expect(readStringList(null, "x")).toEqual([]);
    expect(readStringList({ getItem: () => "{bad" }, "x")).toEqual([]);
    expect(writeStringList({ setItem: () => { throw new Error("blocked"); } }, "x", ["a"])).toBe(false);
  });
});
