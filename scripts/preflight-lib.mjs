import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const REQUIRED_PRODUCTION_ENV = [
  'APP_URL',
  'VITE_SITE_URL',
  'SUPABASE_URL',
  'SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'STRIPE_SECRET_KEY',
  'LOVABLE_CRON_SECRET',
];

const LEGAL_FILES = [
  'src/routes/mentions-legales.tsx',
  'src/routes/confidentialite.tsx',
  'src/routes/cgu.tsx',
  'src/routes/cookies.tsx',
];

function read(root, relativePath) {
  const path = join(root, relativePath);
  return existsSync(path) ? readFileSync(path, 'utf8') : null;
}

function collectFiles(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(path);
    return /\.(?:ts|tsx|js|mjs|json)$/.test(entry.name) ? [path] : [];
  });
}

export function inspectProject({ root, env = process.env } = {}) {
  const findings = [];
  const production = env.NODE_ENV === 'production' || env.REPAIRNOW_PREFLIGHT_STRICT === '1';
  const add = (level, code, message) => findings.push({ level, code, message });
  const checkFile = (relativePath) => {
    if (!existsSync(join(root, relativePath))) add('error', 'missing-file', `Fichier requis absent : ${relativePath}`);
  };

  for (const path of ['package.json', 'public/robots.txt', 'public/sitemap.xml']) checkFile(path);
  const packageText = read(root, 'package.json');
  if (packageText) {
    try {
      const scripts = JSON.parse(packageText).scripts ?? {};
      for (const name of ['build', 'lint', 'test']) {
        if (typeof scripts[name] !== 'string') add('error', 'missing-script', `Script npm manquant : ${name}`);
      }
    } catch {
      add('error', 'invalid-package', 'package.json ne contient pas un JSON valide.');
    }
  }

  const sitemap = read(root, 'public/sitemap.xml') ?? '';
  const robots = read(root, 'public/robots.txt') ?? '';
  const routeTree = read(root, 'src/routeTree.gen.ts') ?? '';
  const locations = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1]);
  const sitemapUrlCount = [...sitemap.matchAll(/<url(?:\s|>)/g)].length;
  if (!/<urlset\b/i.test(sitemap) || !/<\/urlset\s*>/i.test(sitemap) || sitemapUrlCount !== locations.length) {
    add('error', 'sitemap-xml-structure', 'Le sitemap XML semble incomplet : vérifier urlset et la présence d’un <loc> par URL.');
  }
  let sitemapOrigin = null;
  const declaredRoutes = new Set([...routeTree.matchAll(/\bpath:\s*'([^']+)'/g)].map((match) => match[1]));
  if (!routeTree) add('warning', 'route-tree-missing', 'src/routeTree.gen.ts est absent : impossible de vérifier les routes du sitemap.');
  if (!locations.length) {
    add('error', 'empty-sitemap', 'Le sitemap ne contient aucune URL <loc>.');
  } else {
    const seen = new Set();
    for (const location of locations) {
      try {
        const url = new URL(location);
        if (url.protocol !== 'https:') add('error', 'sitemap-not-https', `URL du sitemap non HTTPS : ${location}`);
        if (url.search || url.hash) add('error', 'sitemap-noncanonical', `URL du sitemap avec paramètres ou fragment : ${location}`);
        if (sitemapOrigin && url.origin !== sitemapOrigin) add('error', 'mixed-sitemap-origins', 'Le sitemap mélange plusieurs domaines.');
        sitemapOrigin ??= url.origin;
        if (seen.has(url.href)) add('error', 'duplicate-sitemap-url', `URL en double dans le sitemap : ${location}`);
        seen.add(url.href);
        if (/\/(?:espace-reparateur|mes-devis|admin|reprendre-devis)(?:\/|$)/i.test(url.pathname)) {
          add('error', 'private-url-indexed', `Une URL privée semble indexée : ${location}`);
        }
        if (routeTree && !declaredRoutes.has(url.pathname)) {
          add('error', 'sitemap-route-missing', `Le sitemap référence une route absente de routeTree.gen.ts : ${url.pathname}`);
        }
      } catch {
        add('error', 'invalid-sitemap-url', `URL invalide dans le sitemap : ${location}`);
      }
    }
  }

  // A blanket Disallow blocks the whole public site from compliant crawlers.
  if (/^\s*Disallow:\s*\/\s*(?:#.*)?$/im.test(robots)) {
    add(production ? 'error' : 'warning', 'robots-blocks-site', 'robots.txt interdit l’exploration de tout le site (Disallow: /).');
  }

  const robotsSitemap = robots.match(/^\s*Sitemap:\s*(\S+)\s*$/im)?.[1];
  if (!robotsSitemap) {
    add('error', 'robots-sitemap-missing', 'robots.txt ne déclare pas de sitemap.');
  } else if (sitemapOrigin) {
    try {
      if (new URL(robotsSitemap).origin !== sitemapOrigin || new URL(robotsSitemap).pathname !== '/sitemap.xml') {
        add('error', 'robots-sitemap-mismatch', 'L’URL du sitemap dans robots.txt ne correspond pas au sitemap du site.');
      }
    } catch {
      add('error', 'robots-sitemap-invalid', 'L’URL Sitemap de robots.txt est invalide.');
    }
  }

  const appUrlValue = env.APP_URL;
  const publicSiteUrlValue = env.VITE_SITE_URL;
  let appOrigin = null;
  if (!appUrlValue) {
    add(production ? 'error' : 'warning', 'app-url-missing', 'APP_URL doit être configurée avec le domaine public définitif.');
  } else {
    try {
      const appUrl = new URL(appUrlValue);
      if (appUrl.protocol !== 'https:' || appUrl.pathname !== '/' || appUrl.search || appUrl.hash) {
        add('error', 'app-url-invalid', 'APP_URL doit être une origine HTTPS seule, sans chemin ni paramètre.');
      }
      appOrigin = appUrl.origin;
      if (/\.lovable\.(?:app|dev)$/i.test(appUrl.hostname)) {
        add(production ? 'error' : 'warning', 'preview-domain', 'APP_URL utilise encore un domaine de prévisualisation Lovable.');
      }
      if (sitemapOrigin && appOrigin !== sitemapOrigin) {
        add(production ? 'error' : 'warning', 'canonical-domain-mismatch', 'APP_URL ne correspond pas au domaine déclaré dans le sitemap.');
      }
    } catch {
      add('error', 'app-url-invalid', 'APP_URL n’est pas une URL valide.');
    }
  }

  if (production) {
    for (const name of REQUIRED_PRODUCTION_ENV) {
      if (!env[name]?.trim()) add('error', 'env-missing', `Variable de production manquante : ${name}`);
    }
    if (env.SUPABASE_URL) {
      try {
        if (new URL(env.SUPABASE_URL).protocol !== 'https:') add('error', 'supabase-url-not-https', 'SUPABASE_URL doit utiliser HTTPS en production.');
      } catch {
        add('error', 'supabase-url-invalid', 'SUPABASE_URL est invalide.');
      }
    }
    if (env.STRIPE_SECRET_KEY && !/^sk_(?:test|live)_/.test(env.STRIPE_SECRET_KEY)) {
      add('error', 'stripe-secret-format', 'STRIPE_SECRET_KEY ne ressemble pas à une clé secrète Stripe attendue.');
    }
    if (env.LOVABLE_CRON_SECRET && env.LOVABLE_CRON_SECRET.length < 32) {
      add('error', 'cron-secret-weak', 'LOVABLE_CRON_SECRET doit contenir au moins 32 caractères.');
    }
  }

  if (!publicSiteUrlValue) {
    add(production ? 'error' : 'warning', 'site-url-missing', 'VITE_SITE_URL doit être configurée au build avec le domaine public définitif.');
  } else {
    try {
      const publicSiteUrl = new URL(publicSiteUrlValue);
      if (publicSiteUrl.protocol !== 'https:' || publicSiteUrl.pathname !== '/' || publicSiteUrl.search || publicSiteUrl.hash) {
        add('error', 'site-url-invalid', 'VITE_SITE_URL doit être une origine HTTPS seule, sans chemin ni paramètre.');
      }
      if (appOrigin && publicSiteUrl.origin !== appOrigin) {
        add(production ? 'error' : 'warning', 'site-url-mismatch', 'VITE_SITE_URL doit correspondre à APP_URL.');
      }
      if (/\.lovable\.(?:app|dev)$/i.test(publicSiteUrl.hostname)) {
        add(production ? 'error' : 'warning', 'site-preview-domain', 'VITE_SITE_URL utilise encore un domaine de prévisualisation Lovable.');
      }
    } catch {
      add('error', 'site-url-invalid', 'VITE_SITE_URL n’est pas une URL valide.');
    }
  }

  const sourceFiles = collectFiles(join(root, 'src'));
  for (const file of sourceFiles) {
    const content = readFileSync(file, 'utf8');
    if (/\bVITE_(?:STRIPE_SECRET_KEY|SUPABASE_SERVICE_ROLE_KEY|LOVABLE_CRON_SECRET)\b/.test(content)) {
      add('error', 'server-secret-exposed', `Une variable secrète semble exposée avec le préfixe VITE_ dans ${file.slice(root.length + 1)}.`);
    }
  }

  for (const path of LEGAL_FILES) {
    const content = read(root, path);
    if (content === null) {
      add(production ? 'error' : 'warning', 'legal-file-missing', `Page juridique requise absente : ${path}`);
      continue;
    }
    if (/Document à compléter|\[à compléter\]|\[contact à compléter\]|\[raison sociale|\[Objet, accès au service/i.test(content)) {
      add(production ? 'error' : 'warning', 'legal-placeholder', `Informations juridiques incomplètes : ${path}`);
    }
  }

  const contactRoute = read(root, 'src/routes/contact.tsx') ?? '';
  if (/formulaire de contact direct n'est pas activé/i.test(contactRoute)) {
    add('warning', 'contact-form-disabled', 'Le formulaire de contact direct est désactivé : vérifier que cette limitation est clairement annoncée aux visiteurs.');
  }

  const routeFiles = collectFiles(join(root, 'src/routes'));
  const previewRefs = routeFiles.filter((file) => /fixfinder-repair-network\.lovable\.app/i.test(readFileSync(file, 'utf8')));
  if (previewRefs.length) {
    add(production ? 'error' : 'warning', 'preview-seo-references', `${previewRefs.length} fichier(s) de routes contiennent encore le domaine de prévisualisation en dur ; utiliser siteUrl() depuis src/lib/site-url.ts.`);
  }

  const errors = findings.filter((item) => item.level === 'error').length;
  const warnings = findings.filter((item) => item.level === 'warning').length;
  return { production, findings, errors, warnings, ok: errors === 0 };
}
