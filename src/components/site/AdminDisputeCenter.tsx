import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, ClipboardList, Download, FileText, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DISPUTE_SEVERITIES, DISPUTE_STATUSES, DISPUTE_TYPES, DISPUTE_STORAGE_KEY, addDispute, createDispute, emptyDisputeStore, exportDisputeStore, parseDisputeStore, summarizeDisputes, updateDispute, type DisputeCase, type DisputeSeverity, type DisputeStatus, type DisputeStore, type DisputeType } from '@/lib/dispute-management';

type RequestOption = { id: string; at: string; category: string; brand: string; model: string; city: string };
const typeLabels: Record<DisputeType, string> = { quality: 'Qualité de la réparation', delay: 'Retard', damage: 'Dommage signalé', billing: 'Facturation / paiement', communication: 'Communication', other: 'Autre' };
const severityLabels: Record<DisputeSeverity, string> = { low: 'Faible', medium: 'Modérée', high: 'Élevée', critical: 'Critique' };
const statusLabels: Record<DisputeStatus, string> = { open: 'Ouverte', investigating: 'En cours d’examen', awaiting_customer: 'En attente du client', awaiting_partner: 'En attente du partenaire', resolved: 'Résolue', closed: 'Clôturée' };

export function AdminDisputeCenter({ requests }: { requests: RequestOption[] }) {
  const [store, setStore] = useState<DisputeStore>(emptyDisputeStore());
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [requestId, setRequestId] = useState('');
  const [type, setType] = useState<DisputeType>('quality');
  const [severity, setSeverity] = useState<DisputeSeverity>('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [transferText, setTransferText] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState<'active'|'all'|'critical'>('active');

  useEffect(() => {
    try { const raw = window.localStorage.getItem(DISPUTE_STORAGE_KEY); if (raw) setStore(parseDisputeStore(raw)); } catch { setStore(emptyDisputeStore()); } finally { setLoaded(true); }
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(DISPUTE_STORAGE_KEY, JSON.stringify(store)); } catch { setNotice('Stockage local indisponible : exporte régulièrement les dossiers.'); }
  }, [store, loaded]);

  const summary = useMemo(() => summarizeDisputes(store), [store]);
  const visible = useMemo(() => {
    const priority: Record<DisputeSeverity, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return store.cases.filter(item => filter === 'all' || (filter === 'critical' ? item.severity === 'critical' && !['resolved','closed'].includes(item.status) : !['resolved','closed'].includes(item.status)))
      .sort((a, b) => priority[a.severity] - priority[b.severity] || Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  }, [store, filter]);
  const selected = store.cases.find(item => item.id === selectedId) ?? visible[0];
  const savePatch = (patch: Partial<Pick<DisputeCase, 'type'|'severity'|'status'|'title'|'description'|'evidence'|'partnerResponse'|'adminNotes'|'resolution'>>) => {
    if (!selected) return;
    setStore(current => updateDispute(current, selected.id, patch));
    setNotice('Dossier mis à jour sur cet appareil.');
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    try {
      const item = createDispute({ requestId, type, severity, title, description });
      setStore(current => addDispute(current, item)); setSelectedId(item.id); setTitle(''); setDescription(''); setNotice('Réclamation créée.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Création impossible.'); }
  };
  const importStore = () => {
    const imported = parseDisputeStore(transferText);
    if (!imported.cases.length) { setNotice('Aucun dossier exploitable trouvé dans ce JSON.'); return; }
    setStore(current => ({ version: 1, cases: [...imported.cases.filter(item => !current.cases.some(existing => existing.id === item.id)), ...current.cases].slice(0, 2000) }));
    setNotice(`${imported.cases.length} dossier(s) importé(s) ou déjà présent(s).`);
  };
  const exportAll = () => { const text = exportDisputeStore(store); setTransferText(text); void navigator.clipboard?.writeText(text).then(() => setNotice('Export JSON copié. Conserve-le dans un endroit sécurisé.')).catch(() => setNotice('Export JSON préparé ci-dessous ; copie-le manuellement.')); };

  return <section aria-labelledby="admin-disputes-title" className="space-y-5 rounded-xl border p-4 md:p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="admin-disputes-title" className="flex items-center gap-2 text-xl font-semibold"><ShieldCheck className="text-primary"/>Centre des réclamations et litiges</h2><span className="text-xs text-muted-foreground">Administration uniquement</span></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{[{label:'Dossiers',value:summary.total},{label:'À traiter',value:summary.open},{label:'Critiques',value:summary.critical},{label:'Attente partenaire',value:summary.awaitingPartner},{label:'Résolus / clôturés',value:summary.resolved}].map(card => <article key={card.label} className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">{card.label}</p><p className="text-2xl font-bold">{card.value}</p></article>)}</div>
    <form onSubmit={submit} className="grid gap-3 rounded-lg bg-muted/20 p-3 md:grid-cols-2">
      <h3 className="md:col-span-2 flex items-center gap-2 font-semibold"><ClipboardList className="h-4 w-4"/>Ouvrir une réclamation</h3>
      <label className="text-sm">Demande concernée<select required className="mt-1 h-10 w-full rounded-md border bg-background px-2" value={requestId} onChange={event => setRequestId(event.target.value)}><option value="">Sélectionner une demande</option>{requests.map(request => <option key={request.id} value={request.id}>{request.id.slice(0,8)} · {request.category} {request.brand} {request.model} · {request.city}</option>)}</select></label>
      <label className="text-sm">Motif<select className="mt-1 h-10 w-full rounded-md border bg-background px-2" value={type} onChange={event => setType(event.target.value as DisputeType)}>{DISPUTE_TYPES.map(value => <option key={value} value={value}>{typeLabels[value]}</option>)}</select></label>
      <label className="text-sm">Gravité<select className="mt-1 h-10 w-full rounded-md border bg-background px-2" value={severity} onChange={event => setSeverity(event.target.value as DisputeSeverity)}>{DISPUTE_SEVERITIES.map(value => <option key={value} value={value}>{severityLabels[value]}</option>)}</select></label>
      <label className="text-sm">Titre<input required maxLength={180} className="mt-1 h-10 w-full rounded-md border bg-background px-2" value={title} onChange={event => setTitle(event.target.value)} placeholder="Ex. Réparation non concluante"/></label>
      <label className="text-sm md:col-span-2">Description factuelle<textarea required maxLength={4000} className="mt-1 min-h-20 w-full rounded-md border bg-background p-2" value={description} onChange={event => setDescription(event.target.value)} placeholder="Décrire les faits rapportés, sans conclusion prématurée…"/></label>
      <div className="md:col-span-2"><Button type="submit" disabled={!requests.length}>Créer le dossier</Button></div>
    </form>

    <div className="flex flex-wrap items-center gap-2"><label className="text-sm">Afficher<select className="ml-2 h-9 rounded-md border bg-background px-2" value={filter} onChange={event => setFilter(event.target.value as typeof filter)}><option value="active">Dossiers actifs</option><option value="critical">Critiques actifs</option><option value="all">Tous les dossiers</option></select></label><span className="text-xs text-muted-foreground">{visible.length} dossier(s)</span></div>
    <div className="grid gap-4 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.5fr)]">
      <div className="space-y-2">{visible.map(item => <button type="button" key={item.id} onClick={() => setSelectedId(item.id)} className={`w-full rounded-lg border p-3 text-left ${selected?.id === item.id ? 'border-primary bg-primary/5' : 'bg-card'}`}><div className="flex items-center justify-between gap-2"><strong className="text-sm">{item.title}</strong><span className="text-xs">{severityLabels[item.severity]}</span></div><p className="mt-1 text-xs text-muted-foreground">Demande {item.requestId.slice(0,8)} · {typeLabels[item.type]}</p><p className="mt-1 text-xs">{statusLabels[item.status]}</p></button>)}{!visible.length && <p className="rounded-lg border p-4 text-sm text-muted-foreground">Aucun dossier dans cette vue.</p>}</div>
      {selected && <article key={selected.id} className="space-y-3 rounded-lg border p-3" aria-label="Détail du dossier sélectionné">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">{selected.title}</h3><p className="text-xs text-muted-foreground">Réf. {selected.id} · Demande {selected.requestId}</p></div><AlertTriangle className="h-5 w-5 text-amber-600"/></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Statut<select className="mt-1 h-9 w-full rounded-md border bg-background px-2" value={selected.status} onChange={event => savePatch({status:event.target.value as DisputeStatus})}>{DISPUTE_STATUSES.map(value => <option key={value} value={value}>{statusLabels[value]}</option>)}</select></label><label className="text-sm">Gravité<select className="mt-1 h-9 w-full rounded-md border bg-background px-2" value={selected.severity} onChange={event => savePatch({severity:event.target.value as DisputeSeverity})}>{DISPUTE_SEVERITIES.map(value => <option key={value} value={value}>{severityLabels[value]}</option>)}</select></label></div>
        <p className="rounded-md bg-muted/30 p-3 text-sm whitespace-pre-wrap">{selected.description}</p>
        <label className="block text-sm">Éléments / références de preuve (noms de fichiers, liens sécurisés, dates — pas de données bancaires ou mots de passe)<textarea maxLength={4000} className="mt-1 min-h-16 w-full rounded-md border bg-background p-2" defaultValue={selected.evidence} onBlur={event => savePatch({evidence:event.currentTarget.value})}/></label>
        <label className="block text-sm">Réponse du partenaire consignée par l’administrateur<textarea maxLength={4000} className="mt-1 min-h-16 w-full rounded-md border bg-background p-2" defaultValue={selected.partnerResponse} onBlur={event => savePatch({partnerResponse:event.currentTarget.value})}/></label>
        <label className="block text-sm">Notes internes<textarea maxLength={4000} className="mt-1 min-h-16 w-full rounded-md border bg-background p-2" defaultValue={selected.adminNotes} onBlur={event => savePatch({adminNotes:event.currentTarget.value})}/></label>
        <label className="block text-sm">Solution / décision convenue<textarea maxLength={4000} className="mt-1 min-h-16 w-full rounded-md border bg-background p-2" defaultValue={selected.resolution} onBlur={event => savePatch({resolution:event.currentTarget.value})}/></label>
        <div className="space-y-2"><h4 className="flex items-center gap-2 text-sm font-semibold"><FileText className="h-4 w-4"/>Historique du dossier</h4>{[...selected.events].reverse().map(event => <div key={event.id} className="border-l-2 pl-3 text-xs"><p>{event.text}</p><p className="text-muted-foreground">{new Date(event.at).toLocaleString('fr-FR')}</p></div>)}</div>
      </article>}
    </div>
    <div className="space-y-2 rounded-lg border border-dashed p-3"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Sauvegarde et transfert manuel</h3><Button type="button" variant="outline" size="sm" onClick={exportAll}><Download className="mr-2 h-4 w-4"/>Exporter / copier JSON</Button></div><textarea aria-label="Export ou import JSON des réclamations" className="min-h-28 w-full rounded-md border bg-background p-2 font-mono text-xs" value={transferText} onChange={event => setTransferText(event.target.value)} placeholder="L’export JSON apparaît ici. Sur un autre appareil, colle un export puis importe-le."/><div className="flex flex-wrap items-center gap-2"><Button type="button" variant="outline" size="sm" onClick={importStore} disabled={!transferText.trim()}>Importer et fusionner</Button><span role="status" className="text-xs text-muted-foreground">{notice}</span></div></div>
    <p className="text-xs text-muted-foreground">Données conservées dans le stockage local de ce navigateur uniquement. Pas de synchronisation automatique avec le client ou le partenaire, ni de téléversement de pièces jointes. Export JSON manuel recommandé pour sauvegarder ou transférer les dossiers ; protège ce fichier car il peut contenir des informations personnelles. Les réponses et décisions doivent être communiquées séparément aux personnes concernées.</p>
  </section>;
}
