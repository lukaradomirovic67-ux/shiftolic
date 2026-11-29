// 1440: the same arrow link at rest and on hover (read only), to keep the phone version in the same family.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?insd=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const get = () => p.evaluate(() => { const panel = [...document.querySelectorAll('.home-ways_panel')].find(x => x.getAttribute('data-active') === 'true');
    const i = panel.querySelector('.arrow-link_icon'); const cs = getComputedStyle(i); return { color: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor, panelColor: getComputedStyle(panel).color }; });
  console.log('rest', JSON.stringify(await get()));
  const sel = '.home-ways_panel[data-active="true"] .arrow-link_component'; await p.locator(sel).scrollIntoViewIfNeeded(); await p.hover(sel); await p.waitForTimeout(600);
  console.log('hover', JSON.stringify(await get()));
  await b.close(); })();
