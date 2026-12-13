const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { ROUTES_REGISTRY, BASE_URL } = require('../routes-registry.js');

const FALLBACK_DATE = new Date().toISOString().split('T')[0];
const ROOT_DIR = path.resolve(__dirname, '..');

/**
 * Build a file -> last git commit date (YYYY-MM-DD) lookup in one git call.
 * Falls back safely to FALLBACK_DATE if git history is unavailable.
 */
function buildGitDateMap() {
  const fileDates = new Map();
  try {
    const out = execSync('git log -n 400 --name-only --format="COMMIT:%cs"', {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    let currentDate = null;
    for (const rawLine of out.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('COMMIT:')) {
        currentDate = line.slice(7).trim();
      } else if (currentDate && !fileDates.has(line)) {
        fileDates.set(line, currentDate);
      }
    }
  } catch {
    // Git unavailable (e.g. shallow tarball build): fallback handled per route
  }
  return fileDates;
}

/**
 * Resolve route path to its primary source file for accurate per-URL lastmod.
 */
function resolveRouteSourceFiles(routePath) {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  if (!clean) return ['pages/Home.tsx'];
  if (clean === 'tools') return ['pages/AllTools.tsx', 'constants.tsx'];
  if (clean === 'about') return ['pages/About.tsx'];
  if (clean === 'contact') return ['pages/Contact.tsx'];
  if (clean === 'downloads') return ['pages/Downloads.tsx'];
  if (clean === 'knowledge-hub') return ['pages/KnowledgeHub.tsx'];
  if (clean === 'learning') return ['pages/LearningCenter.tsx', 'data/articles.ts'];
  if (clean === 'interactive-hub') return ['pages/InteractiveHub.tsx'];
  if (clean === 'industries') return ['pages/IndustriesHub.tsx'];
  if (clean === 'solutions') return ['pages/SolutionsHub.tsx'];
  if (clean === 'professors') return ['pages/ProfessorsToolkit.tsx'];
  if (clean === 'press') return ['pages/PressKit.tsx'];
  if (clean === 'embed') return ['pages/WidgetBuilder.tsx'];
  if (clean === 'faq') return ['pages/Faq.tsx'];
  if (clean === 'reliability-engineering-glossary') return ['pages/Glossary.tsx'];
  if (clean === 'methodology') return ['pages/Methodology.tsx'];
  if (clean === 'skill-test') return ['pages/SkillTest/Landing.tsx'];
  if (clean === 'play') return ['pages/Play/PlayHub.tsx'];
  if (clean === 'failure-museum') return ['pages/FailureMuseum/FailureMuseumHub.tsx'];
  if (clean === 'events' || clean === 'events/jobs-digest') return ['pages/Events/EventsHub.tsx'];
  if (clean === 'benchmarks') return ['pages/Benchmarks/BenchmarksHub.tsx'];
  if (clean === 'api/docs') return ['pages/Api/ApiDocs.tsx'];
  if (clean.startsWith('learning/')) return ['data/articles.ts', 'pages/ArticleView.tsx'];
  if (clean.startsWith('industries/')) return ['pages/IndustryView.tsx'];
  if (clean.startsWith('solutions/')) return ['pages/Solutions/SolutionView.tsx'];
  if (clean.startsWith('failure-museum/')) return ['pages/FailureMuseum/FailureCaseDetail.tsx'];
  if (clean.startsWith('legal/')) return ['pages/Legal.tsx'];
  if (clean.startsWith('tools/')) return ['scripts/prerender.js', 'routes-registry.ts'];
  return ['routes-registry.ts'];
}

function getRouteLastMod(routePath, gitDates) {
  const candidates = resolveRouteSourceFiles(routePath);
  for (const rel of candidates) {
    if (gitDates.has(rel)) return gitDates.get(rel);
  }
  return gitDates.get('routes-registry.ts') || FALLBACK_DATE;
}

function generateSitemapXml() {
  const gitDates = buildGitDateMap();
  const indexableRoutes = ROUTES_REGISTRY.filter(route => route.indexable);

  const urlBlocks = indexableRoutes.map(entry => {
    const loc = `${BASE_URL}${entry.path}`;
    const priority = entry.sitemapPriority.toFixed(1);
    const lastmod = getRouteLastMod(entry.path, gitDates);
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urlBlocks}
</urlset>`;
}

function writeSitemaps() {
  const xml = generateSitemapXml();
  const indexableCount = ROUTES_REGISTRY.filter(r => r.indexable).length;

  const publicPath = path.resolve(__dirname, '../public/sitemap.xml');
  fs.writeFileSync(publicPath, xml, 'utf8');
  console.log(`Generated canonical sitemap -> public/sitemap.xml (${indexableCount} URLs from routes-registry)`);

  const distDir = path.resolve(__dirname, '../dist');
  if (fs.existsSync(distDir)) {
    const distPath = path.resolve(distDir, 'sitemap.xml');
    fs.writeFileSync(distPath, xml, 'utf8');
    console.log(`Generated canonical sitemap -> dist/sitemap.xml (${indexableCount} URLs from routes-registry)`);
  }
}

writeSitemaps();
