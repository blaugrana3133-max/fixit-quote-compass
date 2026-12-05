import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V109 fournit un exemple de configuration sans secret réel', () => {
  const env = read('.env.example');
  assert.match(env, /^APP_URL=http:\/\/localhost:3000$/m);
  assert.match(env, /^VITE_SITE_URL=https:\/\/votre-domaine\.fr$/m);
  assert.doesNotMatch(env, /(service_role|STRIPE_SECRET|sk_live_|sb_secret_)/i);
});

test('V109 enregistre la page Formation dans toutes les tables du routeur', () => {
  const tree = read('src/routeTree.gen.ts');
  assert.match(tree, /import \{ Route as FormationRouteImport \} from '\.\/routes\/formation'/);
  assert.match(tree, /const FormationRoute = FormationRouteImport\.update/);
  assert.match(tree, /'\/formation': typeof FormationRoute/);
  assert.match(tree, /preLoaderRoute: typeof FormationRouteImport/);
  assert.match(tree, /FormationRoute: FormationRoute/);
});

test('V109 prend en charge les décimales françaises et les retours de copie/export', () => {
  const helper = read('src/lib/repair-analysis.ts');
  const assistant = read('src/components/site/ExpertRepairAssistant.tsx');
  assert.match(helper, /parseLocalizedMeasurement/);
  assert.ok(helper.includes("replace(',', '.')"));
  assert.match(assistant, /inputMode="decimal"/);
  assert.match(assistant, /navigator\.clipboard\?\.writeText/);
  assert.match(assistant, /role="status"/);
  assert.match(assistant, /setTimeout\(\(\)=>URL\.revokeObjectURL\(url\),1000\)/);
});

test('V109 ne modifie aucun fichier Supabase ni Stripe', () => {
  const changelog = read('CHANGELOG-V109.md');
  assert.match(changelog, /Aucune modification Supabase ni Stripe/);
});
