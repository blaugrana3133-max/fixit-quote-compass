import { describe, expect, it } from "vitest";
import { DRAFT_KEY, emailsMatch, isDraftEmpty, isResumeLinkUsable, linkState, MAX_RESUME_ATTEMPTS, parseDraft, photoExtensionForMime, hasValidPhotoSignature, getPhotoValidationError, MAX_PHOTO_BYTES, saveDraft, type Draft } from "@/lib/quote-draft";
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
    expect(parseDraft(JSON.stringify({ ...draft, photos: [{ path: `requests/${draft.folder}/../secret.jpg`, name: "x.jpg" }] }))).toBeNull();
    expect(parseDraft(JSON.stringify({ ...draft, photos: [{ path: "requests/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.jpg", name: "x.jpg" }] }))).toBeNull();
  });
  it("ne conserve que les chemins de photos générés dans le dossier du brouillon", () => {
    const path = `requests/${draft.folder}/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.jpg`;
    expect(parseDraft(JSON.stringify({ ...draft, photos: [{ path, name: "photo.jpg" }] }))?.photos).toHaveLength(1);
  });
  it("ne sauvegarde pas un formulaire vide", () => {
    expect(isDraftEmpty({ ...draft, category: "" })).toBe(true);
  });
  it("refuse les liens de reprise avec une expiration absente ou invalide", () => {
    const now = new Date("2026-11-19T12:00:00Z");
    expect(isResumeLinkUsable({ expires_at: "2026-11-20T12:00:00Z", used_at: null }, now)).toBe(true);
    expect(isResumeLinkUsable({ expires_at: "", used_at: null }, now)).toBe(false);
    expect(isResumeLinkUsable({ expires_at: "pas-une-date", used_at: null }, now)).toBe(false);
    expect(isResumeLinkUsable({ expires_at: "2026-11-20T12:00:00Z", used_at: "2026-11-19T11:00:00Z" }, now)).toBe(false);
  });
});

describe("validation des photos", () => {
  it("déduit une extension sûre du type MIME", () => {
    expect(photoExtensionForMime("image/jpeg")).toBe("jpg");
    expect(photoExtensionForMime("image/png")).toBe("png");
    expect(photoExtensionForMime("image/webp")).toBe("webp");
    expect(photoExtensionForMime("image/heic")).toBe("heic");
    expect(photoExtensionForMime("application/octet-stream")).toBeNull();
    expect(photoExtensionForMime("")).toBeNull();
  });
  it("centralise le contrôle du type, de la taille et de la signature avant envoi", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0x00]);
    expect(getPhotoValidationError("image/jpeg", 1024, jpeg)).toBeNull();
    expect(getPhotoValidationError("application/pdf", 1024, jpeg)).toBe("format");
    expect(getPhotoValidationError("image/jpeg", 0, jpeg)).toBe("size");
    expect(getPhotoValidationError("image/jpeg", MAX_PHOTO_BYTES + 1, jpeg)).toBe("size");
    expect(getPhotoValidationError("image/jpeg", Number.NaN, jpeg)).toBe("size");
    expect(getPhotoValidationError("image/jpeg", 1024, new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe("signature");
  });
  it("vérifie la signature réelle des fichiers image", () => {
    expect(hasValidPhotoSignature("image/jpeg", new Uint8Array([0xff, 0xd8, 0xff, 0x00]))).toBe(true);
    expect(hasValidPhotoSignature("image/jpeg", new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(false);
    expect(hasValidPhotoSignature("image/png", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
    expect(hasValidPhotoSignature("image/webp", new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe(true);
    expect(hasValidPhotoSignature("image/heic", new Uint8Array([0, 0, 0, 0, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63]))).toBe(true);
    expect(hasValidPhotoSignature("image/heic", new Uint8Array([0, 0, 0, 0, 0x66, 0x74, 0x79, 0x70, 0x6a, 0x70, 0x32, 0x20]))).toBe(false);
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
  it("refuse un lien dont la date d'expiration est absente ou invalide", () => {
    expect(linkState({ ...base, expires_at: "" }, now)).toBe("expired");
    expect(linkState({ ...base, expires_at: "pas-une-date" }, now)).toBe("expired");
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
  it("refuse les chemins de photos qui ne respectent pas le format UUID attendu", () => {
    const validPath = "requests/3f1c2a8e-6b1d-4c2e-9a1b-2d3e4f5a6b7c/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.jpg";
    expect(repairRequestSchema.safeParse({ ...valid, photoPaths: [validPath] }).success).toBe(true);
    expect(repairRequestSchema.safeParse({ ...valid, photoPaths: ["requests/../../private/file.jpg"] }).success).toBe(false);
    expect(repairRequestSchema.safeParse({ ...valid, photoPaths: ["requests/folder/photo.svg"] }).success).toBe(false);
  });
  it("refuse les photos dupliquées ou provenant de dossiers différents", () => {
    const first = "requests/3f1c2a8e-6b1d-4c2e-9a1b-2d3e4f5a6b7c/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.jpg";
    const second = "requests/3f1c2a8e-6b1d-4c2e-9a1b-2d3e4f5a6b7c/cccccccc-cccc-4ccc-8ccc-cccccccccccc.png";
    const otherFolder = "requests/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/dddddddd-dddd-4ddd-8ddd-dddddddddddd.webp";
    expect(repairRequestSchema.safeParse({ ...valid, photoPaths: [first, first] }).success).toBe(false);
    expect(repairRequestSchema.safeParse({ ...valid, photoPaths: [first, second] }).success).toBe(true);
    expect(repairRequestSchema.safeParse({ ...valid, photoPaths: [first, otherFolder] }).success).toBe(false);
  });
});
