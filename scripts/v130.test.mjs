import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const root = fileURLToPath(new URL('..', import.meta.url));
function runModule(code) {
  return execFileSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', code], { cwd: root, encoding: 'utf8' }).trim();
}
async function runDedupe(notifications) {
  const source = await read('src/lib/operations-rules.ts');
  const start = source.indexOf('export function dedupeRepairerNotifications(');
  const end = source.indexOf('\nexport function summarizeRequests', start);
  assert.ok(start >= 0 && end > start, 'fonction de déduplication présente');
  const fn = source.slice(start, end).replace('export function', 'function')
    .replace('notifications: RepairerNotification[]', 'notifications')
    .replace('): RepairerNotification[] {', ') {')
    .replace('const kept: RepairerNotification[]', 'const kept')
    .replace('new Map<string, number[]>()', 'new Map()');
  return JSON.parse(runModule(`${fn}; const input=${JSON.stringify(notifications)}; console.log(JSON.stringify(dedupeRepairerNotifications(input)));`));
}
const base = { id: '00000000-0000-4000-8000-000000000001', intervention_id: '00000000-0000-4000-8000-000000000010', quote_id: null, type: 'new_intervention', created_at: '2026-12-05T10:00:00.000Z', read_at: null };

test('V130 regroupe les livraisons identiques rapprochées', async () => {
  const result = await runDedupe([base, {...base,id:'00000000-0000-4000-8000-000000000002',created_at:'2026-12-05T10:00:30.000Z'}]);
  assert.deepEqual(result.map(x=>x.id), ['00000000-0000-4000-8000-000000000002']);
});

test('V130 conserve une copie non lue plutôt qu’une copie lue du même événement', async () => {
  const read = {...base,read_at:'2026-12-05T10:01:00.000Z'};
  const unread = {...read,id:'00000000-0000-4000-8000-000000000002',created_at:'2026-12-05T10:00:30.000Z',read_at:null};
  const result = await runDedupe([read, unread]);
  assert.deepEqual(result.map(x=>x.id), [unread.id]);
});

test('V130 ne fusionne pas deux rappels espacés de plus d’une minute', async () => {
  const later = {...base,id:'00000000-0000-4000-8000-000000000002',type:'intervention_reminder',created_at:'2026-12-05T10:05:00.000Z'};
  const result = await runDedupe([{...base,type:'intervention_reminder'}, later]);
  assert.equal(result.length, 2);
});

test('V130 conserve les événements distincts et les dates invalides', async () => {
  const other = {...base,id:'00000000-0000-4000-8000-000000000002',type:'quote_accepted'};
  const invalid = {...base,id:'00000000-0000-4000-8000-000000000003',created_at:'date-invalide'};
  const result = await runDedupe([base, other, invalid]);
  assert.equal(result.length, 3);
});

test('V130 calcule compteur et filtre à partir de la même liste dédoublonnée', async () => {
  const source = await read('src/components/site/NotificationCenter.tsx');
  assert.match(source, /const visibleNotifications = dedupeRepairerNotifications\(notifications\)/);
  assert.match(source, /const unread = visibleNotifications\.filter/);
  assert.match(source, /const rows = unreadOnly \? visibleNotifications\.filter/);
});

test('V130 ne change ni les schémas Supabase, ni les migrations, ni les canaux externes', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v130'], 'node --test scripts/v130.test.mjs');
  const { readdir } = await import('node:fs/promises');
  const migrationFiles = await readdir(new URL('../drizzle/migrations/', import.meta.url));
  assert.equal(migrationFiles.some(name => /v130/i.test(name)), false);
  const component = await read('src/components/site/NotificationCenter.tsx');
  assert.doesNotMatch(component, /sendEmail|sendSms|pushSubscription/);
});
