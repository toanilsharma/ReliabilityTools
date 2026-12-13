import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HOST = 'reliabilitytools.co.in';
const KEY = 'f4c8e2a9b1d740638c5e2a1f9d4b7c02';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve(__dirname, '../public/sitemap.xml');

async function submitIndexNow() {
  if (!fs.existsSync(SITEMAP_PATH)) {
    console.error('Sitemap not found at:', SITEMAP_PATH);
    process.exit(1);
  }

  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

  if (urlList.length === 0) {
    console.error('No URLs found in sitemap.xml');
    process.exit(1);
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  console.log(`Submitting ${urlList.length} URLs to IndexNow (${KEY_LOCATION})...`);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  console.log(`IndexNow response: HTTP ${res.status} ${res.statusText}`);
  if (!res.ok) {
    const body = await res.text();
    console.error(body);
    process.exit(1);
  }
}

submitIndexNow().catch((err) => {
  console.error('IndexNow submission failed:', err);
  process.exit(1);
});
