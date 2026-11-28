// Before applying proposal A: where the navbar collapses, how the card arrow svg is sized, and reference screenshots (desktop dropdown + tablet/phone menu).
const { chromium } = require('playwright'); const PFX = process.env.PFX || 'bf';
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch(); const out = {};
  for (const w of [1440, 992, 991, 768, 767]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
    await p.goto(B + '/about?p=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(800);
    out[w] = await p.evaluate(() => { const btn = document.querySelector('.w-nav-button'); const svg = document.querySelector('.navbar_services-card-arrow svg');
      return { burger: getComputedStyle(btn).display !== 'none', collapse: document.querySelector('.w-nav').getAttribute('data-collapse'), svg: svg ? [svg.getAttribute('width'), svg.getAttribute('height'), svg.getAttribute('viewBox')] : null }; });
    if (w === 1440) { // desktop dropdown open
      await p.click('.navbar2_menu-dropdown .w-dropdown-toggle'); await p.waitForTimeout(900);
      await p.screenshot({ path: `desk-${PFX}-1440.png` });
    }
    if (w === 768) { await p.click('.w-nav-button'); await p.waitForTimeout(800); await p.click('.w-nav-menu .w-dropdown-toggle'); await p.waitForTimeout(900); await p.screenshot({ path: `tab-${PFX}-768.png` }); }
    await ctx.close(); }
  console.log(JSON.stringify(out)); await b.close(); })();
