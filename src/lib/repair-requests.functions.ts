import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CATEGORIES, ISSUES } from "./catalog";

export const repairRequestSchema = z.object({
  category: z.string().refine((v) => CATEGORIES.some((c) => c.slug === v), "Catégorie invalide"),
  brand: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1, "Indiquez le modèle").max(120),
  issue: z.enum(ISSUES),
  description: z.string().trim().min(10, "Décrivez le problème (10 caractères min.)").max(2000),
  photoPaths: z.array(z.string().regex(/^requests\/[\w-]+\/[\w.-]+$/)).max(5),
  fullName: z.string().trim().min(2, "Nom requis").max(100),
  email: z.string().trim().email("E-mail invalide").max(255),
  phone: z.string().trim().max(20).regex(/^[+\d\s().-]*$/, "Téléphone invalide").optional().or(z.literal("")),
  city: z.string().trim().min(2, "Ville requise").max(100),
  postalCode: z.string().trim().regex(/^\d{5}$/, "Code postal à 5 chiffres"),
  consent: z.literal(true),
});
export type RepairRequestInput = z.infer<typeof repairRequestSchema>;

export const submitRepairRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => repairRequestSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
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
