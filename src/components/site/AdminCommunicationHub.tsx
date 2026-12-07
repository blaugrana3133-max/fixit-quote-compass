import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Inbox, MessageCircle, RefreshCw, Search, Send, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { adminConversationInbox, sendAdminConversationMessage } from '@/lib/admin-communication.functions';
import { AdminConversationMonitor } from '@/components/site/AdminConversationMonitor';

type InboxData = Awaited<ReturnType<typeof adminConversationInbox>>;
type Conversation = InboxData['conversations'][number];

const statusLabel: Record<string, string> = {
  assigned: 'Affectée', accepted: 'Acceptée', in_progress: 'En cours', completed: 'Terminée', declined: 'Refusée',
};

export function AdminCommunicationHub() {
  const loadInbox = useServerFn(adminConversationInbox);
  const sendMessage = useServerFn(sendAdminConversationMessage);
  const [data, setData] = useState<InboxData | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    try {
      const result = await loadInbox();
      setData(result);
      setSelectedId(current => current && result.conversations.some(item => item.interventionId === current)
        ? current : result.conversations[0]?.interventionId ?? '');
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Boîte de réception indisponible.');
    } finally { setLoading(false); }
  }, [loadInbox]);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 20_000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr');
    if (!query) return data?.conversations ?? [];
    return (data?.conversations ?? []).filter(item => [item.device, item.city, item.partnerName, item.messages.at(-1)?.body ?? '', item.interventionId].join(' ').toLocaleLowerCase('fr').includes(query));
  }, [data, search]);
  const selected: Conversation | undefined = data?.conversations.find(item => item.interventionId === selectedId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !body.trim() || sending || !['assigned', 'accepted', 'in_progress'].includes(selected.status)) return;
    setSending(true); setError(''); setNotice('');
    try {
      await sendMessage({ data: { interventionId: selected.interventionId, body: body.trim() } });
      setBody('');
      setNotice('Message envoyé dans la conversation du dossier.');
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Message non envoyé.');
    } finally { setSending(false); }
  }

  return (
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="admin-communication-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="admin-communication-title" className="flex items-center gap-2 text-xl font-semibold"><Inbox className="text-primary"/> Messagerie centralisée RepairNow</h2>
          <p className="mt-1 text-sm text-muted-foreground">Retrouve les échanges clients et partenaires par dossier, depuis ton administration.</p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => void refresh()} disabled={loading}><RefreshCw className={`mr-2 size-4 ${loading ? 'animate-spin' : ''}`}/>Actualiser</Button>
      </div>
      <div className="flex items-start gap-2 rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0"/><p>Accès réservé à l’administrateur. Les messages sont enregistrés dans la conversation existante du dossier. Actualisation automatique toutes les 20 secondes lorsque l’onglet est visible. Aucun nouveau canal ni aucune table n’est créé.</p></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      {data && <AdminConversationMonitor conversations={data.conversations} onOpen={interventionId => { setSelectedId(interventionId); setNotice('Dossier ouvert depuis la surveillance.'); }} />}
      <div className="grid gap-4 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.6fr)]">
        <aside className="space-y-3">
          <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><input value={search} onChange={event => setSearch(event.target.value)} className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm" placeholder="Rechercher un dossier…" aria-label="Rechercher une conversation"/></label>
          <div className="max-h-[34rem] space-y-2 overflow-y-auto" aria-label="Liste des conversations">
            {loading && !data ? <p className="p-4 text-sm text-muted-foreground">Chargement des conversations…</p> : !filtered.length ? <p className="rounded-lg border p-4 text-sm text-muted-foreground">Aucune conversation ne correspond à la recherche.</p> : filtered.map(item => {
              const last = item.messages.at(-1);
              return <button key={item.interventionId} type="button" onClick={() => { setSelectedId(item.interventionId); setNotice(''); }} aria-pressed={selectedId === item.interventionId} className={`w-full rounded-lg border p-3 text-left transition-colors ${selectedId === item.interventionId ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}>
                <span className="flex items-start justify-between gap-2"><strong className="min-w-0 truncate text-sm">{item.device}</strong><span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px]">{statusLabel[item.status] ?? item.status}</span></span>
                <span className="mt-1 block text-xs text-muted-foreground">{item.partnerName}{item.city ? ` · ${item.city}` : ''}</span>
                <span className="mt-2 block truncate text-xs">{last?.body ?? 'Aucun message'}</span>
                <span className="mt-1 block text-[10px] text-muted-foreground">{last ? new Date(last.created_at).toLocaleString('fr-FR') : ''} · {item.messages.length} message(s) · #{item.interventionId.slice(0, 8)}</span>
              </button>;
            })}
          </div>
        </aside>
        <div className="min-w-0 space-y-3 rounded-lg border p-3">
          {!selected ? <div className="flex min-h-64 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground"><MessageCircle className="size-8"/>Sélectionne une conversation pour consulter les échanges.</div> : <>
            <div className="border-b pb-3"><h3 className="font-semibold">{selected.device}</h3><p className="text-sm text-muted-foreground">Partenaire : {selected.partnerName}{selected.city ? ` · ${selected.city}` : ''}</p><p className="text-xs text-muted-foreground">Dossier #{selected.interventionId.slice(0, 8)} · {statusLabel[selected.status] ?? selected.status}</p></div>
            <div className="max-h-[28rem] min-h-64 space-y-3 overflow-y-auto rounded-lg bg-muted/30 p-3" aria-live="polite">
              {selected.messages.map(message => {
                const own = message.sender_id === data?.adminUserId;
                const sender = own ? 'RepairNow' : message.sender_id === selected.clientId ? 'Client' : message.sender_id === selected.partnerUserId ? 'Réparateur partenaire' : 'Participant';
                return <article key={message.id} className={`max-w-[92%] rounded-lg border p-3 text-sm ${own ? 'ml-auto border-primary/30 bg-primary text-primary-foreground' : 'bg-card'}`}><p className="mb-1 text-[11px] font-semibold opacity-80">{sender}</p><p className="whitespace-pre-wrap break-words">{message.body}</p><time className="mt-2 block text-[10px] opacity-70" dateTime={message.created_at}>{new Date(message.created_at).toLocaleString('fr-FR')}</time></article>;
              })}
            </div>
            {['assigned', 'accepted', 'in_progress'].includes(selected.status) ? <form onSubmit={submit} className="space-y-2"><Textarea value={body} onChange={event => setBody(event.target.value)} rows={3} maxLength={4000} placeholder="Écrire au client et au partenaire dans cette conversation…" aria-label="Message de l’administration"/><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-muted-foreground">{body.length}/4000 · Le message sera visible par les participants du dossier.</span><Button type="submit" size="sm" disabled={sending || !body.trim()}>{sending ? 'Envoi…' : <><Send className="mr-2 size-4"/>Envoyer</>}</Button></div></form> : <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">Cette intervention est clôturée : consultation seule, envoi désactivé.</p>}
          </>}
        </div>
      </div>
    </section>
  );
}
