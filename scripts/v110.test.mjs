import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V110 expose des commandes npm pour les tests V109, V110 et la régression complète', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  assert.equal(scripts['test:v109'], 'node --test scripts/v109.test.mjs');
  assert.equal(scripts['test:v110'], 'node --test scripts/v110.test.mjs');
  assert.equal(scripts['test:regression'], 'node --test scripts/v*.test.mjs scripts/preflight.test.mjs');
});

test('V110 affiche la version courante dans l’assistant expert', () => {
  assert.match(read('src/components/site/ExpertRepairAssistant.tsx'), /RepairNow · V110/);
});

test('V110 protège le routage de la page Formation par un test de correspondance', () => {
  assert.match(read('src/test/app-routing.test.tsx'), /matchRoutes\("\/formation"\)/);
  assert.match(read('src/test/app-routing.test.tsx'), /toBe\("\/formation"\)/);
});

test('V110 conserve les garde-fous de configuration sans exposer de secret', () => {
  const env = read('.env.example');
  assert.match(env, /^APP_URL=http:\/\/localhost:3000$/m);
  assert.doesNotMatch(env, /(service_role|STRIPE_SECRET|sk_live_|sb_secret_)/i);
});
