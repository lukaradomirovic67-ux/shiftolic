// Live check: fast taps and autoplay leave exactly one visible panel, fully in place; desktop has no errors.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const [w, h, m] of [[390, 844, true], [1440, 900, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?rp=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const t = document.querySelector('.home-ways_tabs'); scrollTo(0, t.getBoundingClientRect().top + scrollY - 70); }); await p.waitForTimeout(2500);
    const click = i => p.evaluate(i => document.querySelectorAll('.home-ways_tab')[i].click(), i);
    await click(1); await p.waitForTimeout(250); await click(2); await p.waitForTimeout(150); await click(3); await p.waitForTimeout(400); await click(0); await p.waitForTimeout(2000);
    const st = () => p.evaluate(() => [...document.querySelectorAll('.home-ways_panel')].map(x => { const cs = getComputedStyle(x); return [x.getAttribute('data-active'), cs.visibility, (+cs.opacity).toFixed(2), cs.transform === 'none' ? 'none' : 'moved']; }));
    console.log(w, 'after fast taps', JSON.stringify(await st()));
    await p.waitForTimeout(8000); console.log(w, 'after autoplay', JSON.stringify(await st()), 'errors', errs.length);
    await ctx.close(); }
  await b.close(); })();
