import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardCheck, FileCheck2, ShieldAlert } from 'lucide-react';
import { assessPartnerQuality, parsePartnerQualityStore, PARTNER_DOCUMENT_TYPES, PARTNER_QUALITY_STORAGE_KEY, updatePartnerDocument, updatePartnerQualityNote, type PartnerDocumentStatus, type PartnerDocumentType, type PartnerQualityStore } from '@/lib/partner-quality';

type Partner = { id: string; company: string; city: string | null; postal_code: string | null; phone: string | null; email: string | null; specialties: string[] | null; description: string | null; verified: boolean };
const labels: Record<PartnerDocumentType, string> = { identity: 'Identité du responsable', company_registration: 'Immatriculation de l’entreprise', insurance: 'Assurance responsabilité professionnelle', qualification: 'Qualification / compétence' };
const statusLabels: Record<PartnerDocumentStatus, string> = { missing: 'À demander', received: 'Reçu – à vérifier', verified: 'Vérifié manuellement', expired: 'Expiré / non valable' };

export function PartnerQualityCenter({ partners }: { partners: Partner[] }) {
  const [store, setStore] = useState<PartnerQualityStore>({});
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState('all');
  useEffect(() => {
    try { setStore(parsePartnerQualityStore(window.localStorage.getItem(PARTNER_QUALITY_STORAGE_KEY) ?? '{}')); } catch { setStore({}); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(PARTNER_QUALITY_STORAGE_KEY, JSON.stringify(store)); } catch { /* Local checklist remains usable for this session. */ }
  }, [store, ready]);
  const assessments = useMemo(() => partners.map(partner => ({ partner, assessment: assessPartnerQuality(partner, store[partner.id]) })), [partners, store]);
  const counts = { critical: assessments.filter(row => row.assessment.level === 'critical').length, attention: assessments.filter(row => row.assessment.level === 'attention').length, complete: assessments.filter(row => row.assessment.level === 'complete').length };
  const visible = assessments.filter(row => selected === 'all' || row.assessment.level === selected);
  const changeDocument = (partnerId: string, type: PartnerDocumentType, status: PartnerDocumentStatus, expiresAt: string | null) => setStore(current => updatePartnerDocument(current, partnerId, type, status, expiresAt));
  const title = 'Contrôle qualité des partenaires';
  return <section className="space-y-5 rounded-xl border p-4 md:p-6" aria-labelledby="partner-quality-title">
    <div className="flex items-center gap-3"><ShieldAlert className="h-6 w-6"/><div><h2 id="partner-quality-title" className="text-xl font-semibold">{title}</h2><p className="text-sm text-muted-foreground">Contrôle administratif et suivi manuel des justificatifs partenaires</p></div></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="rounded-lg border p-3"><p className="text-sm text-muted-foreground">À traiter en priorité</p><p className="text-2xl font-bold">{counts.critical}</p></div>
      <div className="rounded-lg border p-3"><p className="text-sm text-muted-foreground">Points à compléter</p><p className="text-2xl font-bold">{counts.attention}</p></div>
      <div className="rounded-lg border p-3"><p className="text-sm text-muted-foreground">Contrôles complets</p><p className="text-2xl font-bold">{counts.complete}</p></div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">Les justificatifs ne sont pas téléversés ici : indique leur état après contrôle réel.</p><label className="text-sm">Afficher <select className="ml-2 h-9 rounded-md border bg-background px-2" value={selected} onChange={event => setSelected(event.target.value)}><option value="all">Tous</option><option value="critical">Prioritaires</option><option value="attention">À compléter</option><option value="complete">Complets</option></select></label></div>
    <div className="space-y-4">{visible.map(({ partner, assessment }) => {
      const record = store[partner.id];
      const badge = assessment.level === 'critical' ? 'border-destructive text-destructive' : assessment.level === 'complete' ? 'border-emerald-600 text-emerald-700' : 'border-amber-600 text-amber-700';
      return <article key={partner.id} className="space-y-3 rounded-lg border p-4">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{partner.company}</h3><p className="text-sm text-muted-foreground">{partner.city || 'Ville non renseignée'} · {partner.postal_code || 'Code postal manquant'}</p><p className="text-xs text-muted-foreground">{partner.email || 'E-mail manquant'} · {partner.phone || 'Téléphone manquant'}</p></div><span className={`rounded-full border px-3 py-1 text-xs font-medium ${badge}`}>{assessment.level === 'critical' ? 'Prioritaire' : assessment.level === 'complete' ? 'Complet' : 'À compléter'}</span></div>
        {assessment.alerts.length > 0 && <ul className="space-y-1 text-sm">{assessment.alerts.map(alert => <li key={alert} className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600"/>{alert}</li>)}</ul>}
        <div className="grid gap-3 md:grid-cols-2">{PARTNER_DOCUMENT_TYPES.map(type => { const doc = record?.documents[type]; return <div key={type} className="space-y-2 rounded-md bg-muted/30 p-3"><label className="block text-sm font-medium" htmlFor={`${partner.id}-${type}`}>{labels[type]}</label><select id={`${partner.id}-${type}`} className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={doc?.status ?? 'missing'} onChange={event => changeDocument(partner.id, type, event.target.value as PartnerDocumentStatus, doc?.expiresAt ?? null)}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><label className="block text-xs text-muted-foreground">Date d’expiration (si applicable)<input aria-label={`Expiration ${labels[type]}`} type="date" className="mt-1 h-9 w-full rounded-md border bg-background px-2 text-sm" value={doc?.expiresAt ?? ''} onChange={event => changeDocument(partner.id, type, doc?.status ?? 'missing', event.target.value || null)}/></label></div>; })}</div>
        <label className="block text-sm font-medium">Note interne de contrôle<textarea className="mt-1 min-h-16 w-full rounded-md border bg-background p-2 text-sm" maxLength={1000} value={record?.note ?? ''} placeholder="Ex. justificatif demandé le…, contrôle à finaliser…" onChange={event => setStore(current => updatePartnerQualityNote(current, partner.id, event.target.value))}/></label>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">{assessment.level === 'complete' ? <CheckCircle2 className="h-4 w-4"/> : <ClipboardCheck className="h-4 w-4"/>}{assessment.verifiedDocuments}/4 justificatifs marqués vérifiés · {assessment.pendingDocuments} à traiter · {assessment.expiredDocuments} expiré(s)</p>
      </article>;
    })}{visible.length === 0 && <p className="rounded-lg border p-5 text-sm text-muted-foreground">Aucun partenaire dans cette catégorie.</p>}</div>
    <p className="flex items-start gap-2 text-xs text-muted-foreground"><FileCheck2 className="h-4 w-4 shrink-0"/>Suivi conservé dans le navigateur de cet administrateur uniquement. Il ne constitue pas une certification juridique, ne remplace pas l’examen des originaux et n’est pas synchronisé entre appareils.</p>
  </section>;
}
