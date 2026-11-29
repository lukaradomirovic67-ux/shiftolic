const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate(() => ['.home-ways_deck', '.home-ways_card', '.home-ways_card-icon', '.home-ways_card-icon svg', '.home-ways_card-content'].map(s => { const e = document.querySelector(s); const cs = getComputedStyle(e);
    return [s, cs.position, cs.width, cs.height, cs.aspectRatio, cs.top, cs.left, cs.transform.slice(0, 40), e.getAttribute('style'), cs.maxWidth, cs.minHeight]; })), null, 0));
  await b.close(); })();
