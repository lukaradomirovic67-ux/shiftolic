// Computed styles of the changed classes at tablet 768 and desktop 1440 (must not change), and phone section heights. OUT=file
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const P = { '/about': ['.about-timeline_inner', '.about-timeline_step-photo', '.about-timeline_step-text', '.about-timeline_team', 'section.about-timeline'],
  '/services': ['.services-tabs_menu', '.services-tabs_inner', '.services-tabs_panel', '.services-tabs_item', '.services-tabs_shape', 'section.services-tabs'],
  '/pricing': ['header.pr-hero', '.pr-hero_shape', '.pr-container', '.pr-hero_top'] };
const PROPS = ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'rowGap', 'height', 'width', 'order', 'bottom'];
(async () => { const b = await chromium.launch(); const out = {};
  for (const [w, h, m] of [[1440, 900, false], [768, 1024, true], [390, 844, true], [360, 740, true]]) for (const [path, sels] of Object.entries(P)) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(B + path + '?cc=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1200);
    out[`${w} ${path}`] = { errs, v: await p.evaluate(([sels, PROPS]) => Object.fromEntries(sels.map(s => { const e = document.querySelector(s); const cs = getComputedStyle(e);
      return [s, s.startsWith('section') || s.startsWith('header') ? Math.round(e.getBoundingClientRect().height) : Object.fromEntries(PROPS.map(k => [k, k === 'height' || k === 'width' ? Math.round(parseFloat(cs[k])) : cs[k]]))]; })), [sels, PROPS]) };
    await ctx.close(); }
  fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1)); console.log('saved', process.env.OUT); await b.close(); })();
