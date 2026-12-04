// Pure helpers for the quote draft (browser- and server-safe, unit-tested).
import { z } from "zod";

export const DRAFT_KEY = "rn-quote-draft-v1";
export const RESUME_TTL_HOURS = 72;

export const draftSchema = z.object({
  step: z.number().int().min(0).max(6),
  category: z.string().max(60),
  brand: z.string().max(80),
  model: z.string().max(120),
  issue: z.string().max(80),
  description: z.string().max(2000),
  contact: z.object({
    fullName: z.string().max(100), email: z.string().max(255), phone: z.string().max(20),
    city: z.string().max(100), postalCode: z.string().max(5),
  }),
  folder: z.string().uuid(),
  photos: z.array(z.object({
    path: z.string().regex(/^requests\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|heic)$/i),
    name: z.string().trim().min(1).max(200),
  })).max(5),
}).superRefine((draft, ctx) => {
  // Uploaded photo paths must belong to this draft's own UUID folder.
  const expectedPrefix = `requests/${draft.folder}/`;
  draft.photos.forEach((photo, index) => {
    if (!photo.path.startsWith(expectedPrefix)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['photos', index, 'path'], message: 'Photo path does not match the draft folder' });
    }
  });
});
export type Draft = z.infer<typeof draftSchema>;

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export type PhotoValidationError = "format" | "size" | "signature";

/** Validate the browser MIME type, byte limit and file signature before upload. */
export function getPhotoValidationError(
  mime: string,
  size: number,
  signature: Uint8Array,
): PhotoValidationError | null {
  if (!photoExtensionForMime(mime)) return "format";
  if (!Number.isFinite(size) || size <= 0 || size > MAX_PHOTO_BYTES) return "size";
  if (!hasValidPhotoSignature(mime, signature)) return "signature";
  return null;
}

/** Return a fixed, safe extension based on the verified browser MIME type. */
export function photoExtensionForMime(mime: string): 'jpg' | 'png' | 'webp' | 'heic' | null {
  switch (mime.toLowerCase()) {
    case 'image/jpeg': return 'jpg';
    case 'image/png': return 'png';
    case 'image/webp': return 'webp';
    case 'image/heic': return 'heic';
    default: return null;
  }
}

/** Check the file signature as well as its browser-reported MIME type before upload. */
export function hasValidPhotoSignature(mime: string, bytes: Uint8Array): boolean {
  const type = mime.toLowerCase();
  if (type === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === 'image/png') return bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => bytes[i] === v);
  if (type === 'image/webp') return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  if (type === 'image/heic') {
    if (bytes.length < 12 || String.fromCharCode(...bytes.slice(4, 8)) !== 'ftyp') return false;
    const brands = String.fromCharCode(...bytes.slice(8, 12));
    return ['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brands);
  }
  return false;
}

/** Returns a valid draft or null (corrupt / tampered data is discarded). */
export function parseDraft(raw: string | null): Draft | null {
  if (!raw) return null;
  try {
    const r = draftSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

export function isDraftEmpty(d: Pick<Draft, "category" | "description" | "contact">) {
  return !d.category && !d.description && !d.contact.email;
}

export type SaveStatus = { state: "idle" } | { state: "saved"; at: number } | { state: "error" };

/** Writes the draft to storage and reports success or failure (quota, private mode…). */
export function saveDraft(storage: Pick<Storage, "setItem">, d: Draft): SaveStatus {
  try {
    storage.setItem(DRAFT_KEY, JSON.stringify(d));
    return { state: "saved", at: Date.now() };
  } catch {
    return { state: "error" };
  }
}

export function isResumeLinkUsable(row: { expires_at: string; used_at: string | null }, now = new Date()) {
  const expiresAt = new Date(row.expires_at).getTime();
  // Fail closed when the expiration is missing or malformed.
  return row.used_at === null && Number.isFinite(expiresAt) && expiresAt > now.getTime();
}

export const MAX_RESUME_ATTEMPTS = 5;

export type LinkRow = { expires_at: string; used_at: string | null; failed_attempts: number; revoked_at?: string | null };
export type LinkState = "usable" | "expired" | "used" | "locked" | "revoked";

export function linkState(row: LinkRow, now = new Date()): LinkState {
  if (row.revoked_at) return "revoked";
  if (row.failed_attempts >= MAX_RESUME_ATTEMPTS) return "locked";
  if (row.used_at !== null) return "used";
  const expiresAt = new Date(row.expires_at).getTime();
  // Treat malformed/missing expiration timestamps as expired (fail closed).
  if (!Number.isFinite(expiresAt) || expiresAt <= now.getTime()) return "expired";
  return "usable";
}

export function emailsMatch(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase() && a.trim().length > 0;
}
