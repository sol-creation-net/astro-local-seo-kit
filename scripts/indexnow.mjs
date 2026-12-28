#!/usr/bin/env node
/**
 * Zero-dependency IndexNow submission CLI for static Astro / HTML builds.
 * Parses a local sitemap XML (e.g. dist/sitemap-0.xml) and submits all matching URLs
 * to https://api.indexnow.org/indexnow (Bing, Yandex, Seznam, Naver).
 *
 * Usage:
 *   INDEXNOW_HOST="www.example.de" INDEXNOW_KEY="<key>" node scripts/indexnow.mjs dist/sitemap-0.xml
 *
 * @license MIT
 * @author Sol Creation (https://www.sol-creation.net/)
 */

import fs from 'node:fs';
import path from 'node:path';

const host = process.env.INDEXNOW_HOST?.trim();
const key = process.env.INDEXNOW_KEY?.trim();
const sitemapArg = process.argv[2] || 'dist/sitemap-0.xml';
const dryRun = process.argv.includes('--dry-run');

if (!host || !key) {
  console.error('Missing env vars. Set INDEXNOW_HOST and INDEXNOW_KEY.');
  process.exit(1);
}

const sitemapPath = path.resolve(process.cwd(), sitemapArg);
if (!fs.existsSync(sitemapPath)) {
  console.error(`Sitemap not found: ${sitemapPath}`);
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)]
  .map((m) => m[1].trim())
  .filter((u) => {
    try {
      return new URL(u).host === host;
    } catch {
      return false;
    }
  });

const uniqueUrls = [...new Set(urlList)];
if (uniqueUrls.length === 0) {
  console.error(`No URLs matching host "${host}" found in ${sitemapPath}`);
  process.exit(1);
}

const payload = {
  host,
  key,
  keyLocation: `https://${host}/${key}.txt`,
  urlList: uniqueUrls,
};

console.log(`Prepared ${uniqueUrls.length} URLs for ${host}`);
if (dryRun) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

if (!response.ok) {
  const body = await response.text();
  console.error(`IndexNow failed (HTTP ${response.status}): ${body}`);
  process.exit(1);
}

console.log(`IndexNow accepted ${uniqueUrls.length} URLs (HTTP ${response.status}).`);
