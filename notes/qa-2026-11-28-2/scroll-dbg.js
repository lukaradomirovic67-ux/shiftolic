const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?sd=' + Date.now(), { waitUntil: 'load' });
  console.log(await p.evaluate(() => { const t = document.querySelector('.home-ways_tabs'); const y = t.getBoundingClientRect().top + scrollY - 70; scrollTo(0, y); return [y, scrollY, document.documentElement.style.overflow, getComputedStyle(document.documentElement).scrollBehavior]; }));
  for (const ms of [200, 1000, 3000]) { await p.waitForTimeout(ms); console.log(ms, await p.evaluate(() => scrollY)); }
  await b.close(); })();
