const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/', { waitUntil: 'load' }); await p.waitForTimeout(1000);
  console.log(JSON.stringify(await p.evaluate(() => { const panel = document.querySelector('.home-ways_panel'); const seen = new Set(); const out = [];
    for (const e of panel.querySelectorAll('*')) { const k = String(e.className); if (seen.has(k)) continue; seen.add(k); const cs = getComputedStyle(e); out.push([e.tagName.toLowerCase(), k.slice(0, 60), cs.color, cs.borderTopColor + ' ' + cs.borderTopWidth + '/' + cs.borderBottomWidth, cs.opacity]); }
    const d = getComputedStyle(document.querySelector('.home-ways_content')); return { panelColor: getComputedStyle(panel).color, contentPad: d.padding, out }; }), null, 1));
  await b.close(); })();
