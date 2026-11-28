// Real scrolling on a 390x844 phone: viewport screenshots across a section, to see what a visitor sees.
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const J = [
  ['bp', '/blog/aeo-vs-seo-in-2026-whats-the-difference-and-why-it-matters', 'section.bp-main', [0, 350, 700, 1050]],
  ['cs', '/our-work/trak-pro', 'section.cs-body', [200, 550, 900, 1250]],
  ['nr', '/services', 'section.svc-section-dark.nr-on', [0, 700, 1400, 2100, 2800, 3200]],
  ['tr', '/services/design-development', 'section.section_trusted', [0, 450, 800]],
  ['cv', '/careers', 'section.section_careers-values', [0, 600, 1200]],
  ['bl', '/blog', 'section.ins-list', [-200, 150]],
  ['as', '/about', 'section.about-story', [0, 300, 600]],
];
(async () => { const b = await chromium.launch(); const log = {};
  for (const [k, path, sel, offs] of J) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); await p.goto(B + path + '?lv=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
    const top = await p.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
    let cur = 0; log[k] = { top };
    for (const [i, o] of offs.entries()) { const target = Math.max(0, top + o - 57);
      while (cur < target) { const st = Math.min(120, target - cur); await p.mouse.wheel(0, st); cur += st; await p.waitForTimeout(25); }
      await p.waitForTimeout(1300); cur = await p.evaluate(() => scrollY);
      await p.screenshot({ path: `live/${k}-${i}.png` }); }
    await ctx.close(); }
  fs.writeFileSync('live/log.json', JSON.stringify(log)); console.log(JSON.stringify(log)); await b.close(); })();
