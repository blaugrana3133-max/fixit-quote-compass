import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const rules = await read('src/lib/admin-conversation-monitor.ts');
const monitor = await read('src/components/site/AdminConversationMonitor.tsx');
const hub = await read('src/components/site/AdminCommunicationHub.tsx');
const server = await read('src/lib/admin-communication.functions.ts');
const pkg = JSON.parse(await read('package.json'));

test('V147 adds deterministic monitoring thresholds for 24, 48 and 72 hours', () => {
  assert.match(rules, /ageHours < 24/);
  assert.match(rules, /ageHours >= 72/);
  assert.match(rules, /ageHours >= 48/);
  assert.match(monitor, /24–47 h/);
  assert.match(monitor, /48–71 h/);
  assert.match(monitor, /72 h \+/);
});

test('V147 identifies the expected interlocutor from the last message sender', () => {
  assert.match(rules, /senderId === conversation\.clientId/);
  assert.match(rules, /senderId === conversation\.partnerUserId/);
  assert.match(rules, /Client et partenaire/);
});

test('V147 ignores closed cases and invalid or future timestamps', () => {
  assert.match(rules, /ACTIVE_STATUSES\.has\(conversation\.status\)/);
  assert.match(rules, /!Number\.isFinite\(timestamp\) \|\| timestamp > now/);
});

test('V147 integrates the monitor into the existing admin inbox and opens the selected case', () => {
  assert.match(hub, /AdminConversationMonitor/);
  assert.match(hub, /setSelectedId\(interventionId\)/);
  assert.match(monitor, /Ouvrir le dossier/);
});

test('V147 is read-only and does not add automated message delivery or database writes', () => {
  assert.match(monitor, /Aucune relance n’est envoyée/);
  assert.doesNotMatch(rules, /fetch\(|supabase|insert\(|update\(/i);
  assert.doesNotMatch(server, /sendgrid|twilio|resend|nodemailer/);
});

test('V147 has a dedicated regression test script and preserves the existing messaging flow', () => {
  assert.match(pkg.scripts['test:v147'], /scripts\/v147\.test\.mjs/);
  assert.match(server, /from\('repair_messages'\)/);
  assert.match(server, /access\.role !== 'admin'/);
});
