const fs = require('fs');
const path = require('path');
const { ROUTES_REGISTRY, BASE_URL } = require('../routes-registry.js');

const TODAY = new Date().toISOString().split('T')[0];

function groupByType(routes) {
  const groups = {};
  for (const r of routes) {
    if (!r.indexable) continue;
    const t = r.type || 'other';
    if (!groups[t]) groups[t] = [];
    groups[t].push(r);
  }
  return groups;
}

function formatSection(title, items) {
  if (!items || items.length === 0) return '';
  const lines = items.map(item => {
    const cleanTitle = (item.titleTemplate || '').split('|')[0].trim();
    return `- **[${cleanTitle}](${BASE_URL}${item.path})**: ${item.descriptionTemplate || ''}`;
  });
  return `## ${title} (${items.length})\n\n${lines.join('\n')}\n`;
}

function generateLlmsFull() {
  const groups = groupByType(ROUTES_REGISTRY);
  const indexableCount = ROUTES_REGISTRY.filter(r => r.indexable).length;

  const content = `# ReliabilityTools.co.in — Complete Machine-Readable Catalog (llms-full.txt)

> Canonical Base URL: ${BASE_URL}
> Total Indexable Resources: ${indexableCount}
> Last Generated: ${TODAY}
> Author / Maintainer: Anil Sharma (Reliability & Asset Management Engineer)

This file provides the complete, canonical URL directory for all calculators, engineering solution hubs, technical articles, industry guides, failure forensics dossiers, and interactive simulators on ReliabilityTools.co.in. All tool URLs end with a trailing slash \`/\` and are pre-rendered as static HTML.

---

${formatSection('Engineering Calculators & Interactive Tools', groups.tool)}
---

${formatSection('Topic Cluster Solution Hubs & Core Pages', groups.utility)}
---

${formatSection('Technical Guides & Reliability Articles', groups.article)}
---

${formatSection('Industry-Specific Reliability Hubs', groups.industry)}
---

${formatSection('Failure Museum Forensic Case Studies', groups.ugc)}
---

${formatSection('Interactive Games & Certification Simulators', groups.game)}
---

${formatSection('Events & Industry Conferences', groups.event)}
`;

  const publicPath = path.resolve(__dirname, '../public/llms-full.txt');
  fs.writeFileSync(publicPath, content, 'utf8');
  console.log(`Generated complete LLM catalog -> public/llms-full.txt (${indexableCount} indexable URLs)`);

  const distDir = path.resolve(__dirname, '../dist');
  if (fs.existsSync(distDir)) {
    const distPath = path.resolve(distDir, 'llms-full.txt');
    fs.writeFileSync(distPath, content, 'utf8');
    console.log(`Generated complete LLM catalog -> dist/llms-full.txt (${indexableCount} indexable URLs)`);
  }
}

generateLlmsFull();
