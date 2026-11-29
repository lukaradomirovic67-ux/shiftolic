const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('sketch-ways2.js', 'utf8'); const MERGE = src.split('const MERGE = `')[1].split('`;')[0];
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/', { waitUntil: 'load' }); await p.addStyleTag({ content: MERGE }); await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate(() => { const e = document.querySelector('.home-ways_deck'); const cs = getComputedStyle(e);
    const rules = []; for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (x) { continue; } const walk = (list) => { for (const r of list) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.selectorText && r.selectorText.includes('home-ways_deck') && !r.selectorText.includes('card')) rules.push(r.cssText.slice(0, 200)); } }; walk(rs); }
    return { top: cs.top, bottom: cs.bottom, height: cs.height, display: cs.display, parentDisplay: getComputedStyle(e.parentElement).display, parentCls: e.parentElement.className, rules }; }), null, 1));
  await b.close(); })();
