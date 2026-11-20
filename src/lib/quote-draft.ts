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
  photos: z.array(z.object({ path: z.string().regex(/^requests\/[\w-]+\/[\w.-]+$/), name: z.string().max(200) })).max(5),
});
export type Draft = z.infer<typeof draftSchema>;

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
  return row.used_at === null && new Date(row.expires_at).getTime() > now.getTime();
}

export const MAX_RESUME_ATTEMPTS = 5;

export type LinkRow = { expires_at: string; used_at: string | null; failed_attempts: number; revoked_at?: string | null };
export type LinkState = "usable" | "expired" | "used" | "locked" | "revoked";

export function linkState(row: LinkRow, now = new Date()): LinkState {
  if (row.revoked_at) return "revoked";
  if (row.failed_attempts >= MAX_RESUME_ATTEMPTS) return "locked";
  if (row.used_at !== null) return "used";
  if (new Date(row.expires_at).getTime() <= now.getTime()) return "expired";
  return "usable";
}

export function emailsMatch(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase() && a.trim().length > 0;
}
