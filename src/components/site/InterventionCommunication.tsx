
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { MessageCircle, Video, Send, LoaderCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getInterventionMessages, sendInterventionMessage, createInterventionVideoRoom, createQuoteCheckout } from '@/lib/remote-portal.functions';
import { supabase } from '@/integrations/supabase/client';

type Message = { id: string; sender_id: string; body: string; created_at: string };

export function InterventionCommunication({ interventionId }: { interventionId: string }) {
  const load = useServerFn(getInterventionMessages);
  const send = useServerFn(sendInterventionMessage);
  const makeRoom = useServerFn(createInterventionVideoRoom);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userId, setUserId] = useState('');
  const [body, setBody] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const refreshInFlight = useRef(false);

  const refresh = useCallback(async () => {
    // Avoid overlapping requests when a slow server response outlasts the poll interval.
    if (refreshInFlight.current) return;
    refreshInFlight.current = true;
    try {
      const rows = await load({ data: { interventionId } });
      setMessages(rows);
      setError('');
    } catch {
      setError('La conversation est momentanément indisponible.');
    } finally {
      refreshInFlight.current = false;
    }
  }, [interventionId, load]);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    const pollDelay = 10_000;
    const scheduleNextPoll = () => {
      if (!active || document.visibilityState !== 'visible') return;
      timer = window.setTimeout(async () => {
        await refresh();
        scheduleNextPoll();
      }, pollDelay);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (timer !== undefined) window.clearTimeout(timer);
        timer = undefined;
        return;
      }
      if (timer !== undefined) window.clearTimeout(timer);
      void refresh();
      scheduleNextPoll();
    };

    void supabase.auth.getUser().then(({ data }) => { if (active) setUserId(data.user?.id ?? ''); });
    void refresh();
    scheduleNextPoll();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [refresh]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true); setError('');
    try {
      await send({ data: { interventionId, body: body.trim() } });
      setBody('');
      await refresh();
    } catch {
      setError('Votre message n’a pas pu être envoyé. Réessayez.');
    } finally { setBusy(false); }
  }

  async function startVideo() {
    setBusy(true); setError('');
    try {
      const result = await makeRoom({ data: { interventionId } });
      setVideoUrl(result.url);
      await send({ data: { interventionId, body: `Invitation à la visioconférence RepairNow : ${result.url}` } });
      await refresh();
    } catch {
      setError('La création de la visioconférence a échoué.');
    } finally { setBusy(false); }
  }

  return (
    <section className="space-y-3 rounded-xl border bg-card p-4" aria-label="Conversation de réparation">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="flex items-center gap-2 font-semibold"><MessageCircle className="size-4 text-primary"/> Échange avec l’autre participant</h4>
        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={startVideo}><Video className="mr-2 size-4"/> Démarrer une visio</Button>
      </div>
      <p className="text-xs text-muted-foreground">Les messages sont actualisés automatiquement. Ne partagez jamais de mot de passe, code bancaire ou donnée sensible.</p>
      {videoUrl && <div className="rounded-lg bg-primary/5 p-3 text-sm"><p className="font-medium">Lien de visioconférence prêt.</p><a className="mt-1 inline-flex items-center gap-1 font-semibold text-primary underline" href={videoUrl} target="_blank" rel="noopener noreferrer">Rejoindre l’appel <ExternalLink className="size-3"/></a><p className="mt-1 text-xs text-muted-foreground">Jitsi Meet est un service tiers : toute personne qui possède ce lien peut rejoindre la salle. Transmettez-le uniquement à votre interlocuteur.</p></div>}
      <div className="max-h-64 space-y-2 overflow-y-auto rounded-lg bg-muted/40 p-3" aria-live="polite">
        {!messages.length ? <p className="text-sm text-muted-foreground">Aucun message pour le moment. Envoyez le premier message.</p> : messages.map(message => (
          <div key={message.id} className={`max-w-[90%] rounded-lg p-3 text-sm ${message.sender_id === userId ? 'ml-auto bg-primary text-primary-foreground' : 'bg-background border'}`}>
            <p className="whitespace-pre-wrap break-words">{message.body}</p>
            <time className={`mt-1 block text-[11px] ${message.sender_id === userId ? 'text-primary-foreground/75' : 'text-muted-foreground'}`} dateTime={message.created_at}>{new Date(message.created_at).toLocaleString('fr-FR')}</time>
          </div>
        ))}
      </div>
      <form className="space-y-2" onSubmit={submit}>
        <Textarea value={body} onChange={event => setBody(event.target.value)} rows={2} maxLength={4000} placeholder="Écrivez votre message…" aria-label="Votre message"/>
        <div className="flex items-center justify-between gap-2"><span className="text-xs text-muted-foreground">{body.length}/4000</span><Button type="submit" size="sm" disabled={busy || !body.trim()}>{busy ? <LoaderCircle className="mr-2 size-4 animate-spin"/> : <Send className="mr-2 size-4"/>} Envoyer</Button></div>
      </form>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}

export function QuotePaymentButton({ quoteId }: { quoteId: string }) {
  const checkout = useServerFn(createQuoteCheckout);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function pay() {
    setBusy(true); setError('');
    try {
      const result = await checkout({ data: { quoteId } });
      window.location.assign(result.url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Paiement indisponible.');
      setBusy(false);
    }
  }
  return <div className="space-y-2">
    <Button type="button" disabled={busy} onClick={pay}>{busy ? <LoaderCircle className="mr-2 size-4 animate-spin"/> : null} Payer en ligne</Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}
