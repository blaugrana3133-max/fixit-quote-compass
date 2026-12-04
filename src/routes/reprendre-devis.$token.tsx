import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Clock, Copy, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { redeemResumeLink, renewResumeLink } from "@/lib/quote-resume.functions";
import { DRAFT_KEY } from "@/lib/quote-draft";

export const Route = createFileRoute("/reprendre-devis/$token")({
  head: () => ({ meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },{ title: "Reprendre ma demande de devis — RepairNow" }, { name: "robots", content: "noindex, nofollow" }, { name: "description", content: "Reprise sécurisée d'une demande de devis." }, { property: "og:title", content: "Reprendre ma demande — RepairNow" }, { property: "og:description", content: "Reprise sécurisée d'une demande de devis." }] }),
  ssr: false,
  component: Resume,
});

const MESSAGES = {
  revoked: "Ce lien a été révoqué. Il ne peut plus être utilisé ni renouvelé.",
  expired: "Ce lien de reprise a expiré (validité 72 heures).",
  used: "Ce lien a déjà été utilisé. Chaque lien ne fonctionne qu'une seule fois.",
  locked: "Trop de tentatives incorrectes : ce lien est bloqué pour protéger votre demande.",
  invalid: "Ce lien n'est pas valide.",
  storage: "Votre navigateur a bloqué l’enregistrement du brouillon. Le lien a été utilisé, mais vous pouvez demander un nouveau lien sécurisé avec l’adresse e-mail de votre demande.",
} as const;

function Resume() {
  const { token } = Route.useParams();
  const navigate = useNavigate();
  const [reason, setReason] = useState<keyof typeof MESSAGES | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [newLink, setNewLink] = useState<string | null>(null);
  const once = useRef(false);

  useEffect(() => {
    if (once.current) return; once.current = true;
    redeemResumeLink({ data: { token } })
      .then((r) => {
        if (!r.ok) { setReason(r.reason); return; }
        try {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(r.draft));
          navigate({ to: "/devis", replace: true });
        } catch {
          // The token is already consumed server-side. Offer the normal verified renewal flow
          // rather than leaving the visitor on an endless spinner or losing the explanation.
          setReason("storage");
        }
      })
      .catch(() => setReason("invalid"));
  }, [token, navigate]);

  async function renew(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setFormError("Saisissez une adresse e-mail valide."); return; }
    setBusy(true);
    try {
      const r = await renewResumeLink({ data: { token, email } });
      if (r.ok) setNewLink(`${window.location.origin}/reprendre-devis/${r.token}`);
      else if (r.reason === "locked") setReason("locked");
      else if (r.reason === "mismatch") setFormError(`Cette adresse ne correspond pas à la demande. Tentatives restantes : ${r.attemptsLeft}.`);
      else setReason("invalid");
    } catch { setFormError("Une erreur est survenue. Réessayez."); }
    finally { setBusy(false); }
  }

  if (!reason) return <div className="mx-auto max-w-md px-4 py-24 text-center"><Loader2 className="mx-auto animate-spin text-primary" /><p className="mt-3">Récupération de votre demande…</p></div>;

  const canRenew = reason === "expired" || reason === "used" || reason === "storage";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        {reason === "locked" ? <Lock className="h-10 w-10 text-destructive" /> : <Clock className="h-10 w-10 text-primary" />}
        <h1 className="mt-4 text-2xl font-bold">Lien indisponible</h1>
        <p className="mt-2 text-muted-foreground" role="status">{MESSAGES[reason]}</p>

        {newLink ? (
          <div className="mt-6 space-y-3">
            <p className="font-semibold text-foreground">Votre nouveau lien (valable 72 h, usage unique) :</p>
            <div className="flex gap-2">
              <Input readOnly value={newLink} aria-label="Nouveau lien de reprise" onFocus={(e) => e.target.select()} />
              <Button type="button" variant="outline" size="icon" aria-label="Copier le lien" onClick={async () => { try { if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable"); await navigator.clipboard.writeText(newLink); toast.success("Lien copié"); } catch { toast.error("Copie indisponible. Sélectionnez le lien pour le copier manuellement."); } }}><Copy /></Button>
            </div>
            <Button asChild className="w-full bg-gradient-primary"><a href={newLink}>Reprendre maintenant</a></Button>
          </div>
        ) : canRenew ? (
          <form onSubmit={renew} noValidate className="mt-6 space-y-3">
            <p className="text-sm">Pour obtenir un nouveau lien, confirmez l'adresse e-mail saisie dans votre demande.</p>
            <Label htmlFor="renew-email">E-mail de la demande</Label>
            <Input id="renew-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" aria-invalid={!!formError} aria-describedby={formError ? "renew-error" : undefined} />
            {formError && <p id="renew-error" role="alert" className="text-sm font-medium text-destructive">{formError}</p>}
            <Button type="submit" disabled={busy} className="h-12 w-full bg-gradient-primary">{busy && <Loader2 className="animate-spin" />} Obtenir un nouveau lien</Button>
          </form>
        ) : null}

        <Button asChild variant="ghost" className="mt-4 w-full"><Link to="/devis">Commencer une nouvelle demande</Link></Button>
      </div>
    </div>
  );
}
