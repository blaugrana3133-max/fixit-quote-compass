import { describe, expect, it } from "vitest";
import { DRAFT_KEY, emailsMatch, isDraftEmpty, linkState, MAX_RESUME_ATTEMPTS, parseDraft, saveDraft, type Draft } from "@/lib/quote-draft";
import { repairRequestSchema } from "@/lib/repair-requests.functions";

const draft: Draft = {
  step: 3, category: "consoles", brand: "Sony PlayStation", model: "PS5", issue: "", description: "",
  contact: { fullName: "", email: "", phone: "", city: "", postalCode: "" },
  folder: "3f1c2a8e-6b1d-4c2e-9a1b-2d3e4f5a6b7c", photos: [],
};

describe("brouillon de devis", () => {
  it("reprend un brouillon sauvegardé à la même étape", () => {
    const store = new Map<string, string>();
    saveDraft({ setItem: (k, v) => void store.set(k, v) }, draft);
    expect(parseDraft(store.get(DRAFT_KEY) ?? null)?.step).toBe(3);
    expect(parseDraft(store.get(DRAFT_KEY) ?? null)?.model).toBe("PS5");
  });
  it("signale un échec de sauvegarde", () => {
    expect(saveDraft({ setItem: () => { throw new Error("quota"); } }, draft).state).toBe("error");
  });
  it("ignore un brouillon corrompu ou falsifié", () => {
    expect(parseDraft("{pas du json")).toBeNull();
    expect(parseDraft(JSON.stringify({ ...draft, step: 42 }))).toBeNull();
    expect(parseDraft(JSON.stringify({ ...draft, photos: [{ path: "../secret", name: "x" }] }))).toBeNull();
  });
  it("ne sauvegarde pas un formulaire vide", () => {
    expect(isDraftEmpty({ ...draft, category: "" })).toBe(true);
  });
});

describe("lien de reprise", () => {
  const now = new Date("2026-11-19T12:00:00Z");
  const base = { expires_at: "2026-11-20T12:00:00Z", used_at: null, failed_attempts: 0 };
  it("est utilisable une seule fois", () => {
    expect(linkState(base, now)).toBe("usable");
    expect(linkState({ ...base, used_at: "2026-11-19T11:00:00Z" }, now)).toBe("used");
  });
  it("expire après la date limite", () => {
    expect(linkState({ ...base, expires_at: "2026-11-19T11:59:59Z" }, now)).toBe("expired");
  });
  it("est bloqué après 5 tentatives incorrectes", () => {
    expect(MAX_RESUME_ATTEMPTS).toBe(5);
    expect(linkState({ ...base, failed_attempts: 4 }, now)).toBe("usable");
    expect(linkState({ ...base, failed_attempts: 5 }, now)).toBe("locked");
  });
  it("compare l'e-mail sans tenir compte de la casse", () => {
    expect(emailsMatch(" Jean@Mail.fr", "jean@mail.fr ")).toBe(true);
    expect(emailsMatch("", "")).toBe(false);
  });
});

describe("validation de la demande", () => {
  const valid = { category: "iphone", brand: "Apple", model: "iPhone 13", issue: "Écran cassé", description: "Écran fissuré après une chute", photoPaths: [], fullName: "Jean Dupont", email: "jean@mail.fr", phone: "", city: "Lyon", postalCode: "69001", consent: true };
  it("accepte une demande complète", () => { expect(repairRequestSchema.safeParse(valid).success).toBe(true); });
  it("refuse un code postal qui n'a pas 5 chiffres", () => { expect(repairRequestSchema.safeParse({ ...valid, postalCode: "690" }).success).toBe(false); });
  it("refuse sans consentement", () => { expect(repairRequestSchema.safeParse({ ...valid, consent: false }).success).toBe(false); });
  it("refuse une description trop courte", () => { expect(repairRequestSchema.safeParse({ ...valid, description: "cassé" }).success).toBe(false); });
  it("refuse une catégorie inconnue", () => { expect(repairRequestSchema.safeParse({ ...valid, category: "fusée" }).success).toBe(false); });
});
