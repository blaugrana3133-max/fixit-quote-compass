import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Star, Award, MessageSquareHeart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CUSTOMER_FEEDBACK_STORAGE_KEY, FEEDBACK_REWARD_POINTS, parseCustomerFeedback, saveCustomerFeedback, summarizeCustomerLoyalty, type CustomerFeedback } from '@/lib/customer-loyalty';

export function ClientFeedback({ requestId, device, eligibleRequestIds }: { requestId: string; device: string; eligibleRequestIds: string[] }) {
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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = saveCustomerFeedback(rows, {
      requestId,
      device: device.slice(0, 160),
      rating,
      comment: comment.trim().slice(0, 1000),
      createdAt: new Date().toISOString(),
    });
    try { window.localStorage.setItem(CUSTOMER_FEEDBACK_STORAGE_KEY, JSON.stringify(next)); }
    catch { setSaved(false); setStorageError(true); return; }
    setRows(next);
    setStorageError(false);
    setSaved(true);
  }

  if (!ready) return null;
  return <section className="space-y-3 rounded-xl border p-4" aria-labelledby={`feedback-${requestId}`}>
    <div className="flex items-center gap-2"><MessageSquareHeart className="size-5 text-primary"/><h4 id={`feedback-${requestId}`} className="font-semibold">Votre avis sur cette réparation</h4></div>
    {existing ? <div className="space-y-2"><p className="text-sm font-medium" aria-label={`${existing.rating} sur 5 étoiles`}>{'★'.repeat(existing.rating)}{'☆'.repeat(5 - existing.rating)} · Merci pour votre avis !</p>{existing.comment && <p className="text-sm text-muted-foreground">« {existing.comment} »</p>}</div> : <form onSubmit={submit} className="space-y-3">
      <fieldset><legend className="mb-2 text-sm">Votre note</legend><div className="flex gap-1">{[1, 2, 3, 4, 5].map(value => <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} étoile${value > 1 ? 's' : ''}`} aria-pressed={rating === value} className="rounded p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><Star className={`size-7 ${value <= rating ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`}/></button>)}</div></fieldset>
      <label className="block space-y-1 text-sm">Votre commentaire (facultatif)<Textarea value={comment} onChange={event => setComment(event.target.value)} maxLength={1000} rows={3} placeholder="Racontez votre expérience…"/></label>
      <Button type="submit">Envoyer mon avis</Button>
      {storageError && <p role="alert" className="text-sm text-destructive">Le navigateur n’a pas permis d’enregistrer cet avis. Vérifiez les paramètres de stockage puis réessayez.</p>}
      {saved && <p role="status" className="text-sm text-primary">Avis enregistré sur cet appareil.</p>}
    </form>}
    <div className="flex flex-wrap items-center gap-3 border-t pt-3 text-sm"><span className="inline-flex items-center gap-2 font-medium"><Award className="size-4 text-primary"/>{loyalty.points} points fidélité</span><span className="text-muted-foreground">{loyalty.reviews} avis · Note moyenne {loyalty.averageRating || '—'}/5</span></div>
    <p className="text-xs text-muted-foreground">+{FEEDBACK_REWARD_POINTS} points par avis envoyé. Compteur local à cet appareil, non transférable et sans valeur monétaire pour le moment.</p>
  </section>;
}
