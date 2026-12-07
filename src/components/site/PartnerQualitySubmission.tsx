import { useCallback, useEffect, useMemo, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ClipboardCheck, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getInterventionMessages, sendInterventionMessage } from '@/lib/remote-portal.functions';
import { parseQualityAdminDecision } from '@/lib/quality-message-sync';
import { QUALITY_REVIEW_CHECKS, assessQualityReview, type QualityReview } from '@/lib/quality-review-management';

export function PartnerQualitySubmission({ interventionId, requestId, partnerId, partnerName, device }: {
  interventionId: string; requestId: string; partnerId: string; partnerName: string; device: string;
}) {
  const send = useServerFn(sendInterventionMessage);
  const loadMessages = useServerFn(getInterventionMessages);
  const [adminDecision, setAdminDecision] = useState<ReturnType<typeof parseQualityAdminDecision>>(null);
  const [syncError, setSyncError] = useState('');
  const refreshDecision = useCallback(async () => {
    try {
      const messages = await loadMessages({ data: { interventionId } });
      const latest = [...messages].reverse().map(message => parseQualityAdminDecision(message.body)).find(Boolean) ?? null;
      setAdminDecision(latest); setSyncError('');
    } catch (reason) { setSyncError(reason instanceof Error ? reason.message : 'État qualité non actualisé.'); }
  }, [interventionId, loadMessages]);
  useEffect(() => {
    void refreshDecision();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void refreshDecision(); }, 20000);
    return () => window.clearInterval(timer);
  }, [refreshDecision]);
  const [beforeEvidence, setBeforeEvidence] = useState('');
  const [afterEvidence, setAfterEvidence] = useState('');
  const [notes, setNotes] = useState('');
  const [checks, setChecks] = useState<Record<string, 'pending' | 'pass' | 'fail' | 'na'>>(
    Object.fromEntries(QUALITY_REVIEW_CHECKS.map(check => [check.id, 'pending'])) as Record<string, 'pending' | 'pass' | 'fail' | 'na'>,
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const review = useMemo<QualityReview>(() => {
    const now = new Date().toISOString();
    return {
      id: `qc-${interventionId}`,
      interventionId, requestId, partnerId, partnerName, device,
      status: 'under_review', beforeEvidence, afterEvidence, checks, notes,
      createdAt: now, updatedAt: now,
      events: [{ id: `qc-${interventionId}-submitted`, at: now, text: 'Dossier transmis par le partenaire depuis le portail V157.' }],
    };
  }, [interventionId, requestId, partnerId, partnerName, device, beforeEvidence, afterEvidence, checks, notes]);
  const assessment = assessQualityReview(review);
  const payload = JSON.stringify({ version: 1, reviews: [review] });
  const message = `REPAIRNOW_QC_V157\n${payload}`;
  async function submit() {
    if (busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await send({ data: { interventionId, body: message } });
      setNotice('Dossier transmis dans la conversation de cette intervention. Le centre qualité administratif le détecte automatiquement.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Transmission impossible. Vérifiez que l’intervention est toujours active.');
    } finally { setBusy(false); }
  }
  return <section className="space-y-4 rounded-xl border bg-card p-4" aria-labelledby={`partner-quality-${interventionId}`}>
    <div className="flex items-center gap-2"><ClipboardCheck className="size-5 text-primary"/><div><h4 id={`partner-quality-${interventionId}`} className="font-semibold">Dossier qualité partenaire</h4><p className="text-xs text-muted-foreground">Transmettez vos contrôles et les références des preuves à l’administration RepairNow.</p></div></div>
    {adminDecision && <div className="rounded-lg border border-primary/30 bg-muted/40 p-3 text-sm"><p className="font-semibold">Retour de l’administration RepairNow : {adminDecision.status === 'approved' ? 'Contrôle qualité validé' : adminDecision.status === 'correction_requested' ? 'Correction demandée' : 'Dossier reçu'}</p>{adminDecision.note && <p className="mt-1 whitespace-pre-wrap">{adminDecision.note}</p>}<p className="mt-1 text-xs text-muted-foreground">Mis à jour le {new Date(adminDecision.updatedAt).toLocaleString('fr-FR')}</p></div>}
    {syncError && <p role="status" className="text-xs text-muted-foreground">{syncError}</p>}
    <div className="grid gap-3 md:grid-cols-2">
      <label className="space-y-1 text-sm">État et preuve avant réparation<Textarea value={beforeEvidence} onChange={event => setBeforeEvidence(event.target.value)} maxLength={600} rows={3} placeholder="Symptôme initial, constat, référence de photo ou document…"/></label>
      <label className="space-y-1 text-sm">Résultat et preuve après réparation<Textarea value={afterEvidence} onChange={event => setAfterEvidence(event.target.value)} maxLength={600} rows={3} placeholder="Tests réalisés, résultat observé, référence de preuve…"/></label>
    </div>
    <div className="space-y-2"><h5 className="text-sm font-medium">Liste de vérification</h5>{QUALITY_REVIEW_CHECKS.map(check => <label key={check.id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 text-sm"><span>{check.label}{check.critical ? ' · Critique' : ''}</span><select className="h-9 rounded-md border bg-background px-2" value={checks[check.id] ?? 'pending'} onChange={event => setChecks(current => ({ ...current, [check.id]: event.target.value as 'pending' | 'pass' | 'fail' | 'na' }))} aria-label={`Résultat partenaire : ${check.label}`}><option value="pending">À vérifier</option><option value="pass">Conforme</option><option value="fail">Non conforme</option><option value="na">Non applicable</option></select></label>)}</div>
    <label className="block space-y-1 text-sm">Observations ou réponse à une demande de correction<Textarea value={notes} onChange={event => setNotes(event.target.value)} maxLength={500} rows={3} placeholder="Précisez les réserves, les corrections effectuées ou les points à revoir…"/></label>
    <div className="rounded-lg bg-muted/40 p-3 text-xs"><p className="font-medium">{assessment.passed}/{assessment.total} contrôles conformes · {assessment.pending} en attente · {assessment.failed} non conformes</p><p className="mt-1 text-muted-foreground">Le dossier est transmis même s’il reste des contrôles à compléter. Il ne vaut pas validation administrative.</p></div>
    <div className="flex flex-wrap items-center gap-3"><Button type="button" disabled={busy || beforeEvidence.trim().length < 8 || afterEvidence.trim().length < 8 || message.length > 4000} onClick={() => void submit()}>{busy ? 'Transmission…' : <><Send className="mr-2 size-4"/>Transmettre le dossier qualité</>}</Button><span className="text-xs text-muted-foreground">{message.length}/4000 caractères</span></div>
    {message.length > 4000 && <p role="alert" className="text-sm text-destructive">Le dossier est trop volumineux. Raccourcissez les observations et les descriptions.</p>}
    {notice && <p role="status" className="text-sm text-primary">{notice}</p>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <p className="text-xs text-muted-foreground">Aucun fichier n’est téléversé : indiquez uniquement une description ou une référence de preuve accessible à l’administration. N’ajoutez aucune donnée personnelle ou secrète.</p>
  </section>;
}
