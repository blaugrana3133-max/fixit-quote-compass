import { useCallback, useEffect, useMemo, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { CheckCircle2, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { adminConversationInbox, sendAdminConversationMessage } from '@/lib/admin-communication.functions';
import { createQualityAdminMessage, parsePartnerQualityMessage, parseQualityAdminDecision } from '@/lib/quality-message-sync';
import { QUALITY_REVIEW_STORAGE_KEY, assessQualityReview, parseQualityReviewStore, updateQualityReview } from '@/lib/quality-review-management';

type Inbox = Awaited<ReturnType<typeof adminConversationInbox>>;
type CaseRow = { interventionId: string; device: string; partnerName: string; status: string; body: string; submittedAt: string; decision: ReturnType<typeof parseQualityAdminDecision>; ready: boolean };

export function LiveQualitySyncPanel() {
  const loadInbox = useServerFn(adminConversationInbox);
  const sendMessage = useServerFn(sendAdminConversationMessage);
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    try {
      const result = await loadInbox(); setInbox(result); setError('');
      const current = parseQualityReviewStore(window.localStorage.getItem(QUALITY_REVIEW_STORAGE_KEY) ?? '{}');
      const merged = new Map(current.reviews.map(review => [review.interventionId, review]));
      for (const conversation of result.conversations) {
        const submitted = [...conversation.messages].reverse().find(message => parsePartnerQualityMessage(message.body));
        if (!submitted) continue;
        const payload = parsePartnerQualityMessage(submitted.body);
        const incoming = parseQualityReviewStore(JSON.stringify(payload));
        for (const review of incoming.reviews) {
          const existing = merged.get(review.interventionId);
          if (!existing || Date.parse(review.updatedAt) > Date.parse(existing.updatedAt)) merged.set(review.interventionId, review);
        }
      }
      const next = { version: 1 as const, reviews: [...merged.values()].slice(0, 2000) };
      window.localStorage.setItem(QUALITY_REVIEW_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('repairnow-quality-sync', { detail: next }));
    }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Synchronisation qualité indisponible.'); }
    finally { setLoading(false); }
  }, [loadInbox]);
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 20000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const cases = useMemo<CaseRow[]>(() => (inbox?.conversations ?? []).flatMap(conversation => {
    const messages = conversation.messages;
    const submitted = [...messages].reverse().find(message => parsePartnerQualityMessage(message.body));
    if (!submitted) return [];
    const decisionMessage = [...messages].reverse().find(message => parseQualityAdminDecision(message.body));
    const payload = parsePartnerQualityMessage(submitted.body);
    const parsedStore = parseQualityReviewStore(JSON.stringify(payload));
    const review = parsedStore.reviews.find(item => item.interventionId === conversation.interventionId);
    return [{ interventionId: conversation.interventionId, device: conversation.device, partnerName: conversation.partnerName, status: conversation.status, body: submitted.body, submittedAt: submitted.created_at, decision: decisionMessage ? parseQualityAdminDecision(decisionMessage.body) : null, ready: review ? assessQualityReview(review).ready : false }];
  }).sort((a,b) => Date.parse(b.submittedAt)-Date.parse(a.submittedAt)), [inbox]);
  const selected = cases.find(item => item.interventionId === selectedId) ?? cases[0];

  async function decide(status: 'received' | 'correction_requested' | 'approved') {
    if (!selected || busy || !['assigned','accepted','in_progress'].includes(selected.status)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await sendMessage({ data: { interventionId: selected.interventionId, body: createQualityAdminMessage({ interventionId: selected.interventionId, status, note: note.trim() }) } });
      const current = parseQualityReviewStore(window.localStorage.getItem(QUALITY_REVIEW_STORAGE_KEY) ?? '{}');
      const review = current.reviews.find(item => item.interventionId === selected.interventionId);
      if (review) {
        const next = updateQualityReview(current, review.id, { status: status === 'approved' ? 'approved' : status === 'correction_requested' ? 'correction_requested' : 'under_review' });
        window.localStorage.setItem(QUALITY_REVIEW_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent('repairnow-quality-sync', { detail: next }));
      }
      setNotice(status === 'approved' ? 'Validation administrative transmise au partenaire.' : status === 'correction_requested' ? 'Demande de correction transmise au partenaire.' : 'Réception confirmée au partenaire.');
      setNote(''); await refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Décision non transmise.'); }
    finally { setBusy(false); }
  }

  return <section className="space-y-4 rounded-xl border p-4 md:p-6" aria-labelledby="live-quality-sync-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="live-quality-sync-title" className="flex items-center gap-2 text-xl font-semibold"><ShieldCheck className="size-5"/>Synchronisation qualité en direct</h2><p className="text-sm text-muted-foreground">Les dossiers partenaires et les décisions administratives sont synchronisés par la messagerie existante.</p></div><Button type="button" size="sm" variant="outline" disabled={loading} onClick={() => void refresh()}><RefreshCw className={`mr-2 size-4 ${loading ? 'animate-spin' : ''}`}/>Actualiser</Button></div>
    <p className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">Actualisation automatique toutes les 20 secondes lorsque l’onglet est visible. Aucun nouveau stockage ni aucune table Supabase n’est ajouté. Les décisions restent des messages d’administration et ne modifient pas le statut de l’intervention.</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{notice && <p role="status" className="text-sm text-primary">{notice}</p>}
    {loading && !inbox ? <p className="text-sm text-muted-foreground">Chargement des dossiers qualité…</p> : !cases.length ? <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Aucun dossier qualité partenaire reçu pour le moment.</p> : <div className="grid gap-4 lg:grid-cols-[minmax(14rem,0.8fr)_minmax(0,1.4fr)]">
      <div className="space-y-2">{cases.map(item => <button type="button" key={item.interventionId} onClick={() => setSelectedId(item.interventionId)} className={`w-full rounded-lg border p-3 text-left ${selected?.interventionId === item.interventionId ? 'border-primary bg-muted/40' : ''}`}><span className="block text-sm font-medium">{item.device}</span><span className="block text-xs text-muted-foreground">{item.partnerName} · #{item.interventionId.slice(0,8)}</span><span className="mt-1 block text-xs">{item.decision?.status === 'approved' ? 'Contrôle validé' : item.decision?.status === 'correction_requested' ? 'Correction demandée' : item.decision ? 'Réception confirmée' : 'À examiner'}</span><span className="block text-[10px] text-muted-foreground">{new Date(item.submittedAt).toLocaleString('fr-FR')}</span></button>)}</div>
      {selected && <div className="min-w-0 space-y-3 rounded-lg border p-3"><div><h3 className="font-semibold">{selected.device}</h3><p className="text-xs text-muted-foreground">{selected.partnerName} · Intervention #{selected.interventionId.slice(0,8)}</p></div><div className="max-h-64 overflow-auto rounded-md bg-muted/30 p-3"><pre className="whitespace-pre-wrap break-words text-xs">{JSON.stringify(parsePartnerQualityMessage(selected.body), null, 2)}</pre></div>{selected.decision && <p className="rounded-md bg-muted p-3 text-sm"><strong>Dernière décision :</strong> {selected.decision.status === 'approved' ? 'Contrôle administratif validé' : selected.decision.status === 'correction_requested' ? 'Correction demandée' : 'Réception confirmée'}{selected.decision.note ? ` — ${selected.decision.note}` : ''}</p>}<label className="block space-y-1 text-sm">Commentaire adressé au partenaire<Textarea value={note} onChange={event => setNote(event.target.value)} maxLength={1000} rows={3} placeholder="Précisez le point à corriger ou la décision…"/></label><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={busy || !['assigned','accepted','in_progress'].includes(selected.status)} onClick={() => void decide('received')}><Send className="mr-2 size-4"/>Confirmer réception</Button><Button size="sm" variant="outline" disabled={busy || !['assigned','accepted','in_progress'].includes(selected.status)} onClick={() => void decide('correction_requested')}>Demander correction</Button><Button size="sm" disabled={busy || !selected.ready || !['assigned','accepted','in_progress'].includes(selected.status)} onClick={() => void decide('approved')}><CheckCircle2 className="mr-2 size-4"/>Valider le contrôle</Button></div>{!['assigned','accepted','in_progress'].includes(selected.status) && <p className="text-xs text-muted-foreground">Intervention clôturée : consultation seule, la messagerie existante n’accepte plus de nouveau message.</p>}<p className="text-xs text-muted-foreground">{selected.ready ? 'Les contrôles sont complets et les preuves renseignées.' : 'Validation bloquée : au moins un contrôle reste en attente / non conforme ou une preuve est insuffisante.'} La validation confirme uniquement la revue administrative des éléments transmis, pas une expertise technique indépendante.</p></div>}
    </div>}
  </section>;
}
