import { useState, type Dispatch, type SetStateAction } from 'react';
import { ClipboardCheck, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildGuidedDiagnosticSummary, CONNECTION_CHECKS, CONNECTION_TYPES, DIAGNOSTIC_ACTIONS, DIAGNOSTIC_FOLLOW_UP, toggleDiagnosticAction } from '@/lib/diagnostic-intake';

const symptomOptions = ['Ne s’allume plus', 'Ne charge plus', 'Écran cassé ou noir', 'Très lent ou se bloque', 'Surchauffe', 'Bruit inhabituel', 'Problème de connexion', 'Autre symptôme'];
const contextOptions = ['Après une chute ou un choc', 'Après un contact avec un liquide', 'Après une mise à jour', 'Sans événement particulier', 'Je ne sais pas'];

const safeGuidance: Record<string, string> = {
  'Ne s’allume plus': 'Notez les voyants, vibrations ou sons éventuels. Évitez les essais répétés si l’appareil chauffe ou a subi un choc.',
  'Ne charge plus': 'Si l’appareil ou le connecteur est humide, endommagé ou anormalement chaud, ne le branchez pas. Sinon, indiquez au réparateur les accessoires compatibles déjà testés.',
  'Écran cassé ou noir': 'Évitez d’appuyer sur la dalle et manipulez l’appareil avec précaution si le verre est fissuré.',
  'Très lent ou se bloque': 'Précisez si le problème touche tout l’appareil ou une seule application, et s’il est apparu après une mise à jour.',
  'Surchauffe': 'Cessez l’utilisation et débranchez l’appareil si cela peut être fait sans risque. Ne le rechargez pas tant qu’il reste anormalement chaud.',
  'Bruit inhabituel': 'Précisez quand le bruit apparaît et s’il s’accompagne de vibrations, de chaleur ou d’un choc récent.',
  'Problème de connexion': 'Indiquez le type de connexion concerné et si le problème apparaît sur un seul réseau ou plusieurs.',
  'Autre symptôme': 'Décrivez le comportement observé, sa fréquence et les circonstances de son apparition.',
};

export function GuidedDiagnostic({ onApply }: { onApply: (text: string) => void }) {
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [since, setSince] = useState('Aujourd’hui');
  const [context, setContext] = useState('');
  const [actions, setActions] = useState<string[]>([]);
  const [observation, setObservation] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [details, setDetails] = useState('');
  const [connectionType, setConnectionType] = useState('');
  const [usageImpact, setUsageImpact] = useState('');
  const [frequency, setFrequency] = useState('');
  const [applied, setApplied] = useState(false);
  function toggle(value: string, setter: Dispatch<SetStateAction<string[]>>) {
    setter(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value]);
    setApplied(false);
  }
  function apply() {
    onApply(buildGuidedDiagnosticSummary({ symptoms, since, context, actions, observation, errorCode, details, connectionType: symptoms.includes('Problème de connexion') ? connectionType : '', usageImpact, frequency }));
    setApplied(true);
  }
  const followUp = symptoms.map(symptom => DIAGNOSTIC_FOLLOW_UP[symptom]).filter(Boolean);
  const guidance = symptoms.map(symptom => ({ symptom, advice: safeGuidance[symptom] })).filter(item => item.advice);
  return <section className="space-y-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
    <div><h3 className="flex items-center gap-2 font-semibold"><ClipboardCheck className="size-5 text-primary"/> Diagnostic guidé</h3><p className="mt-1 text-sm text-muted-foreground">Quelques questions pour décrire la panne plus précisément. Ce questionnaire ne remplace pas l’examen d’un technicien.</p></div>
    <fieldset><legend className="mb-2 text-sm font-medium">Que constatez-vous ?</legend><div className="flex flex-wrap gap-2">{symptomOptions.map(option=><button key={option} type="button" aria-pressed={symptoms.includes(option)} onClick={()=>toggle(option,setSymptoms)} className={`rounded-full border px-3 py-2 text-sm transition-colors ${symptoms.includes(option)?'border-primary bg-primary text-primary-foreground':'bg-background hover:border-primary/50'}`}>{option}</button>)}</div></fieldset>
    {symptoms.includes('Problème de connexion') && <div className="space-y-2 rounded-lg border bg-background/70 p-3"><label className="block space-y-1 text-sm font-medium">Quelle connexion est concernée ?<select className="h-11 w-full rounded-md border bg-background px-3 font-normal" value={connectionType} onChange={e=>{setConnectionType(e.target.value);setApplied(false);}}><option value="">Choisir (facultatif)</option>{CONNECTION_TYPES.map(type=><option key={type}>{type}</option>)}</select></label>{connectionType && <><p className="text-sm font-medium">Contrôles simples à consigner</p><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{CONNECTION_CHECKS[connectionType as keyof typeof CONNECTION_CHECKS].map(check=><li key={check}>{check}</li>)}</ul><p className="text-xs text-muted-foreground">Ne communiquez aucun mot de passe, code de validation ou identifiant opérateur au réparateur.</p></>}</div>}
    {followUp.length > 0 && <div className="space-y-2 rounded-lg border bg-background/70 p-3"><p className="text-sm font-medium">Précisions utiles selon le symptôme</p><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{followUp.map(question=><li key={question}>{question}</li>)}</ul><label className="block space-y-1 text-sm font-medium">Votre observation<input className="h-10 w-full rounded-md border bg-background px-3 font-normal" maxLength={300} value={observation} onChange={e=>{setObservation(e.target.value);setApplied(false);}} placeholder="Décrivez ce que vous constatez…" /></label></div>}
    {context === 'Après un contact avec un liquide' && <aside className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm" role="note"><span className="font-semibold">Contact avec un liquide :</span> ne branchez pas l’appareil et ne tentez pas de le recharger. Éteignez-le si cela peut être fait sans risque et confiez-le à un professionnel. N’utilisez pas de source de chaleur.</aside>}
    {guidance.length > 0 && <aside className="space-y-2 rounded-lg border border-primary/20 bg-background/70 p-3" aria-label="Conseils de prudence adaptés aux symptômes"><p className="text-sm font-medium">Conseils de prudence selon vos symptômes</p>{guidance.map(item => <p key={item.symptom} className="text-sm text-muted-foreground"><span className="font-medium text-foreground">{item.symptom} :</span> {item.advice}</p>)}<p className="text-xs text-muted-foreground">Ces conseils ne constituent pas un diagnostic ni une consigne de réparation.</p></aside>}
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1 text-sm font-medium">Quel est l’impact sur votre utilisation ?
        <select className="h-11 w-full rounded-md border bg-background px-3 font-normal" value={usageImpact} onChange={e=>{setUsageImpact(e.target.value);setApplied(false);}}><option value="">Choisir (facultatif)</option><option>L’appareil est inutilisable</option><option>Une fonction importante ne marche plus</option><option>L’appareil fonctionne, mais avec gêne</option><option>Problème occasionnel ou mineur</option></select>
      </label>
      <label className="space-y-1 text-sm font-medium">À quelle fréquence le problème apparaît-il ?
        <select className="h-11 w-full rounded-md border bg-background px-3 font-normal" value={frequency} onChange={e=>{setFrequency(e.target.value);setApplied(false);}}><option value="">Choisir (facultatif)</option><option>En permanence</option><option>Plusieurs fois par jour</option><option>De temps en temps</option><option>Une seule fois</option><option>Je ne sais pas</option></select>
      </label>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1 text-sm font-medium">Depuis quand ?
        <select className="h-11 w-full rounded-md border bg-background px-3 font-normal" value={since} onChange={e=>{setSince(e.target.value);setApplied(false);}}><option>Aujourd’hui</option><option>Depuis quelques jours</option><option>Depuis plusieurs semaines</option><option>Depuis plusieurs mois</option><option>Depuis une chute / un incident</option><option>Je ne sais pas</option></select>
      </label>
      <label className="space-y-1 text-sm font-medium">Que s’est-il passé avant ?
        <select className="h-11 w-full rounded-md border bg-background px-3 font-normal" value={context} onChange={e=>{setContext(e.target.value);setApplied(false);}}><option value="">Choisir (facultatif)</option>{contextOptions.map(option=><option key={option}>{option}</option>)}</select>
      </label>
    </div>
    <fieldset className="space-y-2"><legend className="text-sm font-medium">Qu’avez-vous déjà essayé ? (facultatif)</legend><div className="grid gap-2 sm:grid-cols-2">{DIAGNOSTIC_ACTIONS.map(action=><label key={action} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-primary" checked={actions.includes(action)} onChange={()=>{setActions(current=>toggleDiagnosticAction(current,action));setApplied(false);}}/><span>{action}</span></label>)}</div></fieldset>
    <label className="block space-y-1 text-sm font-medium">Message ou code d’erreur (facultatif)
      <input className="h-11 w-full rounded-md border bg-background px-3 font-normal" maxLength={100} value={errorCode} onChange={e=>{setErrorCode(e.target.value);setApplied(false);}} placeholder="Ex. : code affiché à l’écran" />
    </label>
    <label className="block space-y-1 text-sm font-medium">Autres précisions (facultatif)
      <textarea className="min-h-20 w-full rounded-md border bg-background p-3 font-normal" maxLength={500} value={details} onChange={e=>{setDetails(e.target.value);setApplied(false);}} placeholder="Ex. : le voyant clignote, l’appareil redémarre tout seul…"/>
    </label>
    <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs leading-5 text-muted-foreground"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600"/> En cas de batterie gonflée, fumée, odeur de brûlé, liquide sur un appareil branché ou chaleur anormale, cessez de l’utiliser. Ne l’ouvrez pas et ne le rechargez pas.</div>
    <div className="flex flex-wrap items-center gap-3"><Button type="button" variant="outline" size="sm" onClick={apply}>Ajouter le résumé à ma description</Button>{applied&&<span className="text-sm font-medium text-primary" role="status">Résumé ajouté. Vous pouvez le modifier ci-dessous.</span>}</div>
  </section>;
}
