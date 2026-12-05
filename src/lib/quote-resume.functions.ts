import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { draftSchema, linkState, RESUME_TTL_HOURS, type Draft } from "./quote-draft";

const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/);

async function sha256(input: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

// Event log: never stores tokens, names, emails or draft content.
async function logEvent(event: string, linkId: string | null, detail?: string) {
  const db = await admin();
  const { error } = await db.from("quote_events").insert({ event, link_id: linkId, detail: detail ?? null });
  if (error) console.error("quote_event log failed", event, error.message);
}

async function issueLink(draft: Draft) {
  const db = await admin();
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32))).map((b) => b.toString(16).padStart(2, "0")).join("");
  const expiresAt = new Date(Date.now() + RESUME_TTL_HOURS * 3600_000).toISOString();
  // Only the SHA-256 hash of the token is stored; the raw token is shown once to the client.
  const { data, error } = await db.from("quote_resume_links").insert({ token_hash: await sha256(token), draft, expires_at: expiresAt }).select("id").single();
  if (error || !data) { console.error("resume link insert failed", error?.message); throw new Error("Impossible de créer le lien de reprise."); }
  return { token, expiresAt, id: data.id };
}

async function findLink(token: string) {
  const db = await admin();
  const { data, error } = await db.from("quote_resume_links").select("id, draft, expires_at, used_at, failed_attempts, revoked_at").eq("token_hash", await sha256(token)).maybeSingle();
  if (error) {
    console.error("resume link lookup failed", error.message);
    throw new Error("Lien de reprise indisponible. Réessayez.");
  }
  return data;
}

export const createResumeLink = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => draftSchema.parse(d))
  .handler(async ({ data }) => {
    const { resumeGuard } = await import('./security.server');
    await resumeGuard();
    const link = await issueLink(data);
    await logEvent("draft_saved", link.id, `step:${data.step}`);
    return { token: link.token, expiresAt: link.expiresAt };
  });

export type RedeemResult =
  | { ok: true; draft: Draft }
  | { ok: false; reason: "expired" | "used" | "locked" | "invalid" | "revoked" };

export const redeemResumeLink = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token: tokenSchema }).parse(d))
  .handler(async ({ data }): Promise<RedeemResult> => {
    const { resumeGuard } = await import('./security.server');
    await resumeGuard();
    const db = await admin();
    const row = await findLink(data.token);
    if (!row) { await logEvent("resume_invalid", null); return { ok: false, reason: "invalid" }; }
    const state = linkState(row);
    if (state !== "usable") { await logEvent(`resume_${state}`, row.id); return { ok: false, reason: state }; }
    // Atomic one-time consumption.
    const { data: claimed, error: claimError } = await db.from("quote_resume_links").update({ used_at: new Date().toISOString() }).eq("id", row.id).is("used_at", null).is("revoked_at", null).gt("expires_at", new Date().toISOString()).lt("failed_attempts",5).select("id");
    if (claimError) {
      console.error("resume link claim failed", claimError.message);
      throw new Error("Lien de reprise indisponible. Réessayez.");
    }
    if (!claimed?.length) { await logEvent("resume_used", row.id); return { ok: false, reason: "used" }; }
    const parsed = draftSchema.safeParse(row.draft);
    if (!parsed.success) { await logEvent("resume_corrupt", row.id); return { ok: false, reason: "invalid" }; }
    await logEvent("resume_success", row.id);
    return { ok: true, draft: parsed.data };
  });

export type RenewResult =
  | { ok: true; token: string; expiresAt: string }
  | { ok: false; reason: "mismatch" | "locked" | "invalid"; attemptsLeft?: number | undefined };

export const renewResumeLink = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token: tokenSchema, email: z.string().trim().email().max(255) }).parse(d))
  .handler(async ({ data }): Promise<RenewResult> => {
    const { resumeGuard } = await import('./security.server');
    await resumeGuard();
    const db = await admin();
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b=>b.toString(16).padStart(2,'0')).join('');
    const r=await db.rpc('quote_renew_atomic',{p_hash:await sha256(data.token),p_new_hash:await sha256(token),p_email:data.email});
    if(r.error) throw new Error('Renouvellement indisponible.');
    const result=z.discriminatedUnion('ok',[z.object({ok:z.literal(true),expiresAt:z.string()}),z.object({ok:z.literal(false),reason:z.enum(['mismatch','locked','invalid']),attemptsLeft:z.number().optional()})]).parse(r.data);
    return result.ok ? {...result,token} : result;
  });

export const revokeResumeLink = createServerFn({ method: 'POST' })
  .inputValidator((d: unknown) => z.object({ token: tokenSchema }).parse(d))
  .handler(async ({ data }) => {
    const { resumeGuard } = await import('./security.server');
    await resumeGuard();
    const db = await admin();
    const {error}=await db.rpc('quote_revoke_atomic',{p_hash:await sha256(data.token)});
    if(error)throw new Error('Révocation impossible.');
    return { ok: true };
  });
