import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { inspectProject } from './preflight-lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const result = inspectProject({ root });

console.log(`RepairNow — contrôle de préproduction (${result.production ? 'strict / production' : 'local'})`);
for (const item of result.findings) {
  const label = item.level === 'error' ? 'ERREUR' : 'À FAIRE';
  console.log(`[${label}] ${item.message}`);
}
if (!result.findings.length) console.log('[OK] Aucun problème détecté par les contrôles statiques.');
console.log(`Bilan : ${result.errors} erreur(s), ${result.warnings} point(s) à vérifier.`);
if (!result.ok) process.exitCode = 1;
