import { useEffect, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getAppointmentDashboard, manageRepairAppointment, requestRepairAppointment } from '@/lib/appointment.functions';
import { formatAppointmentDateTime } from '@/lib/appointment-scheduling';
import type { WeeklyAvailability } from '@/lib/appointment-scheduling';

const DAYS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
type SharedAppointment = { id: string; interventionId: string; startsAt: string; durationMinutes: number; status: 'requested'|'confirmed'|'declined'|'cancelled'; note: string; createdAt: string };
export function ClientAppointmentBooking({ interventionId }: { interventionId: string }) {
  const load = useServerFn(getAppointmentDashboard);
  const request = useServerFn(requestRepairAppointment);
  const manage = useServerFn(manageRepairAppointment);
  const [availability,setAvailability] = useState<WeeklyAvailability[]>([]);
  const [timezone,setTimezone] = useState('Europe/Paris');
  const [appointments,setAppointments] = useState<SharedAppointment[]>([]);
  const [startsAt,setStartsAt] = useState('');
  const [durationMinutes,setDurationMinutes] = useState('60');
  const [note,setNote] = useState('');
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  async function refresh() {
    setLoading(true);
    try { const result=await load({data:{interventionId}}); setAvailability(result.availability as WeeklyAvailability[]); setTimezone(result.timezone); setAppointments(result.appointments); setError(''); }
    catch(e) { setError(e instanceof Error?e.message:'Planning indisponible.'); }
    finally { setLoading(false); }
  }
  useEffect(()=>{void refresh();},[interventionId]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      if(!startsAt) throw new Error('Choisissez une date et une heure.');
      await request({data:{interventionId,startsAt:new Date(startsAt).toISOString(),durationMinutes:Number(durationMinutes),note}});
      setStartsAt(''); setNote(''); setNotice('Votre demande de rendez-vous a été envoyée au réparateur.'); await refresh();
    } catch(e) { setError(e instanceof Error?e.message:'Demande impossible.'); }
    finally { setBusy(false); }
  }
  async function cancel(id:string) {
    setBusy(true);setError('');setNotice('');
    try { await manage({data:{id,action:'cancel'}});setNotice('Votre demande a été annulée.');await refresh(); }
    catch(e) {setError(e instanceof Error?e.message:'Annulation impossible.');}
    finally {setBusy(false);}
  }
  const selectedInstant = startsAt && Number.isFinite(new Date(startsAt).getTime()) ? new Date(startsAt).toISOString() : '';
  const statusLabel = (status:SharedAppointment['status']) => ({requested:'En attente de confirmation',confirmed:'Confirmé',declined:'Refusé',cancelled:'Annulé'})[status];
  return <section className="space-y-4 rounded-xl border p-4" aria-label="Prendre rendez-vous avec le réparateur">
    <div className="flex items-center gap-2"><CalendarClock className="text-primary"/><h3 className="font-semibold">Rendez-vous avec le réparateur</h3></div>
    {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}{notice&&<p role="status" className="text-sm text-primary">{notice}</p>}
    <div className="rounded-lg bg-muted/50 p-3 text-sm"><p className="font-medium">Créneaux habituels · {timezone}</p>{availability.length?availability.filter(day=>day.enabled).sort((a,b)=>a.weekday-b.weekday).map(day=><p key={day.weekday}>{DAYS[day.weekday]} : {day.start} – {day.end}</p>):<p className="text-muted-foreground">Le réparateur n’a pas encore publié ses disponibilités. La demande de rendez-vous sera disponible dès leur enregistrement.</p>}</div>
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2"><label className="space-y-1 text-sm">Date et heure souhaitées (votre heure locale)<Input required type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)}/></label><label className="space-y-1 text-sm">Durée souhaitée<Input required type="number" min="15" max="480" step="15" value={durationMinutes} onChange={e=>setDurationMinutes(e.target.value)}/></label><p className="text-xs text-muted-foreground sm:col-span-2">Votre choix correspond à {timezone} chez le réparateur : {selectedInstant ? formatAppointmentDateTime(selectedInstant,timezone) : "choisissez une date pour voir l’heure correspondante"}.</p><label className="space-y-1 text-sm sm:col-span-2">Précision (facultatif)<Textarea maxLength={500} value={note} onChange={e=>setNote(e.target.value)} placeholder="Ex. : disponible uniquement le matin…"/></label><Button type="submit" disabled={busy||loading||!availability.some(day=>day.enabled)} className="sm:col-span-2">Envoyer ma demande de rendez-vous</Button></form>
    <div className="space-y-2 border-t pt-3"><div className="flex items-center justify-between gap-2"><h4 className="text-sm font-semibold">Mes rendez-vous</h4><Button type="button" size="sm" variant="outline" disabled={busy||loading} onClick={()=>void refresh()}>Actualiser</Button></div>{loading&&<p className="text-sm text-muted-foreground">Chargement…</p>}{!loading&&!appointments.length&&<p className="text-sm text-muted-foreground">Aucun rendez-vous demandé.</p>}{appointments.map(item=><article key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"><div><p className="text-sm font-medium">{formatAppointmentDateTime(item.startsAt,timezone)} · {item.durationMinutes} min</p><p className="text-xs text-muted-foreground">{statusLabel(item.status)}</p>{item.note&&<p className="text-xs">{item.note}</p>}</div>{(item.status==='requested'||(item.status==='confirmed'&&new Date(item.startsAt).getTime()>Date.now()))&&<Button type="button" size="sm" variant="outline" disabled={busy} onClick={()=>void cancel(item.id)}>Annuler</Button>}</article>)}</div>
    {!availability.some(day=>day.enabled)&&!loading&&<p className="text-sm text-muted-foreground">Le réparateur n’a pas encore enregistré de créneaux. Vous pourrez envoyer une demande dès que ses disponibilités seront publiées.</p>}
    <p className="text-xs text-muted-foreground">Votre demande n’est définitive qu’après confirmation par le réparateur. Les disponibilités et rendez-vous sont exprimés dans le fuseau du réparateur ({timezone}); la date saisie est automatiquement convertie depuis votre heure locale. Les créneaux occupés ou hors disponibilités sont refusés automatiquement.</p>
  </section>;
}
