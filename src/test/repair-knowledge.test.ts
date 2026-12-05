import { describe, expect, it } from 'vitest';
import { getKnowledgeArticle, knowledgeCategories, knowledgeCaseStudies, knowledgeQuiz, repairKnowledge, scoreKnowledgeCaseStudies, scoreKnowledgeQuiz, searchKnowledge, buildDiagnosticKnowledgeContext } from '@/lib/repair-knowledge';

describe('repair knowledge base', () => {
  it('provides a broad, categorized set of practical reference cards', () => {
    expect(repairKnowledge.length).toBeGreaterThanOrEqual(12);
    expect(new Set(repairKnowledge.map(article => article.category))).toEqual(new Set(knowledgeCategories));
    for (const article of repairKnowledge) {
      expect(article.questions.length).toBeGreaterThan(0);
      expect(article.checks.length).toBeGreaterThan(0);
      expect(article.stopConditions.length).toBeGreaterThan(0);
      expect(article.record.length).toBeGreaterThan(0);
    }
  });

  it('searches accent-insensitively across titles and keywords', () => {
    expect(searchKnowledge('batterie gonflee').map(article => article.id)).toContain('battery-safety');
    expect(searchKnowledge('écran tactile').map(article => article.id)).toContain('display-touch');
    expect(searchKnowledge('wifi', 'connectivity').map(article => article.id)).toContain('connectivity');
  });

  it('normalizes French ligatures in knowledge searches', () => {
    expect(searchKnowledge('securite manoeuvre', 'electricity').map(article => article.id)).toContain('electrical-safety-france');
  });

  it('ranks title and keyword matches ahead of secondary content matches', () => {
    const results = searchKnowledge('diagnostic avancé usb-c');
    expect(results[0]?.id).toBe('usb-c-power-negotiation');
  });

  it('keeps cached search results isolated from caller mutations', () => {
    const first = searchKnowledge('charge sans fil');
    first.pop();
    expect(searchKnowledge('charge sans fil')[0]?.id).toBe('wireless-charging');
  });

  it('returns the same ranked results for repeated and category-scoped searches', () => {
    const first = searchKnowledge('batterie gonflée');
    const second = searchKnowledge('batterie gonflée');
    expect(second.map(article => article.id)).toEqual(first.map(article => article.id));
    expect(searchKnowledge('batterie gonflée', 'battery').map(article => article.id)).toContain('battery-safety');
    expect(searchKnowledge('batterie gonflée', 'display')).toEqual([]);
  });

  it('preserves partial-word substring matching with the trigram candidate index', () => {
    expect(searchKnowledge('gonflé').map(article => article.id)).toContain('battery-safety');
    expect(searchKnowledge('charge sans fil').map(article => article.id)[0]).toBe('wireless-charging');
    expect(searchKnowledge('diagnostic usb-c', 'charging').map(article => article.id)).toContain('usb-c-power-negotiation');
    expect(searchKnowledge('terme-inexistant-xyz')).toEqual([]);
  });

  it('keeps short-token searches and category ordering unchanged', () => {
    const shortQuery = searchKnowledge('usb');
    expect(shortQuery.length).toBeGreaterThan(0);
    expect(searchKnowledge('usb', 'charging').every(article => article.category === 'charging')).toBe(true);
    expect(searchKnowledge('us', 'charging').map(article => article.id)).toContain('usb-c-power-negotiation');
  });

  it('includes deeper USB-C and camera/audio workshop guidance', () => {
    const usbC = getKnowledgeArticle('usb-c-power-negotiation');
    const cameraAudio = getKnowledgeArticle('camera-audio-diagnosis');
    expect(usbC?.stopConditions.join(' ').toLowerCase()).toContain('court-circuiter');
    expect(usbC?.checks.join(' ').toLowerCase()).toContain('documentation fabricant');
    expect(cameraAudio?.stopConditions.join(' ').toLowerCase()).toContain('enregistrer');
  });

  it('does not return articles outside a selected category', () => {
    expect(searchKnowledge('', 'liquid').every(article => article.category === 'liquid')).toBe(true);
    expect(searchKnowledge('mise à jour', 'liquid')).toEqual([]);
  });


  it('builds a compact, relevant diagnostic knowledge pack from multiple symptom clues', () => {
    const result = buildDiagnosticKnowledgeContext({
      category: 'smartphone', brand: 'Samsung', model: 'Galaxy',
      issue: 'Ne charge plus', description: 'Le téléphone a pris de l’eau et la batterie semble gonflée.',
    });
    expect(result.articles.length).toBeGreaterThan(0);
    expect(result.articles.map(article => article.id)).toContain('battery-safety');
    expect(result.articles.map(article => article.id)).toContain('liquid-damage');
    expect(result.promptContext.length).toBeLessThanOrEqual(6500);
    expect(result.promptContext).toContain('Arrêt / sécurité');
  });

  it('can retrieve a stable article by id', () => {
    expect(getKnowledgeArticle('post-repair-qa')?.title).toContain('qualité');
    expect(getKnowledgeArticle('missing')).toBeUndefined();
  });

  it('keeps the knowledge catalogue referentially consistent and identifiers unique', () => {
    expect(new Set(repairKnowledge.map(article => article.id)).size).toBe(repairKnowledge.length);
    expect(new Set(knowledgeQuiz.map(question => question.id)).size).toBe(knowledgeQuiz.length);
    expect(new Set(knowledgeCaseStudies.map(item => item.id)).size).toBe(knowledgeCaseStudies.length);
    for (const item of knowledgeCaseStudies) expect(getKnowledgeArticle(item.articleId)).toBeDefined();
    for (const question of knowledgeQuiz) {
      expect(question.options.some(option => option.id === question.answer)).toBe(true);
    }
  });

  it('returns the original article object through constant-time ID lookup', () => {
    const article = repairKnowledge[0];
    expect(getKnowledgeArticle(article.id)).toBe(article);
    expect(getKnowledgeArticle('')).toBeUndefined();
  });

  it('scores the learning check and reports an incomplete score safely', () => {
    expect(scoreKnowledgeQuiz({})).toEqual({ correct: 0, total: knowledgeQuiz.length, percentage: 0 });
    const perfect = Object.fromEntries(knowledgeQuiz.map(question => [question.id, question.answer]));
    expect(scoreKnowledgeQuiz(perfect)).toEqual({ correct: knowledgeQuiz.length, total: knowledgeQuiz.length, percentage: 100 });
  });


  it('includes advanced workshop topics and keeps safety guidance explicit', () => {
    expect(getKnowledgeArticle('esd-workspace')?.stopConditions.join(' ')).toContain('improviser');
    expect(getKnowledgeArticle('parts-compatibility')?.checks.join(' ')).toContain('référence');
    expect(getKnowledgeArticle('water-resistance')?.stopConditions.join(' ')).toContain('visuelle');
    expect(getKnowledgeArticle('biometrics-calibration')?.stopConditions.join(' ')).toContain('contourner');
    expect(getKnowledgeArticle('intermittent-faults')).toBeDefined();
  });

  it('provides advanced quiz questions and scores complete case studies', () => {
    expect(knowledgeQuiz.length).toBeGreaterThanOrEqual(12);
    expect(knowledgeCaseStudies.length).toBeGreaterThanOrEqual(5);
    expect(scoreKnowledgeCaseStudies({})).toEqual({ correct: 0, total: knowledgeCaseStudies.length, percentage: 0 });
    const perfect = Object.fromEntries(knowledgeCaseStudies.map(item => [item.id, item.answer]));
    expect(scoreKnowledgeCaseStudies(perfect)).toEqual({ correct: knowledgeCaseStudies.length, total: knowledgeCaseStudies.length, percentage: 100 });
  });

  it('contains explicit safety boundaries for liquid and lithium battery incidents', () => {
    const liquid = getKnowledgeArticle('liquid-damage')!;
    const battery = getKnowledgeArticle('battery-safety')!;
    expect(liquid.stopConditions.join(' ').toLowerCase()).toContain('charger');
    expect(battery.stopConditions.join(' ').toLowerCase()).toContain('gonflée');
  });

  it('adds specialist guidance for wireless charging, location sensors and customer data transfers', () => {
    const wireless = getKnowledgeArticle('wireless-charging')!;
    const location = getKnowledgeArticle('location-sensors')!;
    const backup = getKnowledgeArticle('backup-data-transfer')!;
    expect(wireless.checks.join(' ').toLowerCase()).toContain('alignement');
    expect(wireless.stopConditions.join(' ').toLowerCase()).toContain('chaleur anormale');
    expect(location.stopConditions.join(' ').toLowerCase()).toContain('position');
    expect(backup.stopConditions.join(' ').toLowerCase()).toContain('accord explicite');
    expect(searchKnowledge('charge sans fil')[0]?.id).toBe('wireless-charging');
    expect(searchKnowledge('sauvegarde données')[0]?.id).toBe('backup-data-transfer');
  });

  it('includes new training questions and realistic cases with valid article links', () => {
    expect(knowledgeQuiz.length).toBeGreaterThanOrEqual(15);
    expect(knowledgeCaseStudies.length).toBeGreaterThanOrEqual(7);
    for (const item of knowledgeCaseStudies) expect(getKnowledgeArticle(item.articleId)).toBeDefined();
    expect(knowledgeQuiz.some(question => question.id === 'data-backup')).toBe(true);
    expect(knowledgeCaseStudies.some(item => item.id === 'case-data-loss')).toBe(true);
  });


  it('includes an advanced, safety-first liquid ingress assessment workflow', () => {
    const liquid = getKnowledgeArticle('liquid-ingress-assessment');
    expect(liquid).toBeDefined();
    expect(liquid?.checks.join(' ').toLowerCase()).toContain('ne pas connecter');
    expect(liquid?.stopConditions.join(' ').toLowerCase()).toContain('sèche-cheveux');
    expect(liquid?.stopConditions.join(' ').toLowerCase()).toContain('batterie');
    expect(searchKnowledge('infiltration boisson sucrée', 'liquid')[0]?.id).toBe('liquid-ingress-assessment');
    expect(knowledgeQuiz.some(question => question.id === 'liquid-ingress-followup')).toBe(true);
    expect(knowledgeCaseStudies.some(item => item.id === 'case-liquid-residue' && item.articleId === 'liquid-ingress-assessment')).toBe(true);
  });

  it('adds safe OLED and LCD panel diagnosis guidance and linked training', () => {
    const display = getKnowledgeArticle('display-panel-diagnostics');
    expect(display).toBeDefined();
    expect(display?.checks.join(' ').toLowerCase()).toContain('technologie de dalle');
    expect(display?.checks.join(' ').toLowerCase()).toContain('rétention');
    expect(display?.stopConditions.join(' ').toLowerCase()).toContain('luminosité extrême');
    expect(display?.stopConditions.join(' ').toLowerCase()).toContain('batterie gonflée');
    expect(searchKnowledge('oled burn-in', 'display')[0]?.id).toBe('display-panel-diagnostics');
    expect(knowledgeQuiz.some(question => question.id === 'display-panel-assessment')).toBe(true);
    expect(knowledgeCaseStudies.some(item => item.id === 'case-display-image-retention' && item.articleId === 'display-panel-diagnostics')).toBe(true);
  });

});

describe('electrical knowledge expansion V55', () => {
  it('covers core electrical domains from fundamentals to high-risk specialist systems', () => {
    const ids = [
      'electricity-fundamentals', 'electrical-safety-france', 'low-voltage-installations',
      'high-voltage-systems', 'lockout-tagout-vat', 'electrical-measurement',
      'earthing-protection', 'power-electronics-capacitors', 'photovoltaic-systems',
      'ev-high-voltage', 'motors-industrial-control', 'ups-generators-lightning',
      'electrical-fire-arc-first-aid', 'electrical-design-energy-efficiency', 'hvdc-grid-converters',
      'railway-electrification', 'marine-electrical-systems', 'data-center-critical-power', 'medical-electrical-environments',
    ];
    for (const id of ids) {
      const article = getKnowledgeArticle(id);
      expect(article).toBeDefined();
      expect(article?.category).toBe('electricity');
      expect(article?.questions.length).toBeGreaterThan(0);
      expect(article?.checks.length).toBeGreaterThan(0);
      expect(article?.stopConditions.length).toBeGreaterThan(0);
      expect(article?.record.length).toBeGreaterThan(0);
    }
  });

  it('ranks electrical topics and retains explicit high-risk stop rules', () => {
    expect(searchKnowledge('haute tension poste électrique')[0]?.id).toBe('high-voltage-systems');
    expect(searchKnowledge('panneau solaire photovoltaïque')[0]?.id).toBe('photovoltaic-systems');
    expect(searchKnowledge('VAT multimètre')[0]?.id).toBe('lockout-tagout-vat');
    expect(getKnowledgeArticle('high-voltage-systems')?.stopConditions.join(' ').toLowerCase()).toContain('ne jamais pénétrer');
    expect(getKnowledgeArticle('power-electronics-capacitors')?.stopConditions.join(' ').toLowerCase()).toContain('court-circuiter');
    expect(getKnowledgeArticle('ev-high-voltage')?.stopConditions.join(' ').toLowerCase()).toContain('ne pas toucher');
  });

  it('adds electrical safety assessment and linked case studies', () => {
    const ids = ['electrical-habilitation', 'electrical-vat', 'electrical-capacitor', 'electrical-pv', 'electrical-fallen-line', 'electrical-ev', 'electrical-rail', 'electrical-datacenter', 'electrical-medical'];
    for (const id of ids) expect(knowledgeQuiz.some(question => question.id === id)).toBe(true);
    const caseIds = ['case-ht-substation', 'case-ups-capacitor', 'case-pv-isolation', 'case-ev-crash', 'case-fallen-cable', 'case-rail-catenary', 'case-data-center-feed', 'case-medical-equipment'];
    for (const id of caseIds) {
      const item = knowledgeCaseStudies.find(entry => entry.id === id);
      expect(item).toBeDefined();
      expect(getKnowledgeArticle(item!.articleId)).toBeDefined();
    }
  });
});


describe('specialist electricity curriculum V56', () => {
  it('adds a broad advanced curriculum with structured safety guidance', () => {
    const specialistIds = [
      'electrical-protection-coordination', 'electrical-power-quality', 'electrical-emc-emi',
      'electrical-lightning-surge', 'electrical-atex-explosive-atmospheres', 'electrical-wind-energy',
      'electrical-hydrogen-fuel-cells', 'electrical-nuclear-power', 'electrical-microgrids-islanding',
      'electrical-superconductivity-pulsed-power', 'electrical-lifts-escalators', 'electrical-mining-tunnels',
      'electrical-aerospace-avionics', 'electrical-building-automation', 'electrical-scada-ot-cybersecurity',
      'electrical-earthing-soil', 'electrical-fire-detection-suppression', 'electrical-thermography-predictive',
      'electrical-cable-engineering', 'electrical-esd-static-industrial', 'electrical-wide-bandgap-semiconductors',
      'electrical-power-system-studies',
    ];
    for (const id of specialistIds) {
      const article = getKnowledgeArticle(id);
      expect(article).toBeDefined();
      expect(article?.category).toBe('electricity');
      expect(article?.questions.length).toBeGreaterThan(0);
      expect(article?.checks.length).toBeGreaterThan(0);
      expect(article?.stopConditions.length).toBeGreaterThan(0);
      expect(article?.record.length).toBeGreaterThan(0);
    }
    expect(repairKnowledge.length).toBeGreaterThanOrEqual(69);
    expect(searchKnowledge('ATEX atmosphère explosive')[0]?.id).toBe('electrical-atex-explosive-atmospheres');
    expect(searchKnowledge('hydrogène électrolyseur')[0]?.id).toBe('electrical-hydrogen-fuel-cells');
    expect(searchKnowledge('SCADA cybersécurité industrielle')[0]?.id).toBe('electrical-scada-ot-cybersecurity');
    expect(searchKnowledge('SiC GaN semi-conducteurs')[0]?.id).toBe('electrical-wide-bandgap-semiconductors');
  });

  it('links every new expert case to a knowledge article and adds safe quiz items', () => {
    const newQuizIds = ['v56-atex', 'v56-microgrid', 'v56-ot-cyber', 'v56-hydrogen', 'v56-thermography', 'v56-nuclear', 'v56-lightning', 'v56-lift', 'v56-cem', 'v56-superconducting', 'v56-powerquality', 'v56-aerospace'];
    const newCaseIds = ['v56-case-atex', 'v56-case-hydrogen', 'v56-case-wind', 'v56-case-nuclear', 'v56-case-microgrid', 'v56-case-ot', 'v56-case-thermography', 'v56-case-data-center'];
    for (const id of newQuizIds) expect(knowledgeQuiz.some(question => question.id === id)).toBe(true);
    for (const id of newCaseIds) {
      const item = knowledgeCaseStudies.find(entry => entry.id === id);
      expect(item).toBeDefined();
      expect(getKnowledgeArticle(item!.articleId)).toBeDefined();
    }
    expect(knowledgeQuiz.length).toBeGreaterThanOrEqual(38);
    expect(knowledgeCaseStudies.length).toBeGreaterThanOrEqual(25);
  });
});

describe('specialist electricity curriculum V57', () => {
  it('covers substation equipment, protection, storage, instrumentation and safety systems', () => {
    const ids = [
      'substation-architecture', 'power-transformers', 'switchgear-insulation', 'protection-relays',
      'generator-synchronization', 'battery-energy-storage', 'ev-charging-infrastructure', 'ups-static-switch',
      'functional-safety-sil', 'industrial-instrumentation', 'power-factor-reactive', 'partial-discharge-insulation',
      'electrical-arc-flash-study', 'electrical-earthing-systems', 'electrical-motor-drives',
      'electrical-fire-detection', 'shore-power-marine', 'electrical-data-cabling',
      'electrical-energy-efficiency', 'electrical-maintenance-strategy',
    ];
    for (const id of ids) {
      const article = getKnowledgeArticle(id);
      expect(article).toBeDefined();
      expect(article?.category).toBe('electricity');
      expect(article?.questions.length).toBeGreaterThan(0);
      expect(article?.checks.length).toBeGreaterThan(0);
      expect(article?.stopConditions.length).toBeGreaterThan(0);
      expect(article?.record.length).toBeGreaterThan(0);
    }
    expect(searchKnowledge('transformateur gaz dissous')[0]?.id).toBe('power-transformers');
    expect(searchKnowledge('relais protection déclenchement')[0]?.id).toBe('protection-relays');
    expect(searchKnowledge('stockage BESS batterie')[0]?.id).toBe('battery-energy-storage');
    expect(searchKnowledge('sécurité fonctionnelle SIL')[0]?.id).toBe('functional-safety-sil');
    expect(repairKnowledge.filter(article => article.category === 'electricity').length).toBeGreaterThanOrEqual(61);
    expect(searchKnowledge('entraînement variateur CEM moteur')[0]?.id).toBe('electrical-motor-drives');
  });

  it('adds safe quiz questions and linked expert cases without duplicate identifiers', () => {
    const quizIds = ['v57-substation', 'v57-transformer', 'v57-relay', 'v57-bess', 'v57-evse', 'v57-sil', 'v57-ups', 'v57-earthing', 'v57-arc', 'v57-instrumentation', 'v57-drive', 'v57-maintenance'];
    const caseIds = ['v57-case-substation', 'v57-case-transformer', 'v57-case-bess', 'v57-case-evse', 'v57-case-sis', 'v57-case-ups', 'v57-case-relay', 'v57-case-fire'];
    for (const id of quizIds) expect(knowledgeQuiz.some(question => question.id === id)).toBe(true);
    for (const id of caseIds) {
      const item = knowledgeCaseStudies.find(entry => entry.id === id);
      expect(item).toBeDefined();
      expect(getKnowledgeArticle(item!.articleId)).toBeDefined();
    }
    expect(new Set(repairKnowledge.map(article => article.id)).size).toBe(repairKnowledge.length);
    expect(new Set(knowledgeQuiz.map(question => question.id)).size).toBe(knowledgeQuiz.length);
    expect(new Set(knowledgeCaseStudies.map(item => item.id)).size).toBe(knowledgeCaseStudies.length);
  });
});

describe('encyclopédie mathématique V58', () => {
  it('couvre les mathématiques fondamentales, appliquées et avancées', () => {
    const topics = [
      'math-foundations', 'math-arithmetic-number-theory', 'math-algebra', 'math-linear-algebra',
      'math-calculus', 'math-integral-calculus', 'math-series', 'math-multivariable',
      'math-differential-equations', 'math-complex-analysis', 'math-geometry', 'math-trigonometry',
      'math-probability', 'math-statistics', 'math-distributions', 'math-combinatorics',
      'math-graph-theory', 'math-numerical-analysis', 'math-optimization', 'math-information-theory',
      'math-fourier-signal', 'math-control-systems', 'math-dimensional-analysis', 'math-physics-mechanics',
      'math-relativity-tensors', 'math-topology', 'math-functional-analysis', 'math-measure-theory',
      'math-abstract-algebra', 'math-cryptography', 'math-fractals-chaos', 'math-game-theory',
      'math-machine-learning', 'math-quantum', 'math-advanced-number-theory', 'math-pde',
      'math-geometry-advanced', 'math-finance', 'math-approximation', 'math-millennium-problems',
      'math-set-theory', 'math-category-theory', 'math-algebraic-geometry', 'math-lie-groups',
      'math-stochastic-processes', 'math-navier-stokes-fluid', 'math-optimal-transport',
      'math-random-matrices', 'math-elliptic-modular',
    ];
    for (const id of topics) {
      const article = getKnowledgeArticle(id);
      expect(article).toBeDefined();
      expect(article?.category).toBe('mathematics');
      expect(article?.questions.length).toBeGreaterThan(0);
      expect(article?.checks.length).toBeGreaterThan(0);
      expect(article?.stopConditions.length).toBeGreaterThan(0);
      expect(article?.record.length).toBeGreaterThan(0);
    }
    expect(searchKnowledge('algèbre linéaire matrice déterminant')[0]?.id).toBe('math-linear-algebra');
    expect(searchKnowledge('Bayes probabilité conditionnelle')[0]?.id).toBe('math-probability');
    expect(searchKnowledge('Riemann conjecture nombres premiers')[0]?.id).toBe('math-advanced-number-theory');
    expect(repairKnowledge.filter(article => article.category === 'mathematics').length).toBeGreaterThanOrEqual(49);
    expect(searchKnowledge('P vs NP Navier Stokes problèmes du millénaire')[0]?.id).toBe('math-millennium-problems');
    expect(searchKnowledge('Markov martingale brownien')[0]?.id).toBe('math-stochastic-processes');
    expect(searchKnowledge('courbe elliptique forme modulaire p-adique')[0]?.id).toBe('math-elliptic-modular');
  });

  it('relie les évaluations et cas pratiques à des fiches existantes', () => {
    const quizIds = ['math-v58-proof','math-v58-linear','math-v58-derivative','math-v58-bayes','math-v58-stat','math-v58-fourier','math-v58-numerical','math-v58-dimensions','math-v58-convex','math-v58-crypt','math-v58-open','math-v58-ml'];
    const caseIds = ['math-v58-case-units','math-v58-case-bayes','math-v58-case-conditioning','math-v58-case-correlation','math-v58-case-signal','math-v58-case-optimization','math-v58-case-cryptography','math-v58-case-open-problem'];
    for (const id of quizIds) expect(knowledgeQuiz.some(item => item.id === id)).toBe(true);
    for (const id of caseIds) {
      const item = knowledgeCaseStudies.find(entry => entry.id === id);
      expect(item).toBeDefined();
      expect(getKnowledgeArticle(item!.articleId)?.category).toBe('mathematics');
    }
    expect(new Set(repairKnowledge.map(item => item.id)).size).toBe(repairKnowledge.length);
    expect(new Set(knowledgeQuiz.map(item => item.id)).size).toBe(knowledgeQuiz.length);
    expect(new Set(knowledgeCaseStudies.map(item => item.id)).size).toBe(knowledgeCaseStudies.length);
  });
});
