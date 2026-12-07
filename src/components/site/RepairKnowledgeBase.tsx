import { useDeferredValue, useMemo, useState, type ReactNode } from 'react';
import { BookOpen, Search, ShieldAlert, ClipboardList, Stethoscope, ExternalLink, ClipboardCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { searchKnowledge, knowledgeCategories, knowledgeQuiz, scoreKnowledgeQuiz, knowledgeCaseStudies, scoreKnowledgeCaseStudies, type KnowledgeCategory } from '@/lib/repair-knowledge';
import { Button } from '@/components/ui/button';
import { buildExpertTriage, triageScenarios, type TriageScenarioId } from '@/lib/expert-triage';
import { manufacturerRepairResources, modelReferenceChecklist } from '@/lib/model-service-reference';
import { assessPartCompatibility, compatibilitySources, partCompatibilityEvidence, type PartCompatibilityEvidence, type PartCompatibilityRecord } from '@/lib/part-compatibility';
import { CATEGORIES } from '@/lib/catalog';
import { PARTS_BY_CATEGORY } from '@/lib/brand-parts-catalog';
import { assessDetailedFitment, createFitmentExport, EMPTY_DETAILED_FITMENT, FITMENT_CHECKS, FITMENT_RESEARCH_SOURCES, FITMENT_SOURCE_TYPES, PART_IDENTIFIER_PROFILES, PART_SOURCE_CATALOGS, VERIFIED_PART_SOURCE_COVERAGE, reviewDetailedFitment, getFitmentSourceAuthority, searchPartSourceCoverage, type DetailedPartFitmentRecord, type FitmentEvidence, type FitmentSourceType } from '@/lib/part-fitment-registry';
import { repairQualityCheckGroups, repairQualityChecks, summarizeQualityControl, type QualityCheckStatus } from '@/lib/repair-quality-control';
import { assessBatterySafety, batterySafetySources, batteryWarningSigns, type BatteryWarningSign } from '@/lib/battery-safety';

const categoryLabels: Record<KnowledgeCategory, string> = {
  diagnostic: 'Diagnostic', power: 'Alimentation', charging: 'Charge', display: 'Écran et tactile',
  liquid: 'Liquides', battery: 'Batterie et chaleur', software: 'Logiciel', connectivity: 'Réseaux',
  quality: 'Qualité et devis', data: 'Données et confidentialité', electricity: 'Électricité — TBT, BT et HT', mathematics: 'Mathématiques — fondamentales à avancées',
};

export function RepairKnowledgeBase({ locale = 'fr' }: { locale?: 'fr' | 'en' }) {
  const fr = locale === 'fr';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<KnowledgeCategory | 'all'>('all');
  const [expanded, setExpanded] = useState('methodical-triage');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [caseAnswers, setCaseAnswers] = useState<Record<string, string>>({});
  const [casesSubmitted, setCasesSubmitted] = useState(false);
  const [triageScenario, setTriageScenario] = useState<TriageScenarioId>('charging');
  const [triageObservations, setTriageObservations] = useState<string[]>([]);
  const [modelBrand, setModelBrand] = useState('');
  const [modelName, setModelName] = useState('');
  const [modelCode, setModelCode] = useState('');
  const [modelRegion, setModelRegion] = useState('');
  const [manualRevision, setManualRevision] = useState('');
  const [verifiedItems, setVerifiedItems] = useState<string[]>([]);
  const [partRecord, setPartRecord] = useState<PartCompatibilityRecord>({ brand: '', model: '', modelCode: '', variant: '', partType: '', partNumber: '', supplier: '', sourceUrl: '', evidence: '' });
  const [coverageQuery, setCoverageQuery] = useState('');
  const [fitmentRecord, setFitmentRecord] = useState<DetailedPartFitmentRecord>({ ...EMPTY_DETAILED_FITMENT, checks: { ...EMPTY_DETAILED_FITMENT.checks } });
  const [qualityStatuses, setQualityStatuses] = useState<Record<string, QualityCheckStatus>>({});
  const [qualityNotes, setQualityNotes] = useState<Record<string, string>>({});
  const [batterySigns, setBatterySigns] = useState<BatteryWarningSign[]>([]);
  const qualitySummary = useMemo(() => summarizeQualityControl(qualityStatuses, qualityNotes), [qualityStatuses, qualityNotes]);
  const batterySafetyLevel = useMemo(() => assessBatterySafety(batterySigns), [batterySigns]);
  const partAssessment = useMemo(() => assessPartCompatibility(partRecord), [partRecord]);
  const detailedFitmentStatus = useMemo(() => assessDetailedFitment(fitmentRecord), [fitmentRecord]);
  const detailedFitmentReview = useMemo(() => reviewDetailedFitment(fitmentRecord), [fitmentRecord]);
  const fitmentSourceAuthority = getFitmentSourceAuthority(fitmentRecord.sourceType);
  const coverageResults = useMemo(() => searchPartSourceCoverage(coverageQuery), [coverageQuery]);
  const triageResult = useMemo(() => buildExpertTriage(triageScenario, triageObservations), [triageScenario, triageObservations]);
  const quizScore = useMemo(() => scoreKnowledgeQuiz(answers), [answers]);
  const caseScore = useMemo(() => scoreKnowledgeCaseStudies(caseAnswers), [caseAnswers]);
  // Keep the text field responsive while the local knowledge index ranks matches.
  const deferredQuery = useDeferredValue(query);
  const articles = useMemo(() => searchKnowledge(deferredQuery, category), [deferredQuery, category]);

  return <section className="space-y-4 border-t pt-6" aria-labelledby="repair-knowledge-title">
    <div className="flex items-center gap-2"><BookOpen className="size-5 text-primary"/><h2 id="repair-knowledge-title" className="text-xl font-semibold">{fr ? 'Centre de connaissances réparation' : 'Repair knowledge centre'}</h2></div>
    <p className="text-sm text-muted-foreground">{fr ? 'Encyclopédie consultable hors ligne : réparation, électricité et mathématiques des fondamentaux aux domaines avancés.' : 'Offline reference cards: questions, non-destructive checks, stop conditions and documentation.'}</p>
    <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">
      <p className="flex items-center gap-2 font-semibold text-destructive"><ShieldAlert className="size-4"/>{fr ? 'Électricité : connaissances ≠ habilitation' : 'Electricity: knowledge is not authorization'}</p>
      <p className="mt-1 text-muted-foreground">{fr ? 'Les fiches TBT/BT/HT sont pédagogiques. Elles ne donnent aucune habilitation, autorisation d’accès, compétence pratique ou droit de manœuvre. Aucune intervention sous tension, en voisinage dangereux, sur poste HT, batterie de traction, chaîne PV ou bus de condensateurs ne doit être entreprise sur la base de RepairNow. Respectez le Code du travail, les normes applicables, l’exploitant et les procédures constructeur.' : 'TBT/LV/HV cards are educational only. They grant no authorization, access, practical competence or switching rights. Do not perform live work or work near hazardous energized parts, HV substations, traction batteries, PV strings or capacitor buses based on RepairNow. Follow applicable law, standards, site operator and manufacturer procedures.'}</p>
    </div>
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm" role="note">
      <p className="flex items-center gap-2 font-semibold"><ShieldAlert className="size-4"/>{fr ? 'Priorité à la sécurité' : 'Safety first'}</p>
      <p className="mt-1 text-muted-foreground">{fr ? 'En cas de batterie gonflée, fumée, odeur de brûlé, chaleur anormale ou appareil humide, interrompez les essais et appliquez la procédure de sécurité de l’atelier. Ne chargez pas un appareil suspect.' : 'If a battery is swollen, smoking, smells burnt, is unusually hot, or the device is wet, stop testing and follow your workshop safety procedure. Do not charge a suspect device.'}</p>
    </div>
    <section className="space-y-4 rounded-xl border border-amber-500/30 p-4" aria-labelledby="battery-safety-triage-title">
      <div>
        <h3 id="battery-safety-triage-title" className="flex items-center gap-2 text-lg font-semibold"><ShieldAlert className="size-5 text-amber-600"/>{fr ? 'Triage de sécurité — batterie lithium-ion' : 'Safety triage — lithium-ion battery'}</h3>
        <p className="text-sm text-muted-foreground">{fr ? 'Cochez uniquement les signes réellement observés. Cet outil aide à décider d’arrêter l’intervention ; il ne certifie jamais qu’une batterie est sûre.' : 'Select only signs actually observed. This tool helps decide when to stop work; it never certifies a battery as safe.'}</p>
      </div>
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-medium">{fr ? 'Signes observés' : 'Observed warning signs'}</legend>
        {batteryWarningSigns.map(sign => {
          const labels: Record<BatteryWarningSign, [string, string]> = {
            'smoke-fire': ['Fumée ou flamme', 'Smoke or flame'],
            'hissing-projection': ['Sifflement, crépitement ou projection', 'Hissing, crackling or ejection'],
            'swelling-deformation': ['Batterie gonflée ou déformée', 'Swollen or deformed battery'],
            'puncture-crush': ['Batterie percée, écrasée ou fortement choquée', 'Punctured, crushed or heavily impacted battery'],
            leakage: ['Fuite ou résidu suspect', 'Leakage or suspicious residue'],
            'unusual-odor': ['Odeur inhabituelle', 'Unusual odor'],
            'abnormal-heat': ['Échauffement anormal', 'Abnormal heating'],
            'rapid-discharge': ['Décharge soudainement anormale', 'Sudden abnormal discharge'],
          };
          return <label key={sign.id} className="flex items-start gap-2 rounded-lg border p-3 text-sm"><input type="checkbox" className="mt-0.5" checked={batterySigns.includes(sign.id)} onChange={event => setBatterySigns(current => event.target.checked ? [...current, sign.id] : current.filter(item => item !== sign.id))}/><span>{labels[sign.id][fr ? 0 : 1]}</span></label>;
        })}
      </fieldset>
      <div className="rounded-lg border p-3" aria-live="polite" role={batterySafetyLevel === 'emergency' ? 'alert' : 'status'}>
        {batterySafetyLevel === 'emergency' ? <><p className="font-semibold text-destructive">{fr ? 'URGENCE — évacuer et alerter' : 'EMERGENCY — evacuate and alert'}</p><p className="mt-1 text-sm">{fr ? 'Ne touchez pas et ne déplacez pas la batterie. N’essayez pas de l’éteindre ni de poursuivre le démontage. Éloignez les personnes, évacuez selon les consignes du site et appelez les secours (18 ou 112 en France) depuis un endroit sûr.' : 'Do not touch or move the battery. Do not attempt to extinguish it or continue disassembly. Keep people away, evacuate according to site procedures and call emergency services (112 in the EU) from a safe place.'}</p></> : batterySafetyLevel === 'damaged-battery' ? <><p className="font-semibold text-destructive">{fr ? 'ARRÊT — batterie suspecte ou endommagée' : 'STOP — suspect or damaged battery'}</p><p className="mt-1 text-sm">{fr ? 'Interrompez la réparation et toute tentative de charge. Ne percez, ne pliez, ne comprimez et ne manipulez pas davantage la batterie. Écartez les personnes et appliquez la procédure écrite de l’atelier avec du personnel formé ; si la mise en sécurité ne peut pas être faite sans risque, ne la déplacez pas et demandez conseil aux secours ou à un spécialiste.' : 'Stop repair and all charging attempts. Do not puncture, bend, compress or further handle the battery. Keep people away and follow the workshop written procedure with trained staff; if it cannot be made safe without risk, do not move it and seek advice from emergency services or a specialist.'}</p></> : <><p className="font-semibold">{fr ? 'Aucun signe d’alerte sélectionné' : 'No warning sign selected'}</p><p className="mt-1 text-sm">{fr ? 'Cela ne prouve pas que la batterie est sûre. Inspectez selon la procédure constructeur, utilisez un chargeur adapté et surveillez toute anomalie. Au moindre doute, arrêtez et faites évaluer par une personne compétente.' : 'This does not prove the battery is safe. Inspect according to the manufacturer procedure, use a suitable charger and monitor for abnormalities. If in doubt, stop and have a competent person assess it.'}</p></>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-muted-foreground">{fr ? 'Ne stockez pas une batterie endommagée avec les batteries saines et ne la jetez jamais avec les déchets ménagers. Le conditionnement, le stockage et le transport doivent suivre la procédure applicable et les consignes du spécialiste.' : 'Do not store a damaged battery with healthy batteries or dispose of it in household waste. Packaging, storage and transport must follow applicable procedures and specialist guidance.'}</p><Button type="button" size="sm" variant="outline" onClick={() => setBatterySigns([])}>{fr ? 'Effacer les observations' : 'Clear observations'}</Button></div>
      <div className="grid gap-2 sm:grid-cols-2">{batterySafetySources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="rounded-lg border p-3 text-sm hover:bg-muted/40">{source.title}<ExternalLink className="ml-2 inline size-3.5"/></a>)}</div>
      <p className="text-xs text-muted-foreground">{fr ? 'Outil pédagogique local, sans enregistrement ni transmission. Il ne remplace ni l’évaluation des risques de l’employeur, ni les procédures incendie du site, ni une formation adaptée. Les consignes d’urgence locales priment.' : 'Local educational tool with no saving or transmission. It does not replace the employer risk assessment, site fire procedures or suitable training. Local emergency procedures take precedence.'}</p>
    </section>
    <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input value={query} onChange={event => setQuery(event.target.value)} className="pl-9" placeholder={fr ? 'Rechercher un symptôme, un test ou un mot-clé…' : 'Search symptoms, checks or keywords…'} aria-label={fr ? 'Rechercher dans les fiches' : 'Search knowledge cards'}/></label>
    <div className="flex flex-wrap gap-2" aria-label={fr ? 'Filtrer par catégorie' : 'Filter by category'}>
      <button type="button" onClick={() => setCategory('all')} aria-pressed={category === 'all'} className={`rounded-full border px-3 py-1.5 text-sm ${category === 'all' ? 'border-primary bg-primary text-primary-foreground' : 'bg-background'}`}>{fr ? 'Toutes' : 'All'}</button>
      {knowledgeCategories.map(value => <button key={value} type="button" onClick={() => setCategory(value)} aria-pressed={category === value} className={`rounded-full border px-3 py-1.5 text-sm ${category === value ? 'border-primary bg-primary text-primary-foreground' : 'bg-background'}`}>{categoryLabels[value]}</button>)}
    </div>
    <p className="text-xs text-muted-foreground" aria-live="polite">{articles.length} {fr ? 'fiche(s) trouvée(s)' : 'card(s) found'}</p>
    {!articles.length && <p className="rounded-lg border p-4 text-sm text-muted-foreground">{fr ? 'Aucune fiche ne correspond. Essayez un autre terme ou une autre catégorie.' : 'No matching card. Try another term or category.'}</p>}
    <div className="space-y-2">
      {articles.map(article => <article key={article.id} className="rounded-xl border p-4">
        <button type="button" className="flex w-full items-start justify-between gap-3 text-left" aria-expanded={expanded === article.id} onClick={() => setExpanded(current => current === article.id ? '' : article.id)}>
          <span className="min-w-0"><span className="block text-xs font-medium uppercase tracking-wide text-primary">{categoryLabels[article.category]}</span><span className="mt-1 block font-semibold">{article.title}</span><span className="mt-1 block text-sm text-muted-foreground">{article.summary}</span></span>
          <span className="shrink-0 text-sm text-primary">{expanded === article.id ? '−' : '+'}</span>
        </button>
        {expanded === article.id && <div className="mt-4 space-y-4 border-t pt-4">
          <KnowledgeList icon={<Stethoscope className="size-4"/>} title={fr ? 'Questions à poser' : 'Questions to ask'} items={article.questions}/>
          <KnowledgeList icon={<ClipboardList className="size-4"/>} title={fr ? 'Contrôles recommandés' : 'Suggested checks'} items={article.checks}/>
          <KnowledgeList icon={<ShieldAlert className="size-4"/>} title={fr ? 'Quand arrêter et escalader' : 'When to stop and escalate'} items={article.stopConditions}/>
          <KnowledgeList icon={<BookOpen className="size-4"/>} title={fr ? 'À consigner dans le dossier' : 'Record in the job file'} items={article.record}/>
        </div>}
      </article>)}
    </div>
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="expert-triage-title">
      <div><h3 id="expert-triage-title" className="flex items-center gap-2 text-lg font-semibold"><Stethoscope className="size-5 text-primary"/>{fr ? 'Assistant de pré-diagnostic expert' : 'Expert pre-diagnosis assistant'}</h3><p className="text-sm text-muted-foreground">{fr ? 'Sélectionnez un symptôme puis les faits observés. L’outil classe des pistes et propose des contrôles, sans prétendre confirmer une panne.' : 'Choose a symptom and observed facts. The tool ranks leads and suggests checks without claiming to confirm a fault.'}</p></div>
      <label className="block space-y-2"><span className="text-sm font-medium">{fr ? 'Symptôme principal' : 'Main symptom'}</span><select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={triageScenario} onChange={event => { setTriageScenario(event.target.value as TriageScenarioId); setTriageObservations([]); }}>
        {triageScenarios.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
      <fieldset className="space-y-2"><legend className="text-sm font-medium">{fr ? 'Observations confirmées' : 'Confirmed observations'}</legend>
        {triageScenarios.find(item => item.id === triageScenario)?.observations.map(item => <label key={item.id} className="flex items-start gap-2 rounded-md border p-2 text-sm"><input type="checkbox" className="mt-1" checked={triageObservations.includes(item.id)} onChange={event => setTriageObservations(current => event.target.checked ? [...current, item.id] : current.filter(value => value !== item.id))}/><span>{item.label}</span></label>)}
      </fieldset>
      <div className="rounded-lg bg-muted/40 p-3 space-y-3" aria-live="polite">
        <p className="text-sm font-medium">{triageResult?.message}</p>
        {triageResult?.safetyStop && <p className="flex items-start gap-2 text-sm font-semibold text-destructive"><ShieldAlert className="size-4 shrink-0"/>{fr ? 'Critère de prudence détecté : interrompre les essais concernés. Ne pas charger un appareil humide ou présentant une batterie gonflée ; appliquer la procédure de sécurité atelier.' : 'Safety condition detected: stop the relevant tests. Do not charge a wet device or one with a swollen battery; follow workshop safety procedures.'}</p>}
        {triageResult && triageResult.hypotheses.length > 0 && <div><h4 className="text-sm font-semibold">{fr ? 'Pistes à examiner (non confirmées)' : 'Leads to investigate (unconfirmed)'}</h4><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{triageResult.hypotheses.map(item => <li key={item.id}><span className="font-medium">{item.title}</span> — {item.confidence} ({item.matches}/{item.total})</li>)}</ol></div>}
        {triageResult && <div><h4 className="text-sm font-semibold">{fr ? 'Prochains contrôles suggérés' : 'Suggested next checks'}</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{triageResult.nextChecks.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
      </div>
      <p className="text-xs text-muted-foreground">{fr ? 'Règles locales et transparentes : aucun envoi de données, aucune photo, aucun diagnostic automatique certain. Les procédures du fabricant pour le modèle exact priment.' : 'Transparent local rules: no data upload, no photos, no certain automated diagnosis. Exact-model manufacturer procedures take precedence.'}</p>
      <Button type="button" variant="outline" size="sm" onClick={() => setTriageObservations([])}>{fr ? 'Effacer les observations' : 'Clear observations'}</Button>
    </section>
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="model-reference-title">
      <div>
        <h3 id="model-reference-title" className="flex items-center gap-2 text-lg font-semibold"><ClipboardCheck className="size-5 text-primary"/>{fr ? 'Référence technique du modèle exact' : 'Exact-model service reference'}</h3>
        <p className="text-sm text-muted-foreground">{fr ? 'Préparez une fiche de vérification avant toute intervention. Les portails ci-dessous sont des points d’accès officiels ; ils ne garantissent pas qu’un manuel existe pour chaque variante.' : 'Prepare a verification sheet before any intervention. The portals below are official entry points; they do not guarantee a manual exists for every variant.'}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm"><span className="font-medium">{fr ? 'Marque' : 'Brand'}</span><Input value={modelBrand} onChange={event => setModelBrand(event.target.value)} placeholder="Apple, Samsung, Google…" /></label>
        <label className="space-y-1 text-sm"><span className="font-medium">{fr ? 'Nom du modèle' : 'Model name'}</span><Input value={modelName} onChange={event => setModelName(event.target.value)} placeholder={fr ? 'Ex. : gamme et génération' : 'e.g. product family and generation'} /></label>
        <label className="space-y-1 text-sm"><span className="font-medium">{fr ? 'Code modèle / référence exacte' : 'Exact model code / reference'}</span><Input value={modelCode} onChange={event => setModelCode(event.target.value)} placeholder={fr ? 'Code inscrit dans les réglages ou sur l’étiquette' : 'Code from settings or device label'} /></label>
        <label className="space-y-1 text-sm"><span className="font-medium">{fr ? 'Variante / région' : 'Variant / region'}</span><Input value={modelRegion} onChange={event => setModelRegion(event.target.value)} placeholder={fr ? 'Pays, capacité, variante radio…' : 'Country, capacity, radio variant…'} /></label>
        <label className="space-y-1 text-sm sm:col-span-2"><span className="font-medium">{fr ? 'Révision ou date du manuel consulté' : 'Manual revision or date consulted'}</span><Input value={manualRevision} onChange={event => setManualRevision(event.target.value)} placeholder={fr ? 'À relever dans le document officiel' : 'Record from the official document'} /></label>
      </div>
      <div className="space-y-2">
        <h4 className="text-sm font-semibold">{fr ? 'Portails officiels des fabricants' : 'Official manufacturer portals'}</h4>
        <div className="grid gap-2">
          {manufacturerRepairResources.map(resource => <a key={resource.id} href={resource.url} target="_blank" rel="noreferrer" className="rounded-lg border p-3 hover:bg-muted/40">
            <span className="flex items-center gap-2 text-sm font-medium">{resource.manufacturer} — {resource.title}<ExternalLink className="size-3.5 shrink-0"/></span>
            <span className="mt-1 block text-xs text-muted-foreground">{resource.scope}. {resource.note}</span>
          </a>)}
        </div>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">{fr ? 'Contrôles avant de suivre une procédure' : 'Checks before following a procedure'}</legend>
        {modelReferenceChecklist.map(item => <label key={item} className="flex items-start gap-2 rounded-md border p-2 text-sm"><input type="checkbox" className="mt-1" checked={verifiedItems.includes(item)} onChange={event => setVerifiedItems(current => event.target.checked ? [...current, item] : current.filter(value => value !== item))}/><span>{item}</span></label>)}
        <p className="text-xs text-muted-foreground" aria-live="polite">{verifiedItems.length}/{modelReferenceChecklist.length} {fr ? 'points vérifiés' : 'checks completed'}</p>
      </fieldset>
      <div className="rounded-lg bg-muted/40 p-3 text-sm">
        <p className="font-medium">{fr ? 'Résumé local de la référence' : 'Local reference summary'}</p>
        <p className="mt-1 text-muted-foreground">{[modelBrand, modelName, modelCode, modelRegion, manualRevision].filter(Boolean).join(' · ') || (fr ? 'Renseignez les références ci-dessus.' : 'Fill in the reference fields above.')}</p>
      </div>
      <p className="text-xs text-muted-foreground">{fr ? 'Ces champs et cases restent uniquement dans la page : ils ne sont ni sauvegardés ni transmis. Ne saisissez pas de numéro IMEI, numéro de série ou donnée personnelle. En cas d’écart entre une fiche générale et le manuel exact, le manuel officiel et les règles de sécurité applicables priment.' : 'These fields and checks remain only on this page: they are not saved or transmitted. Do not enter IMEI, serial numbers or personal data. If a general card conflicts with the exact manual, the official manual and applicable safety rules take precedence.'}</p>
      <Button type="button" size="sm" variant="outline" onClick={() => { setModelBrand(''); setModelName(''); setModelCode(''); setModelRegion(''); setManualRevision(''); setVerifiedItems([]); }}>{fr ? 'Effacer la fiche locale' : 'Clear local sheet'}</Button>
    </section>
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="part-compatibility-title">
      <div>
        <h3 id="part-compatibility-title" className="flex items-center gap-2 text-lg font-semibold"><ClipboardCheck className="size-5 text-primary"/>{fr ? 'Vérificateur de compatibilité des pièces' : 'Spare-part compatibility checker'}</h3>
        <p className="text-sm text-muted-foreground">{fr ? 'Constituez une fiche de preuve avant commande ou montage. RepairNow ne possède pas de catalogue fournisseur synchronisé : le statut reflète uniquement les éléments que vous renseignez.' : 'Build an evidence record before ordering or fitting. RepairNow has no synchronized supplier catalogue: the status reflects only the evidence you enter.'}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {([
          ['brand', fr ? 'Marque' : 'Brand', 'Apple, Samsung…'],
          ['model', fr ? 'Modèle commercial' : 'Commercial model', 'Galaxy S… / iPhone…'],
          ['modelCode', fr ? 'Code modèle exact' : 'Exact model code', 'SM-… / A…'],
          ['variant', fr ? 'Variante / région (si applicable)' : 'Variant / region (if applicable)', fr ? 'Europe, capacité, révision…' : 'Region, capacity, revision…'],
          ['partType', fr ? 'Type de pièce' : 'Part type', fr ? 'Écran, batterie, connecteur…' : 'Display, battery, connector…'],
          ['partNumber', fr ? 'Référence fabricant / SKU de la pièce' : 'Manufacturer part number / SKU', 'Référence exacte'],
          ['supplier', fr ? 'Fournisseur / source du catalogue' : 'Supplier / catalogue source', 'Nom du fournisseur'],
          ['sourceUrl', fr ? 'URL de la fiche consultée (HTTPS)' : 'URL of consulted listing (HTTPS)', 'https://…'],
        ] as const).map(([field, label, placeholder]) => <label key={field} className="space-y-1 text-sm"><span className="font-medium">{label}</span><Input value={partRecord[field]} onChange={event => setPartRecord(current => ({ ...current, [field]: event.target.value }))} placeholder={placeholder}/></label>)}
      </div>
      <label className="block space-y-1 text-sm"><span className="font-medium">{fr ? 'Niveau de preuve observé dans la source' : 'Evidence observed in the source'}</span><select className="w-full rounded-md border bg-background px-3 py-2" value={partRecord.evidence} onChange={event => setPartRecord(current => ({ ...current, evidence: event.target.value as PartCompatibilityEvidence | '' }))}><option value="">{fr ? 'Choisir le niveau de preuve…' : 'Choose evidence…'}</option>{partCompatibilityEvidence.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      <div className="rounded-lg border bg-muted/30 p-3" aria-live="polite">
        <p className="text-sm font-semibold">{fr ? 'Évaluation de la fiche' : 'Record assessment'}</p>
        <p className="mt-1 text-sm">{{
          incomplete: fr ? 'À compléter : renseignez le modèle exact, la pièce, le fournisseur, la source et le niveau de preuve.' : 'Incomplete: enter the exact model, part, supplier, source and evidence level.',
          'listed-needs-crosscheck': fr ? 'Référence listée pour le code modèle : recouper la variante, la révision, le connecteur et les caractéristiques avant commande. Ce n’est pas une garantie de montage.' : 'Listed for the model code: cross-check variant, revision, connector and specifications before ordering. This is not a fitment guarantee.',
          'supplier-confirmed-needs-crosscheck': fr ? 'Confirmation fournisseur déclarée : conserver la preuve écrite et recouper avec la documentation fabricant avant montage.' : 'Supplier confirmation reported: retain written evidence and cross-check manufacturer documentation before fitting.',
          'name-only-unverified': fr ? 'Correspondance de nom uniquement : compatibilité non vérifiée. Ne pas commander ni monter sur cette seule base.' : 'Name-only match: compatibility unverified. Do not order or fit on this basis alone.',
          'not-listed': fr ? 'Code modèle absent de la liste consultée : demander une confirmation explicite au fournisseur.' : 'Model code absent from consulted list: request explicit supplier confirmation.',
          incompatible: fr ? 'Incompatibilité signalée par la source : ne pas commander ni monter cette pièce.' : 'Source reports incompatibility: do not order or fit this part.',
        }[partAssessment]}</p>
      </div>
      <div className="space-y-2"><h4 className="text-sm font-semibold">{fr ? 'Sources externes de vérification' : 'External verification sources'}</h4><div className="grid gap-2 sm:grid-cols-2">{compatibilitySources.map(source => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="rounded-lg border p-3 hover:bg-muted/40"><span className="flex items-center gap-2 text-sm font-medium">{source.title}<ExternalLink className="size-3.5 shrink-0"/></span><span className="mt-1 block text-xs text-muted-foreground">{source.note}</span></a>)}</div></div>
      <p className="text-xs text-muted-foreground">{fr ? 'Les catalogues indépendants et fiches vendeurs peuvent être incomplets ou comporter des correspondances non vérifiées. Vérifiez la référence fabricant, le code modèle complet, la variante, les dimensions, le connecteur, la révision et les fonctions conservées. Ne considérez jamais un nom proche comme preuve d’interchangeabilité. Cette fiche reste temporaire dans la page et n’est ni sauvegardée ni transmise.' : 'Independent catalogues and seller listings may be incomplete or contain unverified matches. Check manufacturer part number, full model code, variant, dimensions, connector, revision and retained functions. A similar name is never proof of interchangeability. This record remains temporary on the page and is not saved or transmitted.'}</p>
      <Button type="button" size="sm" variant="outline" onClick={() => setPartRecord({ brand: '', model: '', modelCode: '', variant: '', partType: '', partNumber: '', supplier: '', sourceUrl: '', evidence: '' })}>{fr ? 'Effacer la fiche de compatibilité' : 'Clear compatibility record'}</Button>
    </section>
    <section className="space-y-4 rounded-xl border border-primary/30 p-4" aria-labelledby="model-part-registry-title">
      <div>
        <h3 id="model-part-registry-title" className="flex items-center gap-2 text-lg font-semibold"><ClipboardCheck className="size-5 text-primary"/>{fr ? 'Registre avancé modèle ↔ pièce OEM' : 'Advanced model ↔ OEM part registry'}</h3>
        <p className="text-sm text-muted-foreground">{fr ? 'Créez une fiche par couple modèle/pièce, avec code exact, variante, révision, référence OEM, référence de remplacement, fournisseur et preuve consultable. Les données restent locales à cette page.' : 'Create one record per model/part pair with exact code, variant, revision, OEM reference, replacement reference, supplier and traceable evidence. Data stays local to this page.'}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {([
          ['category', fr ? 'Famille d’appareil' : 'Device family', fr ? 'Ex. smartphone, aspirateur robot, VAE…' : 'e.g. smartphone, robot vacuum, e-bike…'],
          ['brand', fr ? 'Marque' : 'Brand', 'Samsung, Bosch, Apple…'],
          ['model', fr ? 'Modèle / génération' : 'Model / generation', 'Galaxy S…, Série…, référence commerciale…'],
          ['modelCode', fr ? 'Code modèle / type complet' : 'Full model / type code', 'SM-…, E-Nr, PNC, type, VIN partiel non personnel…'],
          ['productionYear', fr ? 'Année / plage de production' : 'Production year / range', '2022–2024'],
          ['region', fr ? 'Région / marché' : 'Region / market', 'UE, France, UK, US…'],
          ['hardwareRevision', fr ? 'Révision / indice matériel' : 'Hardware revision', 'Rev. B, board version, indice…'],
          ['partType', fr ? 'Sous-ensemble / pièce' : 'Part / assembly', 'Écran, carte, moteur, pompe…'],
          ['oemPartNumber', fr ? 'Référence OEM constructeur' : 'Manufacturer OEM part number', 'Référence gravée / catalogue'],
          ['replacementPartNumber', fr ? 'Référence de remplacement / aftermarket' : 'Replacement / aftermarket number', 'Référence alternative documentée'],
          ['supersedes', fr ? 'Remplace / est remplacée par' : 'Supersedes / superseded by', 'Ancienne → nouvelle référence'],
          ['supplierSku', fr ? 'SKU fournisseur' : 'Supplier SKU', 'Référence distributeur'],
          ['connector', fr ? 'Connecteur / brochage / détrompage' : 'Connector / pinout / keying', 'Nombre de broches, pas, forme…'],
          ['dimensions', fr ? 'Dimensions / contraintes mécaniques' : 'Dimensions / mechanical constraints', 'L × l × h, entraxes, épaisseur…'],
          ['sourceTitle', fr ? 'Titre exact de la preuve' : 'Exact evidence title', fr ? 'Nom du catalogue, fiche ou manuel' : 'Catalog, listing or manual title'],
          ['sourceUrl', fr ? 'URL de la preuve (HTTPS)' : 'Evidence URL (HTTPS)', 'https://…'],
          ['checkedOn', fr ? 'Date de consultation' : 'Date checked', 'YYYY-MM-DD'],
        ] as const).map(([field, label, placeholder]) => <label key={field} className="space-y-1 text-sm"><span className="font-medium">{label}</span>{field === 'category' ? <select className="w-full rounded-md border bg-background px-3 py-2" value={fitmentRecord.category} onChange={event => setFitmentRecord(current => ({ ...current, category: event.target.value }))}><option value="">{fr ? 'Choisir une famille…' : 'Choose a family…'}</option>{CATEGORIES.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select> : field === 'brand' ? <><Input list="fitment-brand-options" value={fitmentRecord.brand} onChange={event => setFitmentRecord(current => ({ ...current, brand: event.target.value }))} placeholder={placeholder}/><datalist id="fitment-brand-options">{(CATEGORIES.find(item => item.slug === fitmentRecord.category)?.brands ?? []).map(brand => <option key={brand} value={brand}/>)}</datalist></> : field === 'partType' ? <><Input list="fitment-part-options" value={fitmentRecord.partType} onChange={event => setFitmentRecord(current => ({ ...current, partType: event.target.value }))} placeholder={placeholder}/><datalist id="fitment-part-options">{(PARTS_BY_CATEGORY[fitmentRecord.category] ?? []).map(part => <option key={part} value={part}/>)}</datalist></> : <Input value={fitmentRecord[field]} onChange={event => setFitmentRecord(current => ({ ...current, [field]: event.target.value }))} placeholder={placeholder}/>}</label>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm"><span className="font-medium">{fr ? 'Type de source' : 'Source type'}</span><select className="w-full rounded-md border bg-background px-3 py-2" value={fitmentRecord.sourceType} onChange={event => setFitmentRecord(current => ({ ...current, sourceType: event.target.value as FitmentSourceType | '' }))}><option value="">{fr ? 'Choisir une source…' : 'Choose source…'}</option>{FITMENT_SOURCE_TYPES.map(source => <option key={source.id} value={source.id}>{source.label}</option>)}</select></label>
        <label className="space-y-1 text-sm"><span className="font-medium">{fr ? 'Constat dans la source' : 'Evidence found in source'}</span><select className="w-full rounded-md border bg-background px-3 py-2" value={fitmentRecord.evidence} onChange={event => setFitmentRecord(current => ({ ...current, evidence: event.target.value as FitmentEvidence | '' }))}><option value="">{fr ? 'Choisir…' : 'Choose…'}</option><option value="exact-model-listed">{fr ? 'Code modèle exact listé' : 'Exact model code listed'}</option><option value="supplier-confirmed">{fr ? 'Confirmation fournisseur' : 'Supplier confirmation'}</option><option value="name-only">{fr ? 'Nom commercial seulement' : 'Commercial name only'}</option><option value="not-listed">{fr ? 'Modèle absent de la liste' : 'Model not listed'}</option><option value="mismatch">{fr ? 'Incompatibilité indiquée' : 'Mismatch reported'}</option></select></label>
      </div>
      <fieldset className="space-y-2"><legend className="text-sm font-semibold">{fr ? 'Recoupements techniques à documenter' : 'Technical cross-checks to document'}</legend><div className="grid gap-2 sm:grid-cols-2">{FITMENT_CHECKS.map(check => <label key={check.id} className="flex items-start gap-2 rounded-md border p-2 text-sm"><input type="checkbox" className="mt-1" checked={fitmentRecord.checks[check.id]} onChange={event => setFitmentRecord(current => ({ ...current, checks: { ...current.checks, [check.id]: event.target.checked } }))}/><span>{check.label}</span></label>)}</div></fieldset>
      <div className="rounded-lg border bg-muted/30 p-3" aria-live="polite">
        <p className="text-sm font-semibold">{fr ? 'Statut de preuve' : 'Evidence status'}</p>
        <p className="mt-1 text-sm">{{
          incomplete: fr ? 'INCOMPLET — renseignez le code modèle, la pièce, une référence OEM ou de remplacement, une source HTTPS, sa date et le constat.' : 'INCOMPLETE — add exact model code, part, OEM or replacement reference, HTTPS source, date and evidence.',
          'name-only-unverified': fr ? 'NON VÉRIFIÉ — une correspondance de nom commercial ne prouve aucune compatibilité.' : 'UNVERIFIED — a commercial-name match does not prove compatibility.',
          incompatible: fr ? 'INCOMPATIBLE — la source signale un écart. Ne pas commander ni monter.' : 'INCOMPATIBLE — source reports a mismatch. Do not order or fit.',
          'not-listed': fr ? 'NON RÉFÉRENCÉ — le modèle n’apparaît pas dans la source consultée.' : 'NOT LISTED — model is absent from the consulted source.',
          'supplier-confirmed-needs-oem-crosscheck': fr ? 'FOURNISSEUR DÉCLARÉ — conserver la confirmation et recouper avec la documentation constructeur.' : 'SUPPLIER-REPORTED — retain confirmation and cross-check manufacturer documentation.',
          'catalog-listed-needs-technical-validation': fr ? 'RÉFÉRENCE LISTÉE — contrôles techniques ou source constructeur encore nécessaires ; compatibilité non certifiée.' : 'LISTED — technical checks or manufacturer source still needed; fitment not certified.',
          'official-model-listed-needs-final-validation': fr ? 'CATALOGUE CONSTRUCTEUR — modèle exact listé et recoupements cochés. Validation finale par technicien / documentation de service requise avant montage.' : 'MANUFACTURER CATALOG — exact model listed and cross-checks checked. Final technician/service-manual validation is still required before fitting.',
        }[detailedFitmentStatus]}</p>
      </div>
      <div className="space-y-2 rounded-lg border p-3" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-semibold">{fr ? 'Audit de fiabilité de la preuve' : 'Evidence reliability review'}</h4><span className="rounded bg-muted px-2 py-1 text-xs">{fr ? 'Niveau de source' : 'Source level'} : {fitmentSourceAuthority.label}</span></div>
        <p className="text-xs text-muted-foreground">{fr ? 'Cet audit signale les informations manquantes, les recoupements non effectués et les preuves anciennes. Il ne certifie jamais la compatibilité.' : 'This review flags missing information, unchecked cross-references and stale evidence. It never certifies fitment.'}</p>
        {detailedFitmentReview.length === 0 ? <p className="text-sm">{fr ? 'Aucun point de vigilance détecté dans les champs contrôlés.' : 'No review issues detected in the checked fields.'}</p> : <ul className="space-y-1">{detailedFitmentReview.map(issue => <li key={issue.code} className="flex items-start gap-2 text-xs"><span className={issue.severity === 'blocking' ? 'font-bold text-destructive' : issue.severity === 'warning' ? 'font-bold text-amber-600' : 'font-bold text-muted-foreground'}>{issue.severity === 'blocking' ? 'BLOQUANT' : issue.severity === 'warning' ? 'À VÉRIFIER' : 'INFO'}</span><span>{issue.message}</span></li>)}</ul>}
      </div>
      <div className="space-y-2"><h4 className="text-sm font-semibold">{fr ? 'Référentiels et catalogues à consulter' : 'Reference databases and catalogs'}</h4><div className="grid gap-2 sm:grid-cols-2">{FITMENT_RESEARCH_SOURCES.map(source => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="rounded-lg border p-3 hover:bg-muted/40"><span className="flex items-center gap-2 text-sm font-medium">{source.title}<ExternalLink className="size-3.5 shrink-0"/></span><span className="mt-1 block text-xs text-muted-foreground">{source.scope}</span></a>)}</div></div>
      <div className="space-y-3 rounded-lg border p-3">
        <div><h4 className="text-sm font-semibold">{fr ? 'Bibliothèque de compatibilité documentée' : 'Documented compatibility library'}</h4><p className="mt-1 text-xs text-muted-foreground">{fr ? `${VERIFIED_PART_SOURCE_COVERAGE.length} fiches issues de sources publiques. Recherche locale dans les marques, modèles, codes, pièces et références. Les fiches décrivent une couverture documentaire, pas une compatibilité universelle.` : `${VERIFIED_PART_SOURCE_COVERAGE.length} records from public sources. Search brands, models, codes, parts and references locally. Records describe documented coverage, not universal fitment.`}</p></div>
        <label className="block space-y-1 text-sm"><span className="font-medium">{fr ? 'Rechercher une marque, un modèle, un code ou une référence' : 'Search brand, model, code or part number'}</span><Input value={coverageQuery} onChange={event => setCoverageQuery(event.target.value)} placeholder={fr ? 'Ex. Fairphone 5, Latitude 5440, 5CB0T70888…' : 'e.g. Fairphone 5, Latitude 5440, 5CB0T70888…'} /></label>
        <p className="text-xs text-muted-foreground" aria-live="polite">{fr ? `${coverageResults.length} résultat(s)` : `${coverageResults.length} result(s)`}{coverageQuery.trim() ? ` · ${fr ? 'recherche locale' : 'local search'}` : ''}</p>
        {coverageResults.length === 0 ? <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">{fr ? 'Aucune fiche ne correspond. Cela ne signifie pas que la pièce est incompatible : aucune preuve correspondante n’est enregistrée dans cette bibliothèque.' : 'No matching record. This does not mean the part is incompatible; no matching evidence is stored in this library.'}</p> : <div className="grid gap-2 sm:grid-cols-2">{coverageResults.map(({ record, freshness, match }) => <article key={record.id} className="space-y-2 rounded-lg border p-3">
          <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-semibold">{record.brand} · {record.model}</p><p className="text-xs text-muted-foreground">{fr ? 'Code / portée' : 'Code / scope'} : {record.modelCode}</p></div><span className="rounded bg-muted px-2 py-1 text-[10px] font-medium">{record.coverage === 'manufacturer-part-number-listed' ? (fr ? 'Référence affichée' : 'Part number listed') : record.coverage === 'manufacturer-part-families-listed' ? (fr ? 'Familles de pièces listées' : 'Part families listed') : record.coverage === 'manufacturer-repair-catalogue-listed' ? (fr ? 'Catalogue modèle disponible' : 'Model catalogue available') : record.coverage === 'authorized-distributor-part-listed' ? (fr ? 'Pièce listée — distributeur autorisé' : 'Part listed — authorized distributor') : record.coverage === 'independent-declared-fit-not-verified' ? (fr ? 'Compatibilité déclarée — non vérifiée' : 'Declared fit — unverified') : (fr ? 'Gamme couverte' : 'Model range covered')}</span></div>
          {record.partNumber && <p className="text-sm"><span className="font-medium">{fr ? 'Référence fabricant' : 'Manufacturer part number'} :</span> <code>{record.partNumber}</code> · {record.partDescription}</p>}
          {record.partFamilies.length > 0 && <p className="text-xs"><span className="font-medium">{fr ? 'Pièces / familles documentées' : 'Documented parts / families'} :</span> {record.partFamilies.join(' · ')}</p>}
          <p className="text-xs text-muted-foreground">{record.note}</p>
          <a href={record.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-2">{record.sourceTitle}<ExternalLink className="size-3"/></a>
          <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground"><span>{fr ? 'Consulté le' : 'Checked'} {record.checkedOn}</span><span className="rounded bg-muted px-2 py-1">{freshness === 'current' ? (fr ? 'Preuve récente' : 'Recent evidence') : freshness === 'stale' ? (fr ? 'À actualiser (> 12 mois)' : 'Refresh (> 12 months)') : freshness === 'future' ? (fr ? 'Date future à vérifier' : 'Future date — check') : (fr ? 'Date non valide' : 'Invalid date')}</span><span>{match === 'exact-reference' ? (fr ? 'Référence exacte' : 'Exact reference') : match === 'exact-model-code' ? (fr ? 'Code exact' : 'Exact code') : match === 'exact-model' ? (fr ? 'Modèle exact' : 'Exact model') : (fr ? 'Correspondance texte' : 'Text match')}</span></div>
        </article>)}</div>}
      </div>
      <div className="space-y-2"><h4 className="text-sm font-semibold">{fr ? 'Accès aux catalogues par constructeur / distributeur' : 'Manufacturer / distributor catalogue access'}</h4><div className="grid gap-2 sm:grid-cols-2">{PART_SOURCE_CATALOGS.map(source => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="rounded-lg border p-3 hover:bg-muted/40"><span className="flex items-center gap-2 text-sm font-medium">{source.brand}<ExternalLink className="size-3.5 shrink-0"/></span><span className="mt-1 block text-xs text-muted-foreground">{source.scope}</span><span className="mt-1 block text-[10px] uppercase tracking-wide text-muted-foreground">{source.sourceType}</span></a>)}</div></div>
      <div className="space-y-2 rounded-lg border p-3">
        <div><h4 className="text-sm font-semibold">{fr ? 'Identifiants nécessaires selon le constructeur' : 'Identifiers required by manufacturer'}</h4><p className="mt-1 text-xs text-muted-foreground">{fr ? 'Choisir le bon identifiant avant de rechercher une pièce : le nom commercial seul est rarement suffisant.' : 'Choose the correct identifier before searching for a part: the commercial name alone is rarely sufficient.'}</p></div>
        <div className="grid gap-2 sm:grid-cols-2">{PART_IDENTIFIER_PROFILES.map(profile => <article key={profile.id} className="space-y-1 rounded-lg border p-3">
          <p className="text-sm font-semibold">{profile.brand} · {profile.scope}</p>
          <p className="text-xs"><span className="font-medium">{fr ? 'Identifiant principal' : 'Primary identifier'} :</span> {profile.primaryIdentifier}</p>
          <p className="text-xs"><span className="font-medium">{fr ? 'À relever aussi' : 'Also capture'} :</span> {profile.additionalIdentifiers.join(' · ')}</p>
          <p className="text-xs text-muted-foreground">{profile.verificationRule}</p>
          <p className="text-xs text-muted-foreground">{fr ? 'Confidentialité' : 'Privacy'} : {profile.privacyRule}</p>
          <a href={profile.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-2">{fr ? 'Ouvrir la source constructeur' : 'Open manufacturer source'}<ExternalLink className="size-3"/></a>
        </article>)}</div>
      </div>
      <div className="flex flex-wrap gap-2"><Button type="button" size="sm" onClick={() => { const payload = createFitmentExport(fitmentRecord); const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `repairnow-fitment-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); }}>{fr ? 'Exporter le dossier JSON' : 'Export JSON record'}</Button><Button type="button" size="sm" variant="outline" onClick={() => setFitmentRecord({ ...EMPTY_DETAILED_FITMENT, checks: { ...EMPTY_DETAILED_FITMENT.checks } })}>{fr ? 'Effacer le dossier' : 'Clear record'}</Button></div>
      <p className="text-xs text-muted-foreground">{fr ? 'Les fiches ne sont ni sauvegardées dans un compte ni envoyées à un fournisseur : exportez le JSON pour conserver le dossier. N’inscrivez jamais IMEI, numéro de série complet, VIN complet ou données personnelles. Le statut le plus élevé signifie « documenté dans un catalogue constructeur », pas une garantie de montage. Les données des bases sous licence nécessitent un accès contractuel ; aucune donnée protégée n’est copiée ici.' : 'Records are not saved to an account or sent to suppliers: export JSON to retain them. Never enter IMEI, full serial number, full VIN or personal data. The highest status means manufacturer-catalog documented, not guaranteed fitment. Licensed databases require contractual access; no protected data is copied here.'}</p>
    </section>
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="repair-quality-workflow-title">
      <div>
        <h3 id="repair-quality-workflow-title" className="flex items-center gap-2 text-lg font-semibold"><ClipboardCheck className="size-5 text-primary"/>{fr ? 'Parcours de contrôle qualité avant restitution' : 'Pre-handover quality-control workflow'}</h3>
        <p className="text-sm text-muted-foreground">{fr ? 'Contrôle structuré après intervention : chaque point doit être déclaré conforme, non conforme ou non applicable. Les fonctions absentes ou non autorisées ne doivent pas être testées.' : 'Structured post-repair check: mark each item passed, failed or not applicable. Do not test absent or unauthorized functions.'}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-live="polite">
        <div className="rounded-lg bg-muted/40 p-2"><p className="text-xs text-muted-foreground">{fr ? 'Contrôles traités' : 'Completed'}</p><p className="text-lg font-semibold tabular-nums">{qualitySummary.completed}/{qualitySummary.total}</p></div>
        <div className="rounded-lg bg-muted/40 p-2"><p className="text-xs text-muted-foreground">{fr ? 'Conformes' : 'Passed'}</p><p className="text-lg font-semibold tabular-nums">{qualitySummary.passed}</p></div>
        <div className="rounded-lg bg-muted/40 p-2"><p className="text-xs text-muted-foreground">{fr ? 'Non conformes' : 'Failed'}</p><p className="text-lg font-semibold tabular-nums">{qualitySummary.failed}</p></div>
        <div className="rounded-lg bg-muted/40 p-2"><p className="text-xs text-muted-foreground">{fr ? 'À traiter' : 'Pending'}</p><p className="text-lg font-semibold tabular-nums">{qualitySummary.pending}</p></div>
      </div>
      {repairQualityCheckGroups.map(({ group, checks }) => <fieldset key={group} className="space-y-2">
        <legend className="text-sm font-semibold">{group}</legend>
        {checks.map(check => <div key={check.id} className="space-y-2 rounded-lg border p-3">
          <label htmlFor={`quality-${check.id}`} className="flex items-start gap-2 text-sm font-medium"><span>{check.label}</span>{check.critical && <span className="shrink-0 rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold text-destructive">{fr ? 'CRITIQUE' : 'CRITICAL'}</span>}</label>
          <p className="text-xs text-muted-foreground">{check.guidance}</p>
          <select id={`quality-${check.id}`} className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={qualityStatuses[check.id] ?? 'pending'} onChange={event => setQualityStatuses(current => ({ ...current, [check.id]: event.target.value as QualityCheckStatus }))}>
            <option value="pending">{fr ? 'À vérifier' : 'Pending'}</option>
            <option value="pass">{fr ? 'Conforme' : 'Passed'}</option>
            <option value="fail">{fr ? 'Non conforme' : 'Failed'}</option>
            <option value="not-applicable">{fr ? 'Non applicable (à justifier)' : 'Not applicable (document)'}</option>
          </select>
          {qualityStatuses[check.id] === 'not-applicable' && <label className="block space-y-1 text-xs">{fr ? 'Justification obligatoire (8 caractères minimum)' : 'Required reason (at least 8 characters)'}<Textarea rows={2} maxLength={500} value={qualityNotes[check.id] ?? ''} onChange={event => setQualityNotes(current => ({ ...current, [check.id]: event.target.value }))} placeholder={fr ? 'Ex. Fonction absente sur ce modèle…' : 'E.g. Feature not present on this model…'}/></label>}
        </div>)}
      </fieldset>)}
      {qualitySummary.criticalFailures.length > 0 && <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm font-medium text-destructive" role="alert">{fr ? `Blocage : ${qualitySummary.criticalFailures.length} contrôle(s) critique(s) en échec. Corriger avant restitution.` : `Blocked: ${qualitySummary.criticalFailures.length} critical check(s) failed. Resolve before handover.`}</p>}
      {qualitySummary.missingJustifications.length > 0 && <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">{fr ? `${qualitySummary.missingJustifications.length} point(s) « non applicable » nécessitent une justification écrite.` : `${qualitySummary.missingJustifications.length} not-applicable item(s) need a written reason.`}</p>}
      {qualitySummary.failed > qualitySummary.criticalFailures.length && <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">{fr ? 'Un ou plusieurs contrôles sont en échec. La restitution reste bloquée tant que chaque anomalie n’est pas résolue et retestée.' : 'One or more checks failed. Handover remains blocked until each issue is resolved and retested.'}</p>}
      {qualitySummary.readyForHandover ? <p className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm" role="status">{fr ? 'Tous les contrôles sont renseignés, aucun échec ne subsiste et les points non applicables sont justifiés. Cela ne remplace pas les preuves ni les règles du fabricant.' : 'All checks are complete, no failures remain, and not-applicable items are justified. This does not replace evidence or manufacturer requirements.'}</p> : <p className="text-sm text-muted-foreground" role="status">{fr ? 'Restitution non validée : terminez les contrôles, corrigez les échecs et justifiez chaque point non applicable.' : 'Handover not cleared: complete checks, resolve failures and justify each not-applicable item.'}</p>}
      <div className="flex flex-wrap gap-2"><Button type="button" size="sm" onClick={() => { const payload = { schemaVersion: 1, generatedAt: new Date().toISOString(), checks: repairQualityChecks.map(check => ({ id: check.id, group: check.group, label: check.label, critical: check.critical, status: qualityStatuses[check.id] ?? 'pending', note: qualityNotes[check.id]?.trim() || null })), summary: qualitySummary, disclaimer: fr ? 'Aide-mémoire générique temporaire, non sauvegardé dans le dossier et non assimilable à un certificat de conformité.' : 'Temporary generic checklist, not saved to the case and not a compliance certificate.' }; const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `repairnow-controle-qualite-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); }}>{fr ? 'Exporter le contrôle JSON' : 'Export quality check JSON'}</Button><Button type="button" size="sm" variant="outline" onClick={() => { setQualityStatuses({}); setQualityNotes({}); }}>{fr ? 'Réinitialiser le contrôle qualité' : 'Reset quality control'}</Button></div>
      <p className="text-xs text-muted-foreground">{fr ? 'Cette grille est un aide-mémoire générique, non un certificat de conformité. Elle reste temporaire dans cette page et ne constitue pas un enregistrement du dossier. Les procédures du fabricant et les règles de sécurité priment.' : 'This is a generic checklist, not a compliance certificate. It is temporary on this page and is not saved to the job file. Manufacturer procedures and safety rules take precedence.'}</p>
    </section>
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="knowledge-quiz-title">
      <div><h3 id="knowledge-quiz-title" className="text-lg font-semibold">{fr ? 'Auto-évaluation des bonnes pratiques' : 'Good-practice knowledge check'}</h3><p className="text-sm text-muted-foreground">{fr ? `${knowledgeQuiz.length} questions pour réviser la sécurité, le diagnostic, la compatibilité des pièces et les bonnes pratiques atelier.` : `${knowledgeQuiz.length} questions to review safety, diagnosis, parts compatibility and workshop practice.`}</p></div>
      {knowledgeQuiz.map((question, index) => <fieldset key={question.id} className="space-y-2 border-b pb-3 last:border-0">
        <legend className="text-sm font-medium">{index + 1}. {question.prompt}</legend>
        <div className="grid gap-2">{question.options.map(option => {
          const selected = answers[question.id] === option.id;
          const isCorrect = quizSubmitted && option.id === question.answer;
          const isWrongSelection = quizSubmitted && selected && !isCorrect;
          return <label key={option.id} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm ${isCorrect ? 'border-primary/50 bg-primary/5' : isWrongSelection ? 'border-destructive/50 bg-destructive/5' : 'bg-background'}`}>
            <input type="radio" name={question.id} value={option.id} checked={selected} disabled={quizSubmitted} onChange={() => setAnswers(current => ({ ...current, [question.id]: option.id }))} className="mt-1"/>
            <span>{option.label}</span>
          </label>;
        })}</div>
        {quizSubmitted && <p className="text-sm text-muted-foreground" role="note">{question.explanation}</p>}
      </fieldset>)}
      <div className="flex flex-wrap items-center gap-3">
        {!quizSubmitted ? <Button type="button" disabled={Object.keys(answers).length !== knowledgeQuiz.length} onClick={() => setQuizSubmitted(true)}>{fr ? 'Corriger mes réponses' : 'Check my answers'}</Button> : <><p className="font-semibold" role="status">{fr ? `Résultat : ${quizScore.correct}/${quizScore.total} (${quizScore.percentage} %)` : `Score: ${quizScore.correct}/${quizScore.total} (${quizScore.percentage}%)`}</p><Button type="button" variant="outline" onClick={() => { setAnswers({}); setQuizSubmitted(false); }}>{fr ? 'Recommencer' : 'Try again'}</Button></>}
      </div>
      <p className="text-xs text-muted-foreground">{fr ? 'Exercice pédagogique non certifiant. Le score reste temporaire et n’est pas enregistré dans le compte.' : 'Educational exercise only, not a certification. The score is temporary and is not saved to the account.'}</p>
    </section>
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="knowledge-cases-title">
      <div>
        <h3 id="knowledge-cases-title" className="text-lg font-semibold">{fr ? 'Mises en situation professionnelles' : 'Professional case studies'}</h3>
        <p className="text-sm text-muted-foreground">{fr ? 'Appliquez la méthode à des situations courantes. Chaque réponse est expliquée après correction.' : 'Apply the method to common situations. Each answer is explained after submission.'}</p>
      </div>
      {knowledgeCaseStudies.map((item, index) => {
        const selected = caseAnswers[item.id];
        return <fieldset key={item.id} className="space-y-2 border-b pb-3 last:border-0">
          <legend className="text-sm font-semibold">{index + 1}. {item.title}</legend>
          <p className="text-sm text-muted-foreground">{item.scenario}</p>
          <p className="text-sm font-medium">{item.prompt}</p>
          <div className="grid gap-2">{item.options.map(option => {
            const correct = casesSubmitted && option.id === item.answer;
            const wrong = casesSubmitted && selected === option.id && !correct;
            return <label key={option.id} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm ${correct ? 'border-primary/50 bg-primary/5' : wrong ? 'border-destructive/50 bg-destructive/5' : 'bg-background'}`}>
              <input type="radio" name={item.id} value={option.id} checked={selected === option.id} disabled={casesSubmitted} onChange={() => setCaseAnswers(current => ({ ...current, [item.id]: option.id }))} className="mt-1"/>
              <span>{option.label}</span>
            </label>;
          })}</div>
          {casesSubmitted && <p className="text-sm text-muted-foreground" role="note">{item.explanation}</p>}
        </fieldset>;
      })}
      <div className="flex flex-wrap items-center gap-3">
        {!casesSubmitted ? <Button type="button" disabled={Object.keys(caseAnswers).length !== knowledgeCaseStudies.length} onClick={() => setCasesSubmitted(true)}>{fr ? 'Corriger les mises en situation' : 'Check case studies'}</Button> : <><p className="font-semibold" role="status">{fr ? `Résultat : ${caseScore.correct}/${caseScore.total} (${caseScore.percentage} %)` : `Score: ${caseScore.correct}/${caseScore.total} (${caseScore.percentage}%)`}</p><Button type="button" variant="outline" onClick={() => { setCaseAnswers({}); setCasesSubmitted(false); }}>{fr ? 'Recommencer les cas' : 'Retry case studies'}</Button></>}
      </div>
      <p className="text-xs text-muted-foreground">{fr ? 'Exercice pédagogique : les scénarios sont simplifiés et ne remplacent pas la documentation du modèle ni les procédures de sécurité de l’atelier.' : 'Educational exercise: scenarios are simplified and do not replace model documentation or workshop safety procedures.'}</p>
    </section>
    <p className="text-xs leading-5 text-muted-foreground">{fr ? 'Base de connaissances générale RepairNow, fournie à titre pédagogique. Elle ne remplace ni les manuels de maintenance officiels, ni les procédures du fabricant, ni la formation et les règles de sécurité applicables. Les procédures, couples de serrage, températures, tensions et compatibilités doivent être vérifiés dans la documentation exacte du modèle.' : 'General RepairNow educational reference. It does not replace official service manuals, manufacturer procedures, training or applicable safety rules. Model-specific procedures, torque, temperatures, voltages and compatibility must be checked against the exact model documentation.'}</p>
  </section>;
}

function KnowledgeList({ icon, title, items }: { icon: ReactNode; title: string; items: string[] }) {
  return <section className="space-y-2"><h3 className="flex items-center gap-2 text-sm font-semibold">{icon}{title}</h3><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{items.map(item => <li key={item}>{item}</li>)}</ul></section>;
}
