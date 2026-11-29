// Home "Four ways": computed layout of the deck, card, panels at 1440 / 768 (must not change) and 390 / 360 (phone change). OUT=file
const { chromium } = require('playwright'); const fs = require('fs');
const SELS = ['section.section_home-ways', '.home-ways_content', '.home-ways_deck', '.home-ways_card', '.home-ways_card-icon', '.home-ways_panels', '.home-ways_panel', '.home-ways_list-item', '.home-ways_panel .arrow-link_icon'];
(async () => { const b = await chromium.launch(); const out = {};
  for (const [w, h, m] of [[1440, 900, false], [768, 1024, true], [390, 844, true], [360, 740, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, reducedMotion: 'reduce' }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?wc=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
    out[w] = { errs, v: await p.evaluate(SELS => Object.fromEntries(SELS.map(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      return [s, { w: Math.round(r.width), h: Math.round(r.height), pos: cs.position, color: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor, pad: cs.padding, op: cs.opacity }]; })), SELS) };
    await ctx.close(); }
  fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1)); console.log('saved'); await b.close(); })();
