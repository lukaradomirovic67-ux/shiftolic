// Live staging after the change: arrow color on all 4 services on phone (390, 360), unchanged on 768 and 1440 (rest + hover), JS errors, screenshots. OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const res = {};
  for (const [w, h, m] of [[390, 844, true], [360, 740, true], [768, 1024, true], [1440, 900, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, deviceScaleFactor: w === 390 ? 2 : 1 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?ver=' + Date.now(), { waitUntil: 'load' });
    const html = await p.content(); await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const t = document.querySelector('.home-ways_tabs'); scrollTo(0, t.getBoundingClientRect().top + scrollY - 20); }); await p.waitForTimeout(2500);
    const r = { script: (html.match(/nueshomewaysphone-[\d.]+\.js/) || ['none'])[0], tabs: [] };
    for (let t = 0; t < 4; t++) {
      if (t) { await p.evaluate(i => document.querySelectorAll('.home-ways_tab')[i].click(), t); await p.waitForTimeout(2300); }
      const st = await p.evaluate(() => { const vis = [...document.querySelectorAll('.home-ways_panel')].filter(x => getComputedStyle(x).visibility === 'visible' && x.getAttribute('data-active') === 'true');
        const i = vis[0].querySelector('.arrow-link_icon'); const cs = getComputedStyle(i); const path = i.querySelector('.arrow-swap_cur path');
        return { visible: vis.length, color: cs.color, pathFill: getComputedStyle(path).fill, border: cs.borderTopColor, bg: cs.backgroundColor }; });
      r.tabs.push(st);
      if (w === 390) { const box = await p.evaluate(() => { const l = [...document.querySelectorAll('.home-ways_panel')].find(x => x.getAttribute('data-active') === 'true').querySelector('.arrow-link_component').getBoundingClientRect(); const c = document.querySelector('.home-ways_content').getBoundingClientRect(); return { y: l.top, x: c.left, w: c.width }; });
        await p.screenshot({ path: `${OUT}/posle-${t}.png`, clip: { x: box.x, y: box.y - 22, width: box.w, height: 84 } }); } }
    if (w === 1440) { await p.hover('.home-ways_panel[data-active="true"] .arrow-link_component'); await p.waitForTimeout(600);
      r.hover = await p.evaluate(() => { const i = document.querySelector('.home-ways_panel[data-active="true"] .arrow-link_icon'); const cs = getComputedStyle(i); return { color: cs.color, bg: cs.backgroundColor }; }); }
    r.errs = errs; res[w] = r; console.log(w, JSON.stringify(r)); await ctx.close(); }
  fs.writeFileSync(`${OUT}/verify.json`, JSON.stringify(res, null, 1)); await b.close(); })();
