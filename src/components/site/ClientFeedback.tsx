import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Star, Award, MessageSquareHeart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createPartnerReviewBundle } from '@/lib/partner-reputation';
import { Textarea } from '@/components/ui/textarea';
import { CUSTOMER_FEEDBACK_STORAGE_KEY, FEEDBACK_REWARD_POINTS, feedbackPrivacyWarnings, parseCustomerFeedback, saveCustomerFeedback, summarizeCustomerFeedbackQuality, summarizeCustomerLoyalty, type CustomerFeedback } from '@/lib/customer-loyalty';

export function ClientFeedback({ requestId, device, eligibleRequestIds, repairerId }: { requestId: string; device: string; eligibleRequestIds: string[]; repairerId?: string }) {
  const [rows, setRows] = useState<CustomerFeedback[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try { setRows(parseCustomerFeedback(window.localStorage.getItem(CUSTOMER_FEEDBACK_STORAGE_KEY))); }
    catch { setRows([]); }
    setReady(true);
  }, []);

  const eligible = useMemo(() => new Set(eligibleRequestIds), [eligibleRequestIds]);
  const visibleRows = useMemo(() => rows.filter(row => eligible.has(row.requestId)), [rows, eligible]);
  const existing = useMemo(() => visibleRows.find(row => row.requestId === requestId), [visibleRows, requestId]);
  const loyalty = useMemo(() => summarizeCustomerLoyalty(visibleRows), [visibleRows]);
  const quality = useMemo(() => summarizeCustomerFeedbackQuality(visibleRows), [visibleRows]);
  const privacyWarnings = useMemo(() => feedbackPrivacyWarnings(comment), [comment]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (privacyWarnings.length) return;
    const next = saveCustomerFeedback(rows, {
      requestId,
      device: device.slice(0, 160),
      rating,
      comment: comment.trim().slice(0, 1000),
      createdAt: new Date().toISOString(),
      ...(repairerId ? { repairerId } : {}),
    });
    try { window.localStorage.setItem(CUSTOMER_FEEDBACK_STORAGE_KEY, JSON.stringify(next)); }
    catch { setSaved(false); setStorageError(true); return; }
    setRows(next);
    setStorageError(false);
    setSaved(true);
  }

  function exportReviews() {
    const bundle = createPartnerReviewBundle(rows);
    if (!bundle.reviews.length) return;
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `repairnow-avis-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!ready) return null;
  return <section className="space-y-3 rounded-xl border p-4" aria-labelledby={`feedback-${requestId}`}>
    <div className="flex items-center gap-2"><MessageSquareHeart className="size-5 text-primary"/><h4 id={`feedback-${requestId}`} className="font-semibold">Votre avis sur cette réparation</h4></div>
    {existing ? <div className="space-y-2"><p className="text-sm font-medium" aria-label={`${existing.rating} sur 5 étoiles`}>{'★'.repeat(existing.rating)}{'☆'.repeat(5 - existing.rating)} · Merci pour votre avis !</p>{existing.comment && <p className="text-sm text-muted-foreground">« {existing.comment} »</p>}</div> : <form onSubmit={submit} className="space-y-3">
      <fieldset><legend className="mb-2 text-sm">Votre note</legend><div className="flex gap-1">{[1, 2, 3, 4, 5].map(value => <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} étoile${value > 1 ? 's' : ''}`} aria-pressed={rating === value} className="rounded p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><Star className={`size-7 ${value <= rating ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`}/></button>)}</div></fieldset>
      <label className="block space-y-1 text-sm">Votre commentaire (facultatif)<Textarea value={comment} onChange={event => setComment(event.target.value)} maxLength={1000} rows={3} placeholder="Racontez votre expérience…"/><span className="text-xs text-muted-foreground">{comment.length}/1000 caractères. Évitez les coordonnées et informations personnelles.</span></label>
      {privacyWarnings.length > 0 && <p role="alert" className="rounded-md border border-amber-500/40 bg-amber-500/5 p-2 text-sm">Retirez les informations personnelles détectées ({privacyWarnings.join(', ')}) avant d’envoyer votre avis.</p>}
      <Button type="submit" disabled={privacyWarnings.length > 0}>Envoyer mon avis</Button>
      {storageError && <p role="alert" className="text-sm text-destructive">Le navigateur n’a pas permis d’enregistrer cet avis. Vérifiez les paramètres de stockage puis réessayez.</p>}
      {saved && <p role="status" className="text-sm text-primary">Avis enregistré sur cet appareil.</p>}
    </form>}
    <div className="flex flex-wrap items-center gap-3 border-t pt-3 text-sm"><span className="inline-flex items-center gap-2 font-medium"><Award className="size-4 text-primary"/>{loyalty.points} points fidélité</span><span className="text-muted-foreground">{loyalty.reviews} avis · Note moyenne {loyalty.averageRating || '—'}/5</span></div>
    {quality.sampleSufficientForThemes && quality.recurringThemes.length > 0 && <div className="space-y-1 rounded-lg bg-muted/50 p-3"><p className="text-sm font-medium">Thèmes qui reviennent dans vos avis</p><ul className="flex flex-wrap gap-2">{quality.recurringThemes.map(theme => <li key={theme.id} className="rounded-full border px-2 py-1 text-xs">{theme.label} · {theme.mentions}</li>)}</ul><p className="text-xs text-muted-foreground">Repérage automatique par mots-clés, à interpréter avec prudence.</p></div>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"><p className="text-xs text-muted-foreground">Export manuel pour l'administration (fichier JSON).</p><Button type="button" variant="outline" size="sm" onClick={exportReviews} disabled={!rows.some(row => row.repairerId)}>Exporter mes avis attribués</Button></div>
    <p className="text-xs text-muted-foreground">+{FEEDBACK_REWARD_POINTS} points par avis envoyé. Avis conservés uniquement dans le navigateur de cet appareil. Pour les analyser dans l'administration, exportez ce fichier puis importez-le manuellement. Ils ne sont ni transmis au réparateur, ni publiés, ni synchronisés automatiquement. Les avis importés restent déclaratifs et ne constituent pas une preuve indépendante de l'identité de leur auteur.</p>
  </section>;
}
