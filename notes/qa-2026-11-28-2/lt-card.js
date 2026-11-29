// Let's talk: height of the white form card on phones vs the visible area under the fixed navbar.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[360, 740], [375, 667], [390, 844], [430, 932]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/lets-talk', { waitUntil: 'load' }); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const c = document.querySelector('.lt-form'); const n = document.querySelector('.w-nav, .navbar2_component'); return { card: Math.round(c.getBoundingClientRect().height), nav: Math.round(n.getBoundingClientRect().height), vh: innerHeight }; });
    console.log(w + 'x' + h, JSON.stringify(r), 'visible under navbar', r.vh - r.nav, r.card <= r.vh - r.nav ? 'FITS' : 'over by ' + (r.card - (r.vh - r.nav)));
    await ctx.close(); }
  await b.close(); })();
