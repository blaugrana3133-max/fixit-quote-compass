import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspectProject } from './preflight-lib.mjs';

function fixture({ sitemap = 'https://example.test/\n', robots = 'User-agent: *\nAllow: /\nSitemap: https://example.test/sitemap.xml\n', legal = 'Contenu final.', routes = '', source = '' } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'repairnow-preflight-'));
  mkdirSync(join(root, 'public'), { recursive: true });
  mkdirSync(join(root, 'src/routes'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: { build: 'vite build', lint: 'eslint .', test: 'vitest run' } }));
  writeFileSync(join(root, 'public/sitemap.xml'), `<urlset><url><loc>${sitemap.trim()}</loc></url></urlset>`);
  writeFileSync(join(root, 'public/robots.txt'), robots);
  writeFileSync(join(root, 'src/routes/mentions-legales.tsx'), legal);
  writeFileSync(join(root, 'src/routes/page.tsx'), routes);
  writeFileSync(join(root, 'src/app.ts'), source);
  return root;
}

test('accepte une configuration locale cohérente', () => {
  const root = fixture();
  try {
    const result = inspectProject({ root, env: { NODE_ENV: 'development', APP_URL: 'https://example.test' } });
    assert.equal(result.errors, 0);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('détecte un domaine APP_URL différent du sitemap', () => {
  const root = fixture();
  try {
    const result = inspectProject({ root, env: { NODE_ENV: 'production', APP_URL: 'https://other.test', SUPABASE_URL: 'https://db.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'public', SUPABASE_SERVICE_ROLE_KEY: 'secret', STRIPE_SECRET_KEY: 'sk_live_secret', LOVABLE_CRON_SECRET: 'x'.repeat(40) } });
    assert.ok(result.findings.some((item) => item.code === 'canonical-domain-mismatch'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('bloque la production lorsque les secrets requis sont absents', () => {
  const root = fixture();
  try {
    const result = inspectProject({ root, env: { NODE_ENV: 'production' } });
    assert.ok(result.errors >= 6);
    assert.ok(result.findings.some((item) => item.code === 'env-missing'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('détecte les secrets serveur exposés avec VITE_', () => {
  const root = fixture({ source: 'const secret = import.meta.env.VITE_STRIPE_SECRET_KEY;' });
  try {
    const result = inspectProject({ root, env: { NODE_ENV: 'development' } });
    assert.ok(result.findings.some((item) => item.code === 'server-secret-exposed'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('signale les documents juridiques incomplets', () => {
  const root = fixture({ legal: 'Responsable de traitement : [à compléter].' });
  try {
    const result = inspectProject({ root, env: { NODE_ENV: 'development' } });
    assert.ok(result.findings.some((item) => item.code === 'legal-placeholder'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('détecte un robots.txt pointant vers un autre sitemap', () => {
  const root = fixture({ robots: 'Sitemap: https://other.test/sitemap.xml\n' });
  try {
    const result = inspectProject({ root, env: { NODE_ENV: 'development', APP_URL: 'https://example.test' } });
    assert.ok(result.findings.some((item) => item.code === 'robots-sitemap-mismatch'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});
