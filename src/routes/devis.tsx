import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, CloudCheck, Copy, ImagePlus, Link2, Loader2, Printer, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { CATEGORIES, ISSUES, MODEL_SUGGESTIONS, buildBrandDirectory, getBrandProfile, getPartFamily } from "@/lib/catalog";
import { repairRequestSchema, submitRepairRequest } from "@/lib/repair-requests.functions";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { DRAFT_KEY, isDraftEmpty, parseDraft, photoExtensionForMime, getPhotoValidationError, MAX_PHOTO_BYTES, saveDraft, type Draft, type SaveStatus } from "@/lib/quote-draft";
import { createResumeLink, revokeResumeLink } from "@/lib/quote-resume.functions";
import { useServerFn } from '@tanstack/react-start';
import { useI18n } from '@/lib/i18n';
import { siteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd } from "@/lib/seo-structured-data";
// Keep the optional guided questionnaire out of the initial quote-form chunk.
const GuidedDiagnostic = lazy(() =>
  import('@/components/site/GuidedDiagnostic').then((module) => ({ default: module.GuidedDiagnostic })),
);
import { z } from "zod";

export const Route = createFileRoute("/devis")({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => ({
    links: [{ rel: "canonical", href: siteUrl("/devis") }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: 'Demander un devis', path: '/devis' }])) }],
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: siteUrl("/repairnow-logo.webp") },
      { property: "og:image:alt", content: "Logo RepairNow : panthère blanche et clé orange" },
      { name: "twitter:image", content: siteUrl("/repairnow-logo.webp") },
      { title: "Demander un devis de réparation gratuit — RepairNow" },
      { name: "description", content: "Décrivez votre appareil et sa panne en 7 étapes et transmettez une demande de devis gratuite, sans engagement." },
      { property: "og:title", content: "Demande de devis gratuit — RepairNow" },
      { property: "og:description", content: "Formulaire de demande de réparation en 7 étapes." },
    ],
  }),
  component: QuotePage,
});

const STEPS = ["Catégorie", "Marque", "Modèle", "Panne", "Description", "Coordonnées", "Récapitulatif"];
const STEP_GUIDANCE = [
  "Choisissez la famille de votre appareil pour orienter votre demande vers les réparateurs concernés.",
  "Sélectionnez la marque indiquée sur l'appareil ou sur sa facture.",
  "Précisez le modèle exact si possible : il aide à identifier les pièces et les compatibilités.",
  "Choisissez le symptôme qui correspond le mieux. Vous pourrez apporter des précisions à l'étape suivante.",
  "Une description concrète et quelques photos nettes peuvent aider les réparateurs à comprendre la panne.",
  "Indiquez une adresse e-mail que vous consultez : elle permettra de vous recontacter au sujet de la demande.",
  "Relisez les informations avant l'envoi. Votre demande ne part qu'après votre confirmation.",
];
type Photo = { path: string; name: string; preview: string };
const MAX_PHOTOS = 5;
const BRAND_DIRECTORY = buildBrandDirectory(CATEGORIES);

type Errors = Partial<Record<"category" | "brand" | "model" | "issue" | "description" | "fullName" | "email" | "phone" | "city" | "postalCode", string | undefined>>;

function buildQuoteSummary(data: { category: string; brand: string; model: string; issue: string; description: string; contact: { fullName: string; email: string; phone: string; city: string; postalCode: string }; photoCount: number }) {
  return [
    "REPAIRNOW — RÉCAPITULATIF DE DEMANDE",
    `Appareil : ${data.category}`,
    `Marque : ${data.brand}`,
    `Modèle : ${data.model}`,
    `Panne : ${data.issue}`,
    `Description : ${data.description}`,
    `Photos jointes : ${data.photoCount}`,
    `Nom : ${data.contact.fullName}`,
    `E-mail : ${data.contact.email}`,
    `Téléphone : ${data.contact.phone || "Non renseigné"}`,
    `Ville : ${data.contact.city} (${data.contact.postalCode})`,
  ].join("\n");
}

function QuotePage() {
  const search = Route.useSearch();
  const requestedCategory = CATEGORIES.find((item) => item.slug === search.category)?.slug ?? "";
  const {t}=useI18n(); const createLink=useServerFn(createResumeLink); const revokeLink=useServerFn(revokeResumeLink);
  const [step, setStep] = useState(() => (requestedCategory ? 1 : 0));
  const [category, setCategory] = useState(requestedCategory);
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [issue, setIssue] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [contact, setContact] = useState({ fullName: "", email: "", phone: "", city: "", postalCode: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [restored, setRestored] = useState(false);
  const headingRef = useRef<HTMLParagraphElement>(null);
  const photoUrls = useRef(new Set<string>());
  useEffect(() => () => { photoUrls.current.forEach((url) => URL.revokeObjectURL(url)); }, []);
  const firstRender = useRef(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>({ state: "idle" });
  const [resumeLink, setResumeLink] = useState<{ url: string; expiresAt: string } | null>(null);
  const [creatingLink, setCreatingLink] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const submitLock = useRef(false);
  const [folder, setFolder] = useState<string>(() => crypto.randomUUID());

  // Restore a saved draft (photos already uploaded; we keep their paths).
  // Storage can be blocked by private browsing or strict browser settings.
  useEffect(() => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch { /* Continue with an empty form. */ }
    const d = parseDraft(raw);
    if (!d) {
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* Storage may be unavailable. */ }
      return;
    }
    setStep(d.step); setCategory(d.category); setBrand(d.brand); setModel(d.model);
    setIssue(d.issue); setDescription(d.description); setContact(d.contact); setFolder(d.folder);
    setPhotos(d.photos.map((x) => ({ ...x, preview: "" })));
    setRestored(true);
  }, []);

  const draft: Draft = { step, category, brand, model, issue, description, contact, folder, photos: photos.map(({ path, name }) => ({ path, name })) };

  // Autosave (debounced) with a visible status.
  useEffect(() => {
    if (doneId || isDraftEmpty(draft)) return;
    const t = setTimeout(() => {
      try { setSaveStatus(saveDraft(window.localStorage, draft)); }
      catch { setSaveStatus({ state: "error" }); }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, category, brand, model, issue, description, contact, folder, photos, doneId]);

  // Flush the latest draft when the tab is backgrounded or the page is left.
  // The debounced save above is better for normal typing; this synchronous
  // fallback closes the short window in which a quick navigation could lose
  // the last edits made during the 400 ms debounce.
  useEffect(() => {
    if (doneId || isDraftEmpty(draft)) return;
    const persistLatestDraft = () => {
      try { saveDraft(window.localStorage, draft); }
      catch { /* The browser may deny storage during page shutdown. */ }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") persistLatestDraft();
    };
    window.addEventListener("pagehide", persistLatestDraft);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", persistLatestDraft);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, category, brand, model, issue, description, contact, folder, photos, doneId]);

  async function makeResumeLink() {
    setCreatingLink(true);
    try {
      const r = await createLink({ data: draft });
      setResumeLink({ url: `${window.location.origin}/reprendre-devis/${r.token}`, expiresAt: r.expiresAt });
    } catch { toast.error("Le lien de reprise n'a pas pu être créé. Réessayez."); }
    finally { setCreatingLink(false); }
  }

  useEffect(() => { if (firstRender.current) { firstRender.current = false; return; } headingRef.current?.focus(); }, [step]);

  function resetDraft() {
    try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* The form can still be reset in memory. */ }
    photoUrls.current.forEach((url) => URL.revokeObjectURL(url));
    photoUrls.current.clear();
    setStep(0); setCategory(""); setBrand(""); setModel(""); setIssue(""); setDescription("");
    setPhotos([]); setContact({ fullName: "", email: "", phone: "", city: "", postalCode: "" });
    setConsent(false); setErrors({}); setRestored(false); setResumeLink(null); setSaveStatus({ state: "idle" }); setFolder(crypto.randomUUID());
  }

  const cat = CATEGORIES.find((c) => c.slug === category);
  const suggestions = useMemo(() => MODEL_SUGGESTIONS[brand] ?? [], [brand]);
  const brandProfile = getBrandProfile(brand, BRAND_DIRECTORY);
  const partFamily = getPartFamily(category);

  const payload = { category, brand, model, issue, description, photoPaths: photos.map((p) => p.path), ...contact, consent };

  async function copySummary() {
    const summary = buildQuoteSummary({ category: cat?.name ?? category, brand, model, issue, description, contact, photoCount: photos.length });
    try {
      await navigator.clipboard.writeText(summary);
      toast.success("Récapitulatif copié");
    } catch {
      toast.error("Copie impossible sur cet appareil. Vous pouvez utiliser l'impression.");
    }
  }

  function validateStep(): boolean {
    const e: Errors = {};
    if (step === 0 && !category) e.category = "Choisissez une catégorie";
    if (step === 1 && !brand) e.brand = "Choisissez une marque";
    if (step === 2 && model.trim().length < 1) e.model = "Indiquez le modèle";
    if (step === 3 && !issue) e.issue = "Choisissez une panne";
    if (step === 4 && description.trim().length < 10) e.description = "Décrivez le problème (10 caractères min.)";
    if (step === 5) {
      const r = repairRequestSchema.innerType().pick({ fullName: true, email: true, phone: true, city: true, postalCode: true }).safeParse(contact);
      if (!r.success) r.error.issues.forEach((i) => { const k = i.path[0] as keyof Errors; if (!e[k]) e[k] = i.message; });
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const next = () => { if (!validateStep()) { setTimeout(() => document.querySelector<HTMLElement>("[aria-invalid=true], [data-error-focus]")?.focus(), 0); return; } { setStep((s) => Math.min(s + 1, 6)); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  async function onFiles(files: FileList | null) {
    if (!files) return;
    const selected = Array.from(files);
    const remaining = Math.max(0, MAX_PHOTOS - photos.length);
    if (selected.length > remaining) toast.error(`Vous pouvez ajouter ${remaining} photo(s) supplémentaire(s) maximum.`);
    const list = selected.slice(0, remaining);
    if (!list.length) return;
    setUploading(true);
    let uploaded = 0;
    try {
      for (const file of list) {
        const ext = photoExtensionForMime(file.type);
        const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
        const validationError = getPhotoValidationError(file.type, file.size, signature);
        if (validationError === "format") { toast.error(`${file.name} : format non accepté. Utilisez JPG, PNG, WebP ou HEIC.`); continue; }
        if (validationError === "size") { toast.error(`${file.name} : fichier vide ou supérieur à ${MAX_PHOTO_BYTES / (1024 * 1024)} Mo`); continue; }
        if (validationError === "signature") { toast.error(`${file.name} : le contenu du fichier ne correspond pas à son format annoncé.`); continue; }
        // ext is non-null after the shared validation above.
        if (!ext) continue;
        const path = `requests/${folder}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("repair-photos").upload(path, file, { contentType: file.type });
        if (error) { toast.error(`Échec de l'envoi de ${file.name}`); continue; }
        const preview = URL.createObjectURL(file); photoUrls.current.add(preview);
        setPhotos((p) => [...p, { path, name: file.name, preview }]);
        uploaded += 1;
      }
      if (uploaded > 0) toast.success(`${uploaded} photo(s) ajoutée(s)`);
    } catch {
      toast.error("Une erreur inattendue a interrompu l'envoi des photos. Vous pouvez réessayer.");
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    if (submitLock.current) return;
    const r = repairRequestSchema.safeParse(payload);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "Formulaire incomplet"); return; }
    submitLock.current = true;
    setSubmitting(true);
    try {
      const res = await submitRepairRequest({ data: r.data });
      setDoneId(res.id);
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* Submission succeeded; local cleanup is best-effort. */ }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur lors de l'envoi");
    } finally { submitLock.current = false; setSubmitting(false); }
  }

  if (doneId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center animate-rise">
        <CheckCircle2 className="mx-auto h-16 w-16 text-accent" />
        <h1 className="mt-6 text-3xl font-bold">Demande envoyée</h1>
        <p className="mt-3 text-muted-foreground">Votre demande a bien été enregistrée. Référence : <span className="font-mono font-semibold text-foreground">{doneId.slice(0, 8).toUpperCase()}</span></p>
        <p className="mt-2 text-sm text-muted-foreground">Vous pourrez suivre son évolution depuis votre espace personnel en vous connectant avec l'adresse {contact.email}.</p>
        <Button asChild className="mt-8 bg-gradient-primary"><Link to="/">Retour à l'accueil</Link></Button>
      </div>
    );
  }

  return (
    <div className="quote-page mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-bold sm:text-4xl">Demander un devis gratuit</h1>
      <p ref={headingRef} tabIndex={-1} className="mt-2 text-muted-foreground outline-none" aria-live="polite">Étape {step + 1} sur 7 — {STEPS[step]}</p>
      {restored && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm">
          <span>Nous avons repris votre demande là où vous l'aviez laissée.</span>
          <button type="button" onClick={resetDraft} className="font-semibold text-primary underline-offset-4 hover:underline">Recommencer</button>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1"><SaveIndicator status={saveStatus} /><p className="max-w-xl text-[11px] leading-4 text-muted-foreground">Votre brouillon est conservé sur cet appareil. Évitez un appareil partagé et effacez le brouillon après votre demande.</p></div>
        <div className="flex flex-wrap gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={() => { if (window.confirm("Effacer le brouillon et recommencer ?")) resetDraft(); }} disabled={isDraftEmpty(draft) || uploading || submitting}>Effacer le brouillon</Button>
        <Button type="button" variant="outline" size="sm" onClick={makeResumeLink} disabled={creatingLink || isDraftEmpty(draft)}>
          {creatingLink ? <Loader2 className="animate-spin" /> : <Link2 />} Reprendre plus tard
        </Button>
        </div>
      </div>
      {resumeLink && (
        <div className="mt-3 rounded-xl border bg-card p-4 text-sm" role="status">
          <p className="font-semibold">Votre lien de reprise (usage unique, valable jusqu'au {new Date(resumeLink.expiresAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}) :</p>
          <div className="mt-2 flex gap-2">
            <Input readOnly value={resumeLink.url} aria-label="Lien de reprise" onFocus={(e) => e.target.select()} />
            <Button type="button" variant="outline" size="icon" aria-label="Copier le lien" onClick={() => navigator.clipboard.writeText(resumeLink.url).then(() => toast.success("Lien copié"), () => toast.error("Copie impossible, sélectionnez le lien"))}><Copy /></Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Conservez-le : il permet de retrouver votre demande sur n'importe quel appareil.</p>
          <Button variant="destructive" size="sm" className="mt-3" onClick={async()=>{try{const token=resumeLink.url.split('/').pop();if(!token)return;await revokeLink({data:{token}});setResumeLink(null);toast.success(t('security.revoked'));}catch{toast.error(t('security.error'));}}}>{t('security.revoke')}</Button>
        </div>
      )}
      <Progress value={((step + 1) / 7) * 100} aria-label={`Progression du formulaire : étape ${step + 1} sur 7`} className="mt-4 h-2" />
      <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm" role="note" aria-live="polite" data-testid="quote-step-guidance">
        <p className="font-semibold">{step === 6 ? "Dernière vérification" : `Conseil — ${STEPS[step]}`}</p>
        <p className="mt-1 text-muted-foreground">{STEP_GUIDANCE[step]}</p>
      </div>
      <ol className="mt-4 hidden gap-2 sm:flex">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("flex-1 text-center text-xs font-medium", i <= step ? "text-primary" : "text-muted-foreground")}>{s}</li>
        ))}
      </ol>

      <form noValidate onSubmit={(e) => { e.preventDefault(); if (step < 6) next(); else if (consent) submit(); }}>
      <div key={step} className="mt-8 rounded-2xl border bg-card p-5 shadow-sm sm:p-8 animate-rise">
        {step === 0 && (
          <Choice label="Quel type d'appareil ?" error={errors.category}
            options={CATEGORIES.map((c) => ({ value: c.slug, label: c.name }))} value={category}
            onChange={(v) => { setCategory(v); setErrors((e) => ({ ...e, category: undefined })); const c = CATEGORIES.find((x) => x.slug === v); setBrand(c?.brands.length === 1 ? (c.brands[0] ?? "") : ""); setModel(""); }} />
        )}
        {step === 1 && cat && (
          <Choice label="Quelle marque ?" error={errors.brand} options={cat.brands.map((b) => ({ value: b, label: b }))} value={brand} onChange={(v) => { setBrand(v); setErrors((e) => ({ ...e, brand: undefined })); setModel(""); }} />
        )}
        {step === 1 && brand && brandProfile && (
          <div className="mt-4 rounded-xl border bg-muted/30 p-4 text-sm" aria-live="polite">
            <p className="font-semibold">Repères marque : {brandProfile.name}</p>
            <p className="mt-1 text-muted-foreground">{brandProfile.information}</p>
            {brandProfile.country && <p className="mt-1 text-muted-foreground">Origine de la marque : {brandProfile.country}</p>}
            <p className="mt-2 text-muted-foreground">{brandProfile.modelCodeAdvice}</p>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <Label htmlFor="model" className="text-lg font-semibold">Quel modèle ?</Label>
            <Input id="model" aria-invalid={!!errors.model} aria-describedby={errors.model ? "model-error" : undefined} value={model} maxLength={120} onChange={(e) => { setModel(e.target.value); setErrors((current) => ({ ...current, model: undefined })); }} placeholder="Ex. : iPhone 13, PS5, Galaxy S23…" className="h-12 text-base" />
            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button type="button" key={s} onClick={() => setModel(s)} className={cn("rounded-full border px-3 py-1.5 text-sm transition-colors hover:border-primary", model === s && "border-primary bg-primary/10 text-primary")}>{s}</button>
                ))}
              </div>
            )}
            <FieldError id="model-error" msg={errors.model} />
            {partFamily && (
              <div className="rounded-xl border bg-muted/30 p-4 text-sm">
                <p className="font-semibold">Familles de pièces courantes — {brand} / {cat?.name}</p>
                <p className="mt-1 text-muted-foreground">{partFamily.parts.slice(0, 12).join(" · ")}{partFamily.parts.length > 12 ? ` · et ${partFamily.parts.length - 12} autres familles` : ""}</p>
                <p className="mt-2 text-xs text-muted-foreground">{partFamily.compatibilityRule}</p>
                <p className="mt-1 text-xs text-muted-foreground">{partFamily.safetyNote}</p>
              </div>
            )}
          </div>
        )}
        {step === 3 && (
          <Choice label="Quelle est la panne ?" error={errors.issue} options={ISSUES.map((i) => ({ value: i, label: i }))} value={issue} onChange={(v) => { setIssue(v); setErrors((current) => ({ ...current, issue: undefined })); }} />
        )}
        {step === 4 && (
          <div className="space-y-4">
            <Label htmlFor="desc" className="text-lg font-semibold">Décrivez le problème</Label>
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-4 text-sm leading-6" role="note">
              <p className="font-semibold text-foreground">Précaution importante</p>
              <p className="mt-1 text-muted-foreground">En cas de batterie gonflée, fumée, odeur de brûlé, liquide dans un appareil branché ou échauffement anormal, cessez de l’utiliser. Ne tentez pas de l’ouvrir et éloignez-vous si un danger est présent.</p>
            </div>
            <Suspense fallback={<div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-muted-foreground" role="status">Chargement du diagnostic guidé…</div>}>
              <GuidedDiagnostic onApply={(summary) => setDescription(current => current.trim() ? `${current.trim()}\n\n${summary}`.slice(0, 2000) : summary.slice(0, 2000))} />
            </Suspense>
            <div className="rounded-lg bg-muted/50 p-3 text-sm">
              <p className="font-medium">Pour aider au diagnostic, pensez à préciser :</p>
              <ul className="mt-2 grid gap-1 text-muted-foreground sm:grid-cols-2">
                <li>• Depuis quand le problème existe</li>
                <li>• Ce qui se passe exactement</li>
                <li>• Les circonstances d'apparition</li>
                <li>• Les messages ou codes d'erreur</li>
              </ul>
            </div>
            <Textarea id="desc" aria-invalid={!!errors.description} aria-describedby={errors.description ? "desc-error" : undefined} rows={6} maxLength={2000} value={description} onChange={(e) => { setDescription(e.target.value); setErrors((current) => ({ ...current, description: undefined })); }} placeholder="Depuis quand ? Dans quelles circonstances ? Avez-vous déjà tenté une réparation ?" className="text-base" />
            <p className="text-right text-xs text-muted-foreground">{description.length}/2000</p>
            <FieldError id="desc-error" msg={errors.description} />
            <div>
              <p className="mb-2 font-medium">Photos (facultatif, {MAX_PHOTOS} max, 5 Mo chacune)</p>
              <p className="sr-only" role="status" aria-live="polite">{uploading ? "Vérification et envoi des photos en cours." : `${photos.length} photo(s) ajoutée(s) sur ${MAX_PHOTOS}.`}</p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {photos.map((p) => (
                  <div key={p.path} className="relative aspect-square overflow-hidden rounded-xl border">
                    {p.preview ? <img src={p.preview} alt={p.name} loading="lazy" decoding="async" width={160} height={160} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center p-1 text-center text-[10px] text-muted-foreground">{p.name}</span>}
                    <button type="button" aria-label="Retirer la photo" onClick={() => { if (p.preview) { URL.revokeObjectURL(p.preview); photoUrls.current.delete(p.preview); } setPhotos((x) => x.filter((y) => y.path !== p.path)); }} className="absolute right-1 top-1 rounded-full bg-background/90 p-1"><X className="h-3 w-3" /></button>
                  </div>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed text-muted-foreground transition-colors hover:border-primary hover:text-primary">
                    {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple aria-label="Ajouter des photos de la panne" className="sr-only" disabled={uploading} onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
                  </label>
                )}
              </div>
            </div>
          </div>
        )}
        {step === 5 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <h2 className="text-lg font-semibold sm:col-span-2">Vos coordonnées</h2>
            <Field id="fullName" label="Nom complet" value={contact.fullName} error={errors.fullName} autoComplete="name" onChange={(v) => { setContact({ ...contact, fullName: v }); setErrors((e) => ({ ...e, fullName: undefined })); }} className="sm:col-span-2" />
            <Field id="email" label="E-mail" type="email" value={contact.email} error={errors.email} autoComplete="email" onChange={(v) => { setContact({ ...contact, email: v }); setErrors((e) => ({ ...e, email: undefined })); }} />
            <Field id="phone" label="Téléphone (facultatif)" type="tel" value={contact.phone} error={errors.phone} autoComplete="tel" onChange={(v) => { setContact({ ...contact, phone: v }); setErrors((e) => ({ ...e, phone: undefined })); }} />
            <Field id="city" label="Ville" value={contact.city} error={errors.city} autoComplete="address-level2" onChange={(v) => { setContact({ ...contact, city: v }); setErrors((e) => ({ ...e, city: undefined })); }} />
            <Field id="postalCode" label="Code postal" value={contact.postalCode} error={errors.postalCode} inputMode="numeric" autoComplete="postal-code" onChange={(v) => { setContact({ ...contact, postalCode: v.replace(/\D/g, "").slice(0, 5) }); setErrors((e) => ({ ...e, postalCode: undefined })); }} />
          </div>
        )}
        {step === 6 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold">Récapitulatif</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {([["Appareil", cat?.name], ["Marque", brand], ["Modèle", model], ["Panne", issue], ["Nom", contact.fullName], ["E-mail", contact.email], ["Téléphone", contact.phone || "—"], ["Ville", `${contact.city} (${contact.postalCode})`], ["Photos", String(photos.length)]] as const).map(([k, v]) => (
                <div key={k} className="rounded-xl bg-muted p-3"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>
              ))}
              <div className="rounded-xl bg-muted p-3 sm:col-span-2"><dt className="text-muted-foreground">Description</dt><dd className="whitespace-pre-wrap">{description}</dd></div>
            </dl>
            <div className="rounded-xl border p-4 text-sm" data-testid="quote-review-checklist">
              <p className="font-semibold">Votre demande est-elle prête ?</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" /> Appareil et modèle renseignés</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" /> Panne et description renseignées</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" /> Coordonnées de contact renseignées</li>
                <li className="flex items-center gap-2">{photos.length > 0 ? <CheckCircle2 className="size-4 text-success" /> : <ImagePlus className="size-4 text-muted-foreground" />} Photos facultatives : {photos.length} ajoutée(s)</li>
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">Les photos ne sont pas obligatoires. Vérifiez surtout l'exactitude de votre e-mail et de la description.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={copySummary}><Copy className="mr-2 size-4" /> Copier le récapitulatif</Button>
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()}><Printer className="mr-2 size-4" /> Imprimer</Button>
            </div>
            <label className="flex items-start gap-3 text-sm">
              <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5" />
              <span>J'accepte que mes informations soient transmises aux réparateurs concernés, conformément à la <Link to="/confidentialite" className="text-primary underline">politique de confidentialité</Link>. <span className="block mt-1 text-xs text-muted-foreground">Cette confirmation est nécessaire pour envoyer votre demande.</span></span>
            </label>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button type="button" variant="ghost" size="lg" onClick={back} disabled={step === 0 || submitting}><ArrowLeft /> Retour</Button>
        {step < 6 ? (
          <Button type="submit" size="lg" disabled={uploading} className="bg-gradient-primary px-8">Continuer <ArrowRight /></Button>
        ) : (
          <Button type="submit" size="lg" disabled={!consent || submitting} className="bg-gradient-primary px-8">
            {submitting ? <Loader2 className="animate-spin" /> : <Check />} Envoyer la demande
          </Button>
        )}
      </div>
      </form>
    </div>
  );
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status.state === "idle") return <p className="text-xs text-muted-foreground">Votre saisie sera sauvegardée automatiquement.</p>;
  if (status.state === "error") return (
    <p role="alert" data-testid="save-status" className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive"><AlertTriangle className="h-4 w-4" /> Sauvegarde locale indisponible. Gardez cette page ouverte et copiez le récapitulatif à la dernière étape.</p>
  );
  return (
    <p aria-live="polite" data-testid="save-status" className="inline-flex items-center gap-1.5 text-xs font-medium text-success"><CloudCheck className="h-4 w-4" /> Brouillon enregistré à {new Date(status.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</p>
  );
}

function Choice({ label, options, value, onChange, error }: { label: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void; error?: string | undefined }) {
  return (
    <fieldset aria-invalid={!!error} aria-describedby={error ? "choice-error" : undefined}>
      <legend className="mb-4 text-lg font-semibold">{label}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((o) => (
          <button type="button" key={o.value} onClick={() => onChange(o.value)} aria-pressed={value === o.value} data-error-focus={error && options[0]?.value === o.value ? "" : undefined}
            className={cn("flex min-h-14 items-center justify-between rounded-xl border px-4 py-3 text-left font-medium transition-all hover:border-primary hover:shadow-sm",
              value === o.value && "border-primary bg-primary/5 text-primary ring-2 ring-primary/20")}>
            {o.label}
            {value === o.value && <Check className="h-5 w-5" />}
          </button>
        ))}
      </div>
      <FieldError id="choice-error" msg={error} />
    </fieldset>
  );
}

function Field({ id, label, value, onChange, error, className, ...rest }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string | undefined; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} className="h-12 text-base" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} maxLength={255} {...rest} />
      <FieldError id={`${id}-error`} msg={error} />
    </div>
  );
}

function FieldError({ msg, id }: { msg?: string | undefined; id?: string }) {
  return msg ? <p id={id} role="alert" className="mt-2 text-sm font-medium text-destructive">{msg}</p> : null;
}
