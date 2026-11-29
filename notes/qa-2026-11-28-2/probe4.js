// Phone 390: inner structure (children with heights, margins, paddings) of the 4 sections to sketch.
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const T = [['/', 'section.section_home-ways'], ['/about', 'section.about-timeline'], ['/services', 'section.services-tabs'], ['/pricing', 'header.pr-hero']];
(async () => { const b = await chromium.launch();
  for (const [path, sel] of T) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    await p.goto(B + path + '?pr=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
    const out = await p.evaluate((sel) => { const root = document.querySelector(sel); const top = root.getBoundingClientRect().top;
      const rows = []; const walk = (e, d) => { if (d > 5) return; const r = e.getBoundingClientRect(); if (r.height < 8) return; const cs = getComputedStyle(e);
        rows.push(`${'  '.repeat(d)}${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).slice(0, 3).join('.')} y=${Math.round(r.top - top)} h=${Math.round(r.height)} w=${Math.round(r.width)} pad=${cs.paddingTop}/${cs.paddingBottom} mar=${cs.marginTop}/${cs.marginBottom} gap=${cs.rowGap} disp=${cs.display}${cs.flexDirection !== 'row' ? ' ' + cs.flexDirection : ''} order=${cs.order}`);
        if (r.height > 30) for (const c of e.children) walk(c, d + 1); };
      walk(root, 0); return rows.slice(0, 70).join('\n'); }, sel);
    console.log('\n=== ' + path + ' ' + sel + '\n' + out); await ctx.close(); }
  await b.close(); })();
