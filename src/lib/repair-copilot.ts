import { buildDiagnosticKnowledgeContext, type KnowledgeArticle } from './repair-knowledge';

export type RepairCopilotSafetyLevel = 'routine' | 'caution' | 'stop';

export type RepairCopilotPlan = {
  mode: 'guided' | 'restricted' | 'stop';
  summary: string;
  checks: Array<{ text: string; source: string }>;
  questions: Array<{ text: string; source: string }>;
  records: Array<{ text: string; source: string }>;
  references: Array<{ id: string; title: string; category: string }>;
  modelValidation: { status: 'complete' | 'incomplete'; deviceLabel: string; checks: string[]; limitation: string };
};

function uniqueByText(items: Array<{ text: string; source: string }>, limit: number) {
  const seen = new Set<string>();
  return items.filter(item => {
    const key = item.text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, limit);
}

// During a caution state, exclude any check that could energize, charge, reset,
// connect, heat, open or physically manipulate the device. Stop means no tests.
const restrictedCheck = /\b(brancher|connecter|alimenter|charger|charge|mise sous tension|allumer|demarrer|redemarrer|reinitialiser|reset|ouvrir|demonter|retirer|debrancher|tester un accessoire|essai de charge|chauffer|presser|appuyer|forcer)\b/i;

/**
 * Builds a source-linked, deterministic work plan from RepairNow's reviewed
 * knowledge articles. It is guidance, not a diagnosis or a substitute for
 * manufacturer service documentation.
 */
export function buildRepairCopilotPlan(input: {
  description: string;
  issue?: string | null;
  safetyLevel?: RepairCopilotSafetyLevel;
  brand?: string | null;
  model?: string | null;
  category?: string | null;
  maxArticles?: number;
}): RepairCopilotPlan {
  const level = input.safetyLevel ?? 'routine';
  const { articles } = buildDiagnosticKnowledgeContext({
    issue: input.issue,
    description: input.description,
    maxArticles: Math.min(4, Math.max(1, input.maxArticles ?? 3)),
  });

  const checks = uniqueByText(articles.flatMap(article => article.checks.map(text => ({ text, source: article.title }))), 6);
  const questions = uniqueByText(articles.flatMap(article => article.questions.map(text => ({ text, source: article.title }))), 5);
  const records = uniqueByText(articles.flatMap(article => article.record.map(text => ({ text, source: article.title }))), 5);
  const references = articles.map((article: KnowledgeArticle) => ({ id: article.id, title: article.title, category: article.category }));
  const brand = input.brand?.trim() || '';
  const model = input.model?.trim() || '';
  const modelValidation: RepairCopilotPlan['modelValidation'] = {
    status: brand && model ? 'complete' : 'incomplete',
    deviceLabel: [brand, model].filter(Boolean).join(' ') || input.category?.trim() || 'Appareil non identifié',
    checks: level === 'stop'
      ? [
          'Conserver la référence déclarée de l’appareil sans le manipuler.',
          'Consulter la procédure de sécurité officielle correspondant à la famille et au modèle avant toute reprise.',
        ]
      : level === 'caution'
        ? [
            'Comparer la référence commerciale avec le code modèle exact indiqué par le fabricant ; ne pas se fier uniquement au nom de gamme.',
            'Vérifier dans la documentation la révision matérielle, la région et la variante réseau applicables.',
            'Comparer sur documentation la référence fabricant de la pièce et sa révision avec le modèle déclaré.',
            'Consulter les exigences officielles de calibration, d’appairage ou de transfert de composants avant de planifier une intervention.',
          ]
        : [
            'Comparer la référence commerciale avec le code modèle exact indiqué par le fabricant ; ne pas se fier uniquement au nom de gamme.',
            'Vérifier la révision matérielle, la région et la variante réseau lorsque ces différences existent pour ce modèle.',
            'Avant commande, comparer la référence fabricant de la pièce et sa révision avec l’appareil ; une ressemblance visuelle ne suffit pas.',
            'Vérifier les exigences de calibration, d’appairage ou de transfert de composants après remplacement dans la documentation officielle.',
            'Après remontage, contrôler les fonctions concernées et l’étanchéité uniquement selon la procédure fabricant applicable.',
          ],
    limitation: 'La base RepairNow ne dispose pas ici d’un catalogue fabricant certifié reliant chaque modèle à ses références de pièces et procédures. Ces contrôles sont une liste de validation, pas une compatibilité confirmée.',
  };

  if (level === 'stop') {
    return {
      mode: 'stop',
      summary: 'Le triage de sécurité impose de suspendre les essais. Appliquer la procédure de sécurité de l’atelier et les consignes du fabricant avant toute reprise.',
      checks: [],
      questions,
      records,
      references,
      modelValidation,
    };
  }

  const safeChecks = level === 'caution' ? checks.filter(item => !restrictedCheck.test(item.text)) : checks;
  return {
    mode: level === 'caution' ? 'restricted' : 'guided',
    summary: level === 'caution'
      ? 'Des précautions sont nécessaires. Le plan est limité à la documentation et aux observations sans alimentation, connexion, ouverture ni manipulation de l’appareil.'
      : 'Plan de vérification proposé à partir des symptômes et des références métier correspondantes. Réaliser une seule vérification à la fois et consigner le résultat.',
    checks: safeChecks,
    questions,
    records,
    references,
    modelValidation,
  };
}
