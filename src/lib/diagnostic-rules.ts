import { z } from 'zod';

export const DIAGNOSTIC_PHOTO_LIMIT = 3;
export const DIAGNOSTIC_PHOTO_BYTES = 4 * 1024 * 1024;
export const diagnosticInputSchema = z.object({
  interventionId: z.string().uuid(),
  description: z.string().trim().min(10).max(2000),
  photos: z.array(z.string().max(5_600_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/)).max(DIAGNOSTIC_PHOTO_LIMIT),
  locale: z.enum(['fr', 'en']),
  consent: z.literal(true),
});
export const diagnosticSchema = z.object({
  diagnosis: z.string().min(1).max(3000),
  checks: z.array(z.string().min(1).max(500)).max(8),
  warnings: z.array(z.string().min(1).max(500)).max(8),
  quoteDescription: z.string().min(10).max(2000),
  minCents: z.number().int().min(0).max(100000000).nullable(),
  maxCents: z.number().int().min(0).max(100000000).nullable(),
  evidence: z.object({
    level: z.enum(['limited', 'partial', 'strong']),
    score: z.number().int().min(0).max(100),
    missing: z.array(z.enum(['device_category', 'brand', 'exact_model', 'initial_issue', 'context', 'photos'])).max(6),
  }).optional(),
  followUpQuestions: z.array(z.string().min(1).max(300)).max(5).optional(),
  safety: z.object({
    level: z.enum(['routine', 'caution', 'stop']),
    flags: z.array(z.enum(['battery_damage', 'smoke_or_fire', 'liquid_ingress', 'overheating', 'electrical_hazard'])).max(5),
    instructions: z.array(z.string().min(1).max(400)).max(5),
  }).optional(),
  deviceReference: z.object({
    category: z.string().max(80).nullable(),
    brand: z.string().max(80).nullable(),
    model: z.string().max(120).nullable(),
    status: z.enum(['complete', 'incomplete']),
    modelSpecificProcedureVerified: z.literal(false),
  }).optional(),
  hypotheses: z.array(z.object({
    title: z.string().min(1).max(160),
    plausibility: z.enum(['weak', 'possible', 'plausible']),
    supportingEvidence: z.array(z.string().min(1).max(300)).max(4),
    missingEvidence: z.array(z.string().min(1).max(300)).max(4),
    validation: z.string().min(1).max(500),
  })).max(4).optional(),
}).superRefine((data, ctx) => {
  if ((data.minCents === null) !== (data.maxCents === null) ||
    (data.minCents !== null && data.maxCents !== null && data.minCents > data.maxCents)) {
    ctx.addIssue({ code: 'custom', message: 'Invalid estimate range' });
  }
});
export type Diagnostic = z.infer<typeof diagnosticSchema>;

export type DiagnosticEvidenceInput = {
  category?: string | null;
  brand?: string | null;
  model?: string | null;
  issue?: string | null;
  description: string;
  photoCount: number;
};

/** Scores the completeness of submitted evidence, never the probability that a hypothesis is true. */
export function assessDiagnosticEvidence(input: DiagnosticEvidenceInput) {
  const missing: Array<'device_category' | 'brand' | 'exact_model' | 'initial_issue' | 'context' | 'photos'> = [];
  let score = 0;
  if (input.category?.trim()) score += 10; else missing.push('device_category');
  if (input.brand?.trim()) score += 10; else missing.push('brand');
  if (input.model?.trim()) score += 20; else missing.push('exact_model');
  if (input.issue?.trim()) score += 10; else missing.push('initial_issue');
  const description = input.description.trim();
  if (description.length >= 120) score += 20;
  else if (description.length >= 45) score += 14;
  else score += 6;
  if (/(depuis|apres|après|pendant|intermittent|intermittente|when|after|during|intermittent)/i.test(description)) score += 10;
  else missing.push('context');
  if (input.photoCount > 0) score += 10; else missing.push('photos');
  // The available signals total 90 raw points; normalize to a clear 0–100 display.
  score = Math.min(100, Math.round((score / 90) * 100));
  return { level: score >= 75 ? 'strong' as const : score >= 45 ? 'partial' as const : 'limited' as const, score, missing };
}


/** Builds safe, targeted questions from the reported symptom and missing evidence. */
export function buildDiagnosticFollowUpQuestions(input: { issue?: string | null; description: string; missing: string[] }): string[] {
  const text = `${input.issue ?? ''} ${input.description}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const questions: string[] = [];
  const add = (question: string) => { if (!questions.includes(question) && questions.length < 5) questions.push(question); };

  if (/batterie|charge|charging|chargeur/.test(text)) {
    add('Le symptôme apparaît-il avec un accessoire de charge compatible connu comme fonctionnel ?');
    add('Le défaut concerne-t-il la charge, l’autonomie, ou les deux ?');
  }
  if (/ecran|display|affichage|noir|fissure|tactile/.test(text)) {
    add('L’appareil émet-il un son, vibre-t-il ou reçoit-il des notifications malgré le défaut d’écran ?');
    add('Le défaut est-il apparu après un choc, une pression ou sans événement particulier ?');
  }
  if (/demarre|allume|power|boot|ne s'allume|ne demarre/.test(text)) {
    add('Un voyant, une vibration, un son ou une réaction quelconque est-il observable au démarrage ?');
    add('Le problème est-il constant ou l’appareil démarre-t-il parfois ?');
  }
  if (/liquide|eau|humide|infiltration|wet/.test(text)) {
    add('Un contact avec un liquide est-il confirmé, et l’appareil a-t-il été éteint depuis ?');
  }
  if (/surchauff|chauffe|temperature|overheat/.test(text)) {
    add('La chaleur inhabituelle apparaît-elle au repos, à la charge ou pendant une utilisation précise ?');
  }
  if (/wifi|bluetooth|reseau|connexion|gps|signal/.test(text)) {
    add('Le problème touche-t-il une seule fonction ou plusieurs connexions de l’appareil ?');
    add('Le défaut se reproduit-il dans un autre lieu ou avec un autre accessoire compatible ?');
  }
  if (/bruit|vibration|claquement|grincement|noise/.test(text)) {
    add('Le bruit apparaît-il au démarrage, pendant une fonction précise ou en continu ?');
  }

  if (input.missing.includes('exact_model')) add('Quelle est la référence exacte du modèle (étiquette ou paramètres), sans communiquer de numéro de série ?');
  if (input.missing.includes('context')) add('Quand le problème a-t-il commencé et dans quelles circonstances précises ?');
  if (input.missing.includes('photos')) add('Pouvez-vous joindre des photos nettes de l’appareil et de la zone concernée, sans données personnelles visibles ?');
  if (input.missing.includes('brand')) add('Quelle est la marque de l’appareil ?');
  if (input.missing.includes('device_category')) add('De quel type d’appareil s’agit-il exactement ?');
  if (questions.length === 0) {
    add('Le défaut est-il permanent ou intermittent ?');
    add('Quelles vérifications non invasives ont déjà été réalisées et avec quel résultat ?');
  }
  return questions.slice(0, 5);
}


/** Deterministic hazard flags that must not depend on the language model. */
export function getDiagnosticSafetyWarnings(text: string): string[] {
  const normalized = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const warnings: string[] = [];
  if (/batterie.{0,24}(gonfl|deform)|gonfl.{0,24}batter|swollen battery|battery.{0,20}swollen|fumee|smoke|siffle|hissing|odeur de brule|burning smell/.test(normalized)) {
    warnings.push('ALERTE SÉCURITÉ : suspicion de batterie endommagée ou d’incident thermique. Arrêter l’utilisation et la charge ; ne pas comprimer, percer, chauffer ni manipuler la batterie. Appliquer la procédure de sécurité de l’atelier.');
  }
  if (/liquide|eau|humide|mouille|infiltration|liquid ingress|water damage|wet device/.test(normalized)) {
    warnings.push('ALERTE LIQUIDE : ne pas connecter ni recharger l’appareil suspect. Documenter les faits et appliquer la procédure fabricant/atelier avant tout essai.');
  }
  if (/surchauff|tres chaud|temperature anormale|chauffe au repos|overheat|abnormal heat|very hot/.test(normalized)) {
    warnings.push('ALERTE THERMIQUE : interrompre les essais et la charge en cas de chaleur inhabituelle. Laisser la situation être évaluée selon la procédure de sécurité adaptée.');
  }
  return [...new Set(warnings)].slice(0, 3);
}
export type DiagnosticInput = z.infer<typeof diagnosticInputSchema>;

// Check decoded bytes as well as the claimed MIME type. No remote URLs are accepted.
export function validDiagnosticImage(url: string): boolean {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+=*)$/.exec(url);
  if (!match?.[1] || !match[2]) return false;
  try {
    const bytes = atob(match[2]);
    if (bytes.length > DIAGNOSTIC_PHOTO_BYTES || bytes.length < 12) return false;
    if (match[1] === 'jpeg') return bytes.charCodeAt(0) === 255 && bytes.charCodeAt(1) === 216 && bytes.charCodeAt(2) === 255;
    if (match[1] === 'png') return bytes.slice(0, 8) === '\x89PNG\r\n\x1a\n';
    return bytes.slice(0, 4) === 'RIFF' && bytes.slice(8, 12) === 'WEBP';
  } catch { return false; }
}

export function canDiagnose(profile: { id: string; verified: boolean } | null, intervention: { repairer_id: string; status: string } | null) {
  return Boolean(profile?.verified && intervention?.repairer_id === profile.id && ['assigned', 'accepted', 'in_progress'].includes(intervention.status));
}
export const checkVerdicts = ['confirmed', 'ruled_out', 'not_done'] as const;
export const diagnosticReviewSchema = z.object({
  id: z.string().uuid(),
  checks: z.array(z.enum(checkVerdicts)).max(8),
  hypothesis: z.enum(['confirmed', 'partly', 'rejected']),
  note: z.string().trim().max(1000),
});
export type DiagnosticReview = z.infer<typeof diagnosticReviewSchema>;
export type DiagnosticRecord = { id: string; at: string; description: string; photoCount: number; result: Diagnostic; review: Omit<DiagnosticReview, 'id'> | null; reviewedAt: string | null };
// A review must give one verdict per proposed check.
export function validReview(result: Diagnostic, review: Pick<DiagnosticReview, 'checks'>) { return review.checks.length === result.checks.length; }


export type DiagnosticSafety = {
  level: 'routine' | 'caution' | 'stop';
  flags: Array<'battery_damage' | 'smoke_or_fire' | 'liquid_ingress' | 'overheating' | 'electrical_hazard'>;
  instructions: string[];
};

/**
 * Deterministic safety triage. It flags reported hazards; it does not infer a
 * confirmed fault. Negated statements such as "pas de fumée" are ignored.
 */
export function assessDiagnosticSafety(text: string): DiagnosticSafety {
  const normalized = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const hasSignal = (pattern: RegExp) => {
    for (const match of normalized.matchAll(new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`))) {
      const before = normalized.slice(Math.max(0, (match.index ?? 0) - 32), match.index ?? 0);
      const sentencePrefix = before.slice(Math.max(before.lastIndexOf(','), before.lastIndexOf('.'), before.lastIndexOf(';')) + 1);
      const negatedInMatch = /\b(?:non|pas|not)\b/.test(match[0]);
      const negatedBefore = /(?:\bpas\s+de|\baucun(?:e)?|\bsans|\bnon|\bn'est\s+pas|\bnest\s+pas|\bne\s+(?:semble|presente|montre)\s+pas|\bnot|\bno|\bnever)\s+(?:de\s+)?$/.test(sentencePrefix);
      if (!negatedInMatch && !negatedBefore) return true;
    }
    return false;
  };
  const flags: DiagnosticSafety['flags'] = [];
  const instructions: string[] = [];

  if (hasSignal(/batterie.{0,28}(?:gonfl|deform)|(?:gonfl|deform).{0,28}batter|swollen battery|battery.{0,20}swollen/)) {
    flags.push('battery_damage');
    instructions.push("Arrêter l'utilisation et la charge. Ne pas comprimer, percer, plier, chauffer ni tenter de retirer la batterie ; appliquer la procédure de sécurité de l'atelier.");
  }
  if (hasSignal(/fumee|smoke|flamme|flames?|incendie|fire|odeur.{0,16}(?:brule|brulee)|burning smell|sifflement.{0,16}(?:batterie|appareil)|hissing/)) {
    flags.push('smoke_or_fire');
    instructions.push("Interrompre immédiatement les essais et la charge, s'éloigner de l'appareil et appliquer les consignes d'urgence locales et la procédure de sécurité de l'atelier.");
  }
  if (hasSignal(/liquide|eau|humide|mouille|infiltration|liquid ingress|water damage|wet device/)) {
    flags.push('liquid_ingress');
    instructions.push("Ne pas connecter ni recharger l'appareil. Ne pas utiliser de chaleur ; le faire évaluer selon la procédure fabricant/atelier avant tout nouvel essai.");
  }
  if (hasSignal(/surchauff|tres chaud|temperature anormale|chauffe au repos|overheat|abnormal heat|very hot/)) {
    flags.push('overheating');
    instructions.push("Interrompre l'utilisation et la charge si la chaleur est inhabituelle. Laisser refroidir à distance de matériaux combustibles et faire évaluer avant reprise.");
  }
  if (hasSignal(/etincelle|arc electrique|choc electrique|decharge electrique|fil denude|conducteur expose|bare wire|electric shock|electrical arcing/)) {
    flags.push('electrical_hazard');
    instructions.push("Ne pas toucher les conducteurs ni poursuivre les essais sous tension. Isoler l'alimentation uniquement si cela peut être fait sans danger et confier l'évaluation à une personne qualifiée.");
  }

  const uniqueFlags = [...new Set(flags)];
  const uniqueInstructions = [...new Set(instructions)];
  return {
    level: uniqueFlags.some(flag => ['battery_damage', 'smoke_or_fire', 'electrical_hazard'].includes(flag)) ? 'stop' : uniqueFlags.length ? 'caution' : 'routine',
    flags: uniqueFlags,
    instructions: uniqueInstructions,
  };
}
