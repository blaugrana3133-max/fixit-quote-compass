import { useEffect, useMemo, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { CalendarClock, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getAppointmentDashboard, manageRepairAppointment, saveAppointmentAvailability } from '@/lib/appointment.functions';
import { appointmentDateKeyInTimeZone, formatAppointmentDateKey, formatAppointmentDateTime, getAppointmentWeekKeys } from '@/lib/appointment-scheduling';
import type { WeeklyAvailability } from '@/lib/appointment-scheduling';

const DAYS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const DEFAULT_AVAILABILITY: WeeklyAvailability[] = DAYS.map((_, weekday) => ({ weekday, start: '09:00', end: '18:00', enabled: weekday < 5 }));
const FILTERS = [{ value: 'all', label: 'Tous' }, { value: 'requested', label: 'À confirmer' }, { value: 'confirmed', label: 'Confirmés' }, { value: 'declined', label: 'Refusés' }, { value: 'cancelled', label: 'Annulés' }] as const;
type SharedAppointment = { id: string; interventionId: string; startsAt: string; durationMinutes: number; status: 'requested'|'confirmed'|'declined'|'cancelled'; note: string; createdAt: string };
type Dashboard = { timezone: string; availability: WeeklyAvailability[]; appointments: SharedAppointment[] };
export function AppointmentPlanner({ interventionIds }: { interventionIds: string[] }) {
  const load = useServerFn(getAppointmentDashboard);
  const save = useServerFn(saveAppointmentAvailability);
  const manage = useServerFn(manageRepairAppointment);
  const [dashboard,setDashboard] = useState<Dashboard>({ timezone: 'Europe/Paris', availability: DEFAULT_AVAILABILITY, appointments: [] });
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [availability,setAvailability] = useState<WeeklyAvailability[]>(DEFAULT_AVAILABILITY);
  const [statusFilter,setStatusFilter] = useState<(typeof FILTERS)[number]['value']>('all');
  const [weekOffset,setWeekOffset] = useState(0);
  async function refresh() {
    setLoading(true);
    try {
      const result = await load({ data: { interventionId: null } });
      const next = { timezone: result.timezone, availability: result.availability, appointments: result.appointments };
      setDashboard(next);
      setAvailability(next.availability.length ? next.availability : DEFAULT_AVAILABILITY);
      setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Planning indisponible.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);
  async function persistAvailability() {
    setBusy(true); setError(''); setNotice('');
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || dashboard.timezone;
      await save({ data: { timezone, rows: availability } });
      setNotice('Disponibilités enregistrées et partagées avec vos clients.');
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Enregistrement impossible.'); }
    finally { setBusy(false); }
  }
  async function update(id: string, action: 'confirm'|'decline'|'cancel') {
    setBusy(true); setError(''); setNotice('');
    try {
      await manage({ data: { id, action } });
      setNotice(action === 'confirm' ? 'Rendez-vous confirmé.' : action === 'decline' ? 'Demande refusée.' : 'Rendez-vous annulé.');
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Action impossible.'); }
    finally { setBusy(false); }
  }
  const weekDays = useMemo(() => getAppointmentWeekKeys(dashboard.timezone, new Date(), weekOffset), [dashboard.timezone, weekOffset]);
  const appointmentsByDay = useMemo(() => {
    const result = new Map<string, SharedAppointment[]>();
    for (const item of dashboard.appointments) {
      if (statusFilter !== 'all' && item.status !== statusFilter) continue;
      const key = appointmentDateKeyInTimeZone(item.startsAt, dashboard.timezone);
      result.set(key, [...(result.get(key) ?? []), item]);
    }
    for (const items of result.values()) items.sort((a,b) => a.startsAt.localeCompare(b.startsAt));
    return result;
  }, [dashboard.appointments, dashboard.timezone, statusFilter]);
  const statusLabel = (status: SharedAppointment['status']) => ({ requested: 'En attente', confirmed: 'Confirmé', declined: 'Refusé', cancelled: 'Annulé' })[status];
  return <section className="space-y-5 rounded-xl border p-5" aria-labelledby="appointment-planner-title">
    <div className="flex items-center gap-3"><CalendarClock className="text-primary"/><div><h2 id="appointment-planner-title" className="text-xl font-semibold">Planning des rendez-vous</h2><p className="text-sm text-muted-foreground">Vos clients peuvent demander un créneau selon vos disponibilités.</p></div></div>
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">Planning synchronisé avec RepairNow : les demandes et confirmations sont enregistrées côté serveur et visibles par le client concerné.</div>
    {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}{notice&&<p role="status" className="text-sm text-primary">{notice}</p>}
    <div className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Mes disponibilités hebdomadaires</h3><Button type="button" size="sm" disabled={busy} onClick={()=>void persistAvailability()}>Enregistrer les disponibilités</Button></div>
      {availability.map(day=><div key={day.weekday} className="grid grid-cols-[1fr_1fr_1fr] items-center gap-2 text-sm sm:grid-cols-[1fr_1fr_1fr_auto]"><label className="flex items-center gap-2"><input type="checkbox" checked={day.enabled} onChange={e=>setAvailability(old=>old.map(x=>x.weekday===day.weekday?{...x,enabled:e.target.checked}:x))}/>{DAYS[day.weekday]}</label><Input aria-label={`${DAYS[day.weekday]} début`} type="time" value={day.start} disabled={!day.enabled} onChange={e=>setAvailability(old=>old.map(x=>x.weekday===day.weekday?{...x,start:e.target.value}:x))}/><Input aria-label={`${DAYS[day.weekday]} fin`} type="time" value={day.end} disabled={!day.enabled} onChange={e=>setAvailability(old=>old.map(x=>x.weekday===day.weekday?{...x,end:e.target.value}:x))}/></div>)}
    </div>
    <div className="space-y-3 border-t pt-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold">Agenda des rendez-vous</h3><p className="text-xs text-muted-foreground">{dashboard.appointments.length} rendez-vous au total</p></div><Button type="button" size="sm" variant="outline" disabled={loading||busy} onClick={()=>void refresh()}>Actualiser</Button></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les rendez-vous">{FILTERS.map(filter=><Button key={filter.value} type="button" size="sm" variant={statusFilter===filter.value?'default':'outline'} aria-pressed={statusFilter===filter.value} onClick={()=>setStatusFilter(filter.value)}>{filter.label}</Button>)}</div>
      <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 p-2"><Button type="button" size="sm" variant="outline" onClick={()=>setWeekOffset(value=>value-1)}>← Semaine précédente</Button><span className="text-sm font-medium">{formatAppointmentDateKey(weekDays[0],{day:'numeric',month:'short'})} – {formatAppointmentDateKey(weekDays[6],{day:'numeric',month:'short',year:'numeric'})}</span><Button type="button" size="sm" variant="outline" onClick={()=>setWeekOffset(value=>value+1)}>Semaine suivante →</Button></div>
      {loading&&<p className="text-sm text-muted-foreground">Chargement du planning…</p>}
      {!loading&&weekDays.map(key=>{const items=(appointmentsByDay.get(key)??[]);return <section key={key} className="space-y-2"><h4 className="text-sm font-semibold">{formatAppointmentDateKey(key,{weekday:'long',day:'numeric',month:'long'})}</h4>{items.length?items.map(item=><article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"><div><p className="font-medium">{formatAppointmentDateTime(item.startsAt,dashboard.timezone)} · {item.durationMinutes} min</p><p className="text-xs text-muted-foreground">Intervention {item.interventionId.slice(0,8)} · {statusLabel(item.status)}</p>{item.note&&<p className="mt-1 text-sm">Note client : {item.note}</p>}</div><div className="flex flex-wrap gap-2">{item.status==='requested'&&<><Button size="sm" disabled={busy} onClick={()=>void update(item.id,'confirm')}><CheckCircle2 className="mr-1 size-4"/>Confirmer</Button><Button size="sm" variant="outline" disabled={busy} onClick={()=>void update(item.id,'decline')}>Refuser</Button></>}{item.status==='confirmed'&&<Button size="sm" variant="outline" disabled={busy} onClick={()=>void update(item.id,'cancel')}><XCircle className="mr-1 size-4"/>Annuler</Button>}</div></article>):<p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">Aucun rendez-vous {statusFilter==='all'?'prévu': 'dans ce filtre'}.</p>}</section>;})}
      {!loading&&dashboard.appointments.length>0&&weekDays.every(day=>(appointmentsByDay.get(day)??[]).length===0)&&<p className="text-sm text-muted-foreground">Aucun rendez-vous pour cette semaine avec le filtre sélectionné.</p>}
    </div>
    <p className="text-xs text-muted-foreground">Horaires affichés dans le fuseau {dashboard.timezone}. Interventions actives prises en compte : {interventionIds.length}. Les rendez-vous restent soumis à la confirmation du réparateur.</p>
  </section>;
}
