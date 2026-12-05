import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('le moteur V93 définit des seuils d’attention explicites et distincts', () => {
  const rules = read('src/lib/intervention-sla.ts');
  assert.match(rules, /assigned: 24/);
  assert.match(rules, /accepted: 48/);
  assert.match(rules, /in_progress: 72/);
});

test('les délais sont calculés à partir du dernier événement du statut courant', () => {
  const rules = read('src/lib/intervention-sla.ts');
  assert.match(rules, /find\(event => event\.status === item\.status\)/);
  assert.match(rules, /latest\?\.at \?\? timestamp\(item\.created_at\)/);
});

test('le tableau de bord est réservé aux réparateurs vérifiés et utilise les historiques déjà chargés', () => {
  const workspace = read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(workspace, /const InterventionSlaDashboard = lazy/);
  assert.match(workspace, /data\.profile\?\.verified&&<DeferredWorkspacePanel title=\"Suivi des délais et SLA\"><InterventionSlaDashboard/);
  assert.match(workspace, /historyByIntervention\.get\(i\.id\)/);
});

test('les relances ouvrent un brouillon e-mail sans envoi automatique', () => {
  const component = read('src/components/site/InterventionSlaDashboard.tsx');
  assert.match(component, /window\.location\.href = `mailto:/);
  assert.match(component, /Les relances ouvrent votre application e-mail avec un brouillon non envoyé/);
  assert.doesNotMatch(component, /fetch\(/);
});

test('la moyenne de clôture exclut les dates incohérentes et les événements absents', () => {
  const rules = read('src/lib/intervention-sla.ts');
  assert.match(rules, /completedEvent >= created && completedEvent <= now/);
  assert.match(rules, /completedSampleCount/);
});

test('les données de suivi ne sont ni persistées localement ni ajoutées au schéma serveur', () => {
  const component = read('src/components/site/InterventionSlaDashboard.tsx');
  const rules = read('src/lib/intervention-sla.ts');
  assert.doesNotMatch(component, /localStorage|sessionStorage/);
  assert.doesNotMatch(rules, /supabase|drizzle|\.insert\(|\.update\(/i);
});
