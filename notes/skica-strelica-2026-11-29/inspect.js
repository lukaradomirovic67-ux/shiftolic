// Phone 390: how the arrow link in the active Home "Four ways" panel is built and colored (read only).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?ins=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const panel = [...document.querySelectorAll('.home-ways_panel')].find(x => x.getAttribute('data-active') === 'true');
    const link = panel.querySelector('.arrow-link_icon').closest('a') || panel.querySelector('.arrow-link_icon').parentElement;
    const out = { linkHTML: link.outerHTML.slice(0, 1500), els: [] };
    for (const e of [link, ...link.querySelectorAll('*')]) { const cs = getComputedStyle(e); const rc = e.getBoundingClientRect();
      out.els.push({ tag: e.tagName, cls: e.getAttribute('class'), w: Math.round(rc.width), h: Math.round(rc.height), color: cs.color, bg: cs.backgroundColor, border: cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor, fill: cs.fill, stroke: cs.stroke, op: cs.opacity, trans: cs.transition.slice(0, 120) }); }
    return out; });
  console.log(JSON.stringify(r, null, 1)); await b.close(); })();
