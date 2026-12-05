import { useMemo, useState } from 'react';
import { Activity, Binary, Calculator, CircuitBoard, Gauge, ShieldCheck, Zap } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type LabTab = 'dc' | 'divider' | 'rc' | 'logic' | 'number';
const numberValue = (value: string, fallback = 0) => { const parsed = Number(value); return Number.isFinite(parsed) ? parsed : fallback; };
const fmt = (value: number, digits = 4) => Number.isFinite(value) ? value.toLocaleString('fr-FR', { maximumFractionDigits: digits }) : '—';

export function InteractiveElectronicsLab() {
  const [tab, setTab] = useState<LabTab>('dc');
  const [supply, setSupply] = useState('5');
  const [r1, setR1] = useState('1000');
  const [r2, setR2] = useState('2200');
  const [topology, setTopology] = useState<'series' | 'parallel'>('series');
  const [meter, setMeter] = useState<'voltage' | 'current' | 'resistance' | 'power'>('current');
  const [dividerSupply, setDividerSupply] = useState('5');
  const [dividerTop, setDividerTop] = useState('10000');
  const [dividerBottom, setDividerBottom] = useState('10000');
  const [capacitance, setCapacitance] = useState('100');
  const [resistance, setResistance] = useState('10000');
  const [logicA, setLogicA] = useState(false);
  const [logicB, setLogicB] = useState(true);
  const [gate, setGate] = useState<'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR'>('AND');
  const [decimal, setDecimal] = useState('42');
  const [hexInput, setHexInput] = useState('2A');

  const dc = useMemo(() => {
    const u = numberValue(supply, NaN), a = numberValue(r1, NaN), b = numberValue(r2, NaN);
    if (!(u >= 0 && a > 0 && b > 0)) return null;
    const equivalent = topology === 'series' ? a + b : (a * b) / (a + b);
    const current = u / equivalent;
    const totalPower = u * current;
    const voltage1 = topology === 'series' ? current * a : u;
    const voltage2 = topology === 'series' ? current * b : u;
    return { equivalent, current, totalPower, voltage1, voltage2, power1: current * current * a, power2: current * current * b };
  }, [supply, r1, r2, topology]);
  const divider = useMemo(() => {
    const u = numberValue(dividerSupply, NaN), a = numberValue(dividerTop, NaN), b = numberValue(dividerBottom, NaN);
    return u >= 0 && a > 0 && b > 0 ? { out: u * b / (a + b), current: u / (a + b), total: a + b } : null;
  }, [dividerSupply, dividerTop, dividerBottom]);
  const rc = useMemo(() => {
    const c = numberValue(capacitance, NaN), r = numberValue(resistance, NaN);
    if (!(c > 0 && r > 0)) return null;
    const tau = r * c * 1e-6;
    return { tau, t95: -Math.log(0.05) * tau, t99: -Math.log(0.01) * tau };
  }, [capacitance, resistance]);
  const logicResult = gate === 'AND' ? logicA && logicB : gate === 'OR' ? logicA || logicB : gate === 'XOR' ? logicA !== logicB : gate === 'NAND' ? !(logicA && logicB) : !(logicA || logicB);
  const decimalNumber = Number(decimal);
  const parsedHex = /^[0-9a-f]+$/i.test(hexInput.trim()) ? Number.parseInt(hexInput.trim(), 16) : NaN;
  const tabs: { id: LabTab; label: string; icon: typeof Zap }[] = [
    { id: 'dc', label: 'Circuit CC', icon: CircuitBoard }, { id: 'divider', label: 'Diviseur', icon: Zap }, { id: 'rc', label: 'Circuit RC', icon: Activity }, { id: 'logic', label: 'Logique', icon: Binary }, { id: 'number', label: 'Bases', icon: Calculator },
  ];
  const metric = (label: string, value: string, detail?: string) => <div className="rounded-lg bg-muted/50 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-lg font-bold tabular-nums">{value}</p>{detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}</div>;

  return <section className="space-y-5 rounded-2xl border bg-card p-5" aria-labelledby="interactive-lab-title">
    <div className="flex items-start gap-3"><div className="rounded-xl bg-primary/10 p-3"><Gauge className="size-6 text-primary"/></div><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Laboratoire virtuel · V105</p><h2 id="interactive-lab-title" className="text-2xl font-bold">Banc de simulation électronique</h2><p className="mt-1 text-sm text-muted-foreground">Expérimentez sur des modèles mathématiques idéalisés : circuits résistifs continus, diviseur, réponse RC, logique et conversions numériques.</p></div></div>
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Simulateurs"><>{tabs.map(({ id, label, icon: Icon }) => <Button key={id} type="button" size="sm" variant={tab === id ? 'default' : 'outline'} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}><Icon className="mr-1.5 size-4"/>{label}</Button>)}</></div>

    {tab === 'dc' && <div className="space-y-4" role="tabpanel"><div><h3 className="font-semibold">Circuit résistif continu à deux résistances</h3><p className="text-sm text-muted-foreground">Comparez les associations série et parallèle dans un modèle idéal.</p></div><div className="grid gap-3 sm:grid-cols-3"><label className="space-y-1 text-sm">Source théorique (V)<Input inputMode="decimal" value={supply} onChange={e => setSupply(e.target.value)}/></label><label className="space-y-1 text-sm">Résistance R1 (Ω)<Input inputMode="decimal" value={r1} onChange={e => setR1(e.target.value)}/></label><label className="space-y-1 text-sm">Résistance R2 (Ω)<Input inputMode="decimal" value={r2} onChange={e => setR2(e.target.value)}/></label></div><div className="flex flex-wrap items-center gap-2"><span className="text-sm font-medium">Association :</span><Button size="sm" type="button" variant={topology === 'series' ? 'default' : 'outline'} onClick={() => setTopology('series')}>Série</Button><Button size="sm" type="button" variant={topology === 'parallel' ? 'default' : 'outline'} onClick={() => setTopology('parallel')}>Parallèle</Button><label className="ml-auto flex items-center gap-2 text-sm">Instrument virtuel<select className="rounded-md border bg-background px-2 py-2" value={meter} onChange={e => setMeter(e.target.value as typeof meter)}><option value="current">Courant total</option><option value="voltage">Tension R1 / R2</option><option value="resistance">Résistance équivalente</option><option value="power">Puissance totale</option></select></label></div>{dc ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{metric('Résistance équivalente', `${fmt(dc.equivalent)} Ω`)}{metric('Courant total', `${fmt(dc.current * 1000)} mA`)}{metric('Tension R1 / R2', `${fmt(dc.voltage1)} V / ${fmt(dc.voltage2)} V`)}{metric('Puissance totale', `${fmt(dc.totalPower * 1000)} mW`)}</div> : <p className="rounded-lg border border-destructive/40 p-3 text-sm">Saisissez une tension positive ou nulle et deux résistances strictement positives.</p>}<p className="text-xs text-muted-foreground" aria-live="polite">Lecture de l'instrument : {dc ? meter === 'current' ? `${fmt(dc.current * 1000)} mA` : meter === 'voltage' ? `${fmt(dc.voltage1)} V sur R1 · ${fmt(dc.voltage2)} V sur R2` : meter === 'resistance' ? `${fmt(dc.equivalent)} Ω` : `${fmt(dc.totalPower)} W` : 'valeurs non valides'} · Modèle idéal, sans tolérance ni résistance interne.</p></div>}

    {tab === 'divider' && <div className="space-y-4" role="tabpanel"><div><h3 className="font-semibold">Diviseur de tension non chargé</h3><p className="text-sm text-muted-foreground">Le résultat suppose une sortie non chargée et des résistances idéales.</p></div><div className="grid gap-3 sm:grid-cols-3"><label className="space-y-1 text-sm">Entrée (V)<Input inputMode="decimal" value={dividerSupply} onChange={e => setDividerSupply(e.target.value)}/></label><label className="space-y-1 text-sm">R haute (Ω)<Input inputMode="decimal" value={dividerTop} onChange={e => setDividerTop(e.target.value)}/></label><label className="space-y-1 text-sm">R basse (Ω)<Input inputMode="decimal" value={dividerBottom} onChange={e => setDividerBottom(e.target.value)}/></label></div>{divider ? <div className="grid gap-3 sm:grid-cols-3">{metric('Tension de sortie théorique', `${fmt(divider.out)} V`)}{metric('Courant dans la chaîne', `${fmt(divider.current * 1000)} mA`)}{metric('Résistance totale', `${fmt(divider.total)} Ω`)}</div> : <p className="text-sm text-destructive">Valeurs invalides : résistances strictement positives requises.</p>}<p className="text-xs text-muted-foreground">Une charge connectée à la sortie modifie le rapport de division. Ce modèle ne simule pas cette charge.</p></div>}

    {tab === 'rc' && <div className="space-y-4" role="tabpanel"><div><h3 className="font-semibold">Constante de temps d'un circuit RC</h3><p className="text-sm text-muted-foreground">Modèle théorique de charge/décharge d'un condensateur idéal via une résistance.</p></div><div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1 text-sm">Résistance (Ω)<Input inputMode="decimal" value={resistance} onChange={e => setResistance(e.target.value)}/></label><label className="space-y-1 text-sm">Capacité (µF)<Input inputMode="decimal" value={capacitance} onChange={e => setCapacitance(e.target.value)}/></label></div>{rc ? <div className="grid gap-3 sm:grid-cols-3">{metric('Constante τ = R × C', `${fmt(rc.tau * 1000)} ms`)}{metric('Temps vers ~95 %', `${fmt(rc.t95 * 1000)} ms`, 'Environ 3 constantes de temps')}{metric('Temps vers ~99 %', `${fmt(rc.t99 * 1000)} ms`, 'Environ 4,6 constantes de temps')}</div> : <p className="text-sm text-destructive">La résistance et la capacité doivent être strictement positives.</p>}<p className="text-xs text-muted-foreground">Le comportement réel dépend notamment des tolérances, fuites, ESR, charge et conditions initiales.</p></div>}

    {tab === 'logic' && <div className="space-y-4" role="tabpanel"><div><h3 className="font-semibold">Table de vérité interactive</h3><p className="text-sm text-muted-foreground">Choisissez une porte logique et deux entrées binaires.</p></div><div className="flex flex-wrap gap-3"><label className="flex items-center gap-2 text-sm">Porte<select className="rounded-md border bg-background px-3 py-2" value={gate} onChange={e => setGate(e.target.value as typeof gate)}>{(['AND','OR','XOR','NAND','NOR'] as const).map(item => <option key={item}>{item}</option>)}</select></label><label className="flex items-center gap-2 text-sm">Entrée A<input type="checkbox" checked={logicA} onChange={e => setLogicA(e.target.checked)}/><strong>{Number(logicA)}</strong></label><label className="flex items-center gap-2 text-sm">Entrée B<input type="checkbox" checked={logicB} onChange={e => setLogicB(e.target.checked)}/><strong>{Number(logicB)}</strong></label></div><div className="grid grid-cols-3 gap-3">{metric('Entrée A', String(Number(logicA)))}{metric('Entrée B', String(Number(logicB)))}{metric(`Sortie ${gate}`, String(Number(logicResult)))}</div><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="p-2">A</th><th className="p-2">B</th><th className="p-2">{gate}</th></tr></thead><tbody>{[false,true].flatMap(a => [false,true].map(b => { const out = gate === 'AND' ? a&&b : gate === 'OR' ? a||b : gate === 'XOR' ? a!==b : gate === 'NAND' ? !(a&&b) : !(a||b); return <tr key={`${Number(a)}${Number(b)}`} className="border-b"><td className="p-2">{Number(a)}</td><td className="p-2">{Number(b)}</td><td className="p-2 font-semibold">{Number(out)}</td></tr>; }))}</tbody></table></div></div>}

    {tab === 'number' && <div className="space-y-4" role="tabpanel"><div><h3 className="font-semibold">Convertisseur décimal / hexadécimal / binaire</h3><p className="text-sm text-muted-foreground">Conversions entières non signées, limitées à des valeurs sûres pour JavaScript.</p></div><div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1 text-sm">Nombre décimal<Input inputMode="numeric" value={decimal} onChange={e => setDecimal(e.target.value)}/></label><label className="space-y-1 text-sm">Nombre hexadécimal<Input value={hexInput} onChange={e => setHexInput(e.target.value.toUpperCase())}/></label></div><div className="grid gap-3 sm:grid-cols-3">{metric('Décimal → hexadécimal', Number.isSafeInteger(decimalNumber) && decimalNumber >= 0 ? `0x${decimalNumber.toString(16).toUpperCase()}` : 'Valeur invalide')}{metric('Décimal → binaire', Number.isSafeInteger(decimalNumber) && decimalNumber >= 0 ? `${decimalNumber.toString(2)}₂` : 'Valeur invalide')}{metric('Hexadécimal → décimal', Number.isSafeInteger(parsedHex) ? String(parsedHex) : 'Valeur invalide')}</div><Button type="button" variant="outline" size="sm" onClick={() => { setDecimal('42'); setHexInput('2A'); }}>Réinitialiser l'exemple</Button></div>}

    <div className="rounded-lg border border-dashed p-3 text-xs leading-5 text-muted-foreground"><p className="flex items-center gap-2 font-semibold text-foreground"><ShieldCheck className="size-4"/> Limites et sécurité</p><p className="mt-1">Banc logiciel uniquement : aucun appareil, capteur, port USB, multimètre physique ou circuit réel n'est connecté. Les simulations sont des modèles pédagogiques idéalisés et ne valident ni une réparation ni un dimensionnement réel. Ne pas reproduire ces modèles sur secteur, alimentation ouverte, condensateur chargé ou batterie endommagée. Toute intervention physique exige compétence, matériel adapté, documentation constructeur et procédures de sécurité.</p></div>
  </section>;
}
