const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('sketch-ways2.js', 'utf8'); const MERGE = src.split('const MERGE = `')[1].split('`;')[0];
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/', { waitUntil: 'load' }); await p.addStyleTag({ content: MERGE }); await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate(() => ['.home-ways_content', '.home-ways_deck', '.home-ways_card', '.home-ways_card-icon', '.home-ways_panels'].map(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return [s, Math.round(r.top), Math.round(r.height), Math.round(r.width), cs.position, cs.height, cs.transform.slice(0, 50), e.getAttribute('style')]; }))));
  await b.close(); })();
