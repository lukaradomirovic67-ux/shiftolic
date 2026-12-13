// PageSpeed-equivalent run: Lighthouse, all 4 categories, mobile + desktop. Century Gothic served from local copies
// (the Webflow font host is blocked in this environment); everything else is fetched from staging.
// Usage (folder with lighthouse + puppeteer-core installed): node pagespeed.mjs <out.json> [slug,slug]
import lighthouse from 'lighthouse';
import desktop from 'lighthouse/core/config/desktop-config.js';
import * as cl from 'chrome-launcher';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const FONTS = '/home/user/shiftolic/apollo/source/www.apollocorp.com/fonts/';
const pages = JSON.parse(fs.readFileSync('/home/user/shiftolic/apollo/build/pages.json', 'utf8'));
const only = process.argv[3] ? process.argv[3].split(',') : null;
const out = process.argv[2];
const chrome = await cl.launch({ chromePath: '/opt/pw-browsers/chromium', chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}`, defaultViewport: null });
const res = [];
for (const ff of ['mobile', 'desktop']) for (const p of pages) {
  if (only && !only.includes(p.slug || '/')) continue;
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', rq => { const m = rq.url().match(/webflow-files-prod\.global\.ssl\.fastly\.net\/.*-(CenturyGothic\w*)\.woff2/);
    if (m) rq.respond({ status: 200, contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(FONTS + m[1] + '.woff2') });
    else rq.continue(); });
  const url = 'https://apollo-corp-v2.webflow.io/' + p.slug;
  const r = await lighthouse(url, { logLevel: 'error', output: 'json', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] }, ff === 'desktop' ? desktop : undefined, page);
  const L = r.lhr; const s = k => L.categories[k].score === null ? null : Math.round(L.categories[k].score * 100);
  const fails = {}; for (const k of ['accessibility', 'best-practices', 'seo']) fails[k] = L.categories[k].auditRefs.filter(a => a.weight > 0 && L.audits[a.id].score !== null && L.audits[a.id].score < 1).map(a => a.id);
  const perfOpp = L.categories.performance.auditRefs.map(a => L.audits[a.id]).filter(a => a.details?.type === 'opportunity' && (a.metricSavings?.LCP > 0 || a.metricSavings?.FCP > 0)).map(a => a.id);
  const m = id => L.audits[id]?.displayValue;
  const fontFail = L.audits['network-requests']?.details?.items?.filter(i => /woff2/.test(i.url) && i.statusCode !== 200).length;
  res.push({ ff, slug: p.slug || '/', perf: s('performance'), a11y: s('accessibility'), bp: s('best-practices'), seo: s('seo'),
    fcp: m('first-contentful-paint'), lcp: m('largest-contentful-paint'), tbt: m('total-blocking-time'), cls: m('cumulative-layout-shift'), si: m('speed-index'),
    fails, perfOpp, fontFail, runtimeError: L.runtimeError?.code, version: L.lighthouseVersion });
  const x = res.at(-1);
  console.log(ff.padEnd(8), x.slug.padEnd(30), x.perf, x.a11y, x.bp, x.seo, '|', x.lcp, x.tbt, x.cls, '|', [...fails['best-practices'], ...fails.seo].join(','), fontFail ? 'FONTFAIL' + fontFail : '');
  await page.close();
}
fs.writeFileSync(out, JSON.stringify(res, null, 1));
await browser.disconnect(); await chrome.kill();
