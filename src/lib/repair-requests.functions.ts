import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CATEGORIES, ISSUES } from "./catalog";
import { getPhotoValidationError, MAX_PHOTO_BYTES, photoExtensionForMime } from "./quote-draft";
import { areRepairRequestPhotoPathsEqual } from "./repair-request-rules";

export const repairRequestSchema = z.object({
  category: z.string().refine((v) => CATEGORIES.some((c) => c.slug === v), "Catégorie invalide"),
  brand: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1, "Indiquez le modèle").max(120),
  issue: z.enum(ISSUES),
  description: z.string().trim().min(10, "Décrivez le problème (10 caractères min.)").max(2000),
  photoPaths: z.array(z.string().regex(/^requests\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|heic)$/i)).max(5),
  fullName: z.string().trim().min(2, "Nom requis").max(100),
  email: z.string().trim().email("E-mail invalide").max(255),
  phone: z.string().trim().max(20).regex(/^[+\d\s().-]*$/, "Téléphone invalide").optional().or(z.literal("")),
  city: z.string().trim().min(2, "Ville requise").max(100),
  postalCode: z.string().trim().regex(/^\d{5}$/, "Code postal à 5 chiffres"),
  consent: z.literal(true),
}).superRefine((request, ctx) => {
  const paths = request.photoPaths;
  if (new Set(paths).size !== paths.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["photoPaths"], message: "Une même photo ne peut pas être envoyée plusieurs fois" });
  }
  const folders = new Set(paths.map((path) => path.split("/")[1]));
  if (folders.size > 1) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["photoPaths"], message: "Les photos doivent appartenir à la même demande" });
  }
});
export type RepairRequestInput = z.infer<typeof repairRequestSchema>;

export const submitRepairRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => repairRequestSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // A client can lose the response after the database committed the request.
    // Recognize an exact retry for ten minutes so refreshing/retrying does not
    // create a second repair request. This is deliberately best-effort: no
    // database constraint or schema change is introduced.
    const duplicateSince = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    let duplicateQuery = supabaseAdmin
      .from("repair_requests")
      .select("id,photo_paths")
      .eq("category", data.category)
      .eq("brand", data.brand)
      .eq("model", data.model)
      .eq("issue", data.issue)
      .eq("description", data.description)
      .eq("full_name", data.fullName)
      .eq("email", data.email.toLowerCase())
      .eq("city", data.city)
      .eq("postal_code", data.postalCode)
      .gte("created_at", duplicateSince)
      .order("created_at", { ascending: false })
      .limit(5);
    const { data: recentRequests, error: duplicateLookupError } = data.phone
      ? await duplicateQuery.eq("phone", data.phone)
      : await duplicateQuery.is("phone", null);
    if (duplicateLookupError) {
      console.warn("repair_request duplicate lookup unavailable", duplicateLookupError.message);
    } else {
      const duplicate = recentRequests?.find((candidate) =>
        areRepairRequestPhotoPathsEqual(candidate.photo_paths, data.photoPaths),
      );
      if (duplicate) {
        console.info("repair_request retry recognized", duplicate.id);
        return { id: duplicate.id };
      }
    }

    // Re-check every uploaded object on the server. Browser-side validation is
    // only a convenience and can be bypassed by calling this endpoint directly.
    for (const path of data.photoPaths) {
      const extension = path.split(".").pop()?.toLowerCase();
      const mime = extension === "jpg" || extension === "jpeg" ? "image/jpeg"
        : extension === "png" ? "image/png"
        : extension === "webp" ? "image/webp"
        : extension === "heic" ? "image/heic" : "";
      if (!mime || !photoExtensionForMime(mime)) {
        throw new Error("Une photo jointe n'a pas un format accepté.");
      }
      const [, folder, filename] = path.split("/");
      const bucket = supabaseAdmin.storage.from("repair-photos");
      const { data: objects, error: listError } = await bucket.list(folder, { limit: 100, search: filename });
      const storedObject = objects?.find((object) => object.name === filename);
      const storedSize = Number(storedObject?.metadata?.size);
      if (listError || !storedObject || !Number.isFinite(storedSize) || storedSize <= 0 || storedSize > MAX_PHOTO_BYTES) {
        console.warn("repair_request photo metadata invalid", listError?.message ?? "missing or oversized object");
        throw new Error("Une photo jointe est indisponible ou dépasse la limite de 5 Mo.");
      }
      const { data: file, error: photoError } = await bucket.download(path);
      if (photoError || !file) {
        console.warn("repair_request photo download failed", photoError?.message ?? "missing object");
        throw new Error("Une photo jointe est indisponible. Retirez-la puis réessayez.");
      }
      const invalidPhoto = getPhotoValidationError(mime, file.size, new Uint8Array(await file.arrayBuffer()));
      if (invalidPhoto) {
        throw new Error("Une photo jointe est invalide ou dépasse la limite de 5 Mo.");
      }
    }

    const { data: row, error } = await supabaseAdmin
      .from("repair_requests")
      .insert({
        category: data.category, brand: data.brand, model: data.model, issue: data.issue,
        description: data.description, photo_paths: data.photoPaths, full_name: data.fullName,
        email: data.email.toLowerCase(), phone: data.phone || null, city: data.city, postal_code: data.postalCode,
      })
      .select("id")
      .single();
    if (error) {
      console.error("repair_request insert failed", error);
      throw new Error("Impossible d'enregistrer la demande. Réessayez.");
    }
    console.info("repair_request created", row.id);
    return { id: row.id };
  });
