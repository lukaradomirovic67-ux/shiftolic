// node ftyear.js : footer height and plan-link box with label 2027 vs 2026 (same page, text swapped) at 8 widths
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const W of [1920, 1440, 1280, 991, 768, 600, 375, 320]) {
    const p = await b.newPage({ viewport: { width: W, height: 900 } });
    await p.goto('https://apollo-corp-v2.webflow.io/about', { waitUntil: 'networkidle' }).catch(() => {});
    const m = () => p.evaluate(() => { const a = [...document.querySelectorAll('a.ft-link')].find(x => x.textContent.includes('Multi-Year')); const f = document.querySelector('footer') || a.closest('[class*=footer]');
      const r = a.getBoundingClientRect(); return { txt: a.textContent, footerH: Math.round(f.getBoundingClientRect().height), w: Math.round(r.width), h: Math.round(r.height), lines: a.getClientRects().length }; });
    const now = await m();
    await p.evaluate(() => { const a = [...document.querySelectorAll('a.ft-link')].find(x => x.textContent.includes('Multi-Year')); a.firstChild.textContent = a.firstChild.textContent.replace('2027', '2026'); });
    const old = await m();
    console.log(W, JSON.stringify({ now: [now.footerH, now.w, now.h, now.lines], old2026: [old.footerH, old.w, old.h, old.lines] }));
    await p.close(); }
  await b.close(); })();
