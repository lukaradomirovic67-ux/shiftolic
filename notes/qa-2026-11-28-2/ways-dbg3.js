const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/', { waitUntil: 'load' }); await p.waitForTimeout(1000);
  console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.home-ways_card')].map(c => { const svg = c.querySelector('svg'); return { cls: c.className, bg: getComputedStyle(c).backgroundColor, vb: svg && svg.getAttribute('viewBox'), par: svg && svg.getAttribute('preserveAspectRatio'), kids: svg ? [...svg.children].slice(0, 6).map(k => k.tagName + (k.getAttribute('fill') ? ':' + k.getAttribute('fill') : '') + (k.getAttribute('width') ? ' w' + k.getAttribute('width') : '')) : [] }; })), null, 1));
  await b.close(); })();
