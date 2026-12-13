// Lighthouse accessibility (same engine/settings as PageSpeed Insights) on every staging page, mobile + desktop.
// Run from a folder with lighthouse installed: node lighthouse-a11y.mjs <out.json>
import lighthouse from 'lighthouse';
import desktop from 'lighthouse/core/config/desktop-config.js';
import * as cl from 'chrome-launcher';
import fs from 'fs';
const pages = JSON.parse(fs.readFileSync('/home/user/shiftolic/apollo/build/pages.json', 'utf8'));
const out = process.argv[2];
const chrome = await cl.launch({ chromePath: '/opt/pw-browsers/chromium', chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
const res = [];
for (const ff of ['mobile', 'desktop']) for (const p of pages) {
  const url = 'https://apollo-corp-v2.webflow.io/' + p.slug;
  const cfg = ff === 'desktop' ? desktop : undefined;
  const r = await lighthouse(url, { port: chrome.port, onlyCategories: ['accessibility'], logLevel: 'error', output: 'json' }, cfg);
  const lhr = r.lhr; const cat = lhr.categories.accessibility;
  const failed = cat.auditRefs.filter(a => a.weight > 0).map(a => lhr.audits[a.id]).filter(a => a.score !== null && a.score < 1)
    .map(a => ({ id: a.id, title: a.title, items: (a.details?.items || []).slice(0, 6).map(i => i.node?.selector || i.node?.snippet || JSON.stringify(i).slice(0, 120)) }));
  const manual = cat.auditRefs.filter(a => a.group === 'a11y-manual' || lhr.audits[a.id].scoreDisplayMode === 'manual').length;
  res.push({ ff, slug: p.slug || '/', score: Math.round(cat.score * 100), failed, runtimeError: lhr.runtimeError?.code, version: lhr.lighthouseVersion });
  console.log(ff.padEnd(8), (p.slug || '/').padEnd(32), Math.round(cat.score * 100), failed.map(f => f.id).join(', '));
}
fs.writeFileSync(out, JSON.stringify(res, null, 1));
await chrome.kill();
