// Live staging after restoring the Pricing phone gap: section heights at 360/390/430 must equal QA 28.11 (night) for the 3 lower
// sections and today's approved hero (1571); hero top-to-panels gap 40 px, other gaps 64 px; 768 and 1440 unchanged (80/100 px).
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch(); const res = {};
  for (const [w, h, m] of [[360, 740, true], [390, 844, true], [430, 932, true], [768, 1024, true], [1440, 900, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, reducedMotion: 'reduce' }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(B + '/pricing?pg=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
    res[w] = await p.evaluate(() => ({ sections: [...document.querySelectorAll('main > *, body > header, body > section, .page-wrapper > *')].filter(e => /pr-/.test(e.className)).map(e => e.className.split(' ').slice(0, 2).join('.') + ' ' + Math.round(e.getBoundingClientRect().height)),
      gaps: [...document.querySelectorAll('.pr-container')].map(c => { const k = [...c.children].map(x => x.getBoundingClientRect()); return k.slice(1).map((r, i) => Math.round(r.top - k[i].bottom)).join('/'); }) }));
    res[w].errs = errs; console.log(w, JSON.stringify(res[w])); await ctx.close(); }
  fs.writeFileSync(__dirname + '/verify.json', JSON.stringify(res, null, 1)); await b.close(); })();
