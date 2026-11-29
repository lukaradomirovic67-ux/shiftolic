// Sketch only (nothing saved in Webflow): the round arrow button in Home "Four ways" on phone, three options, all four services.
// now = live; A = white arrow + light ring; B = white filled circle + dark arrow; C = white arrow, no ring. OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const BASE = '.w-webflow-badge{display:none!important}[data-reveal],[data-reveal-early],[data-reveal-stagger]>*,[data-reveal-early-stagger]>*{opacity:1!important;transform:none!important;filter:none!important}';
const V = {
  now: '',
  A: '@media (max-width:767px){.home-ways_panel .arrow-link_icon{color:#fff!important;border-color:rgba(255,255,255,.5)!important}}',
  B: '@media (max-width:767px){.home-ways_panel .arrow-link_icon{color:rgb(13,25,40)!important;background-color:#fff!important;border-color:#fff!important}}',
  C: '@media (max-width:767px){.home-ways_panel .arrow-link_icon{color:#fff!important;border-color:transparent!important}}',
};
(async () => { const b = await chromium.launch(); const meta = {};
  for (const [vn, css] of Object.entries(V)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?arr=' + Date.now(), { waitUntil: 'load' }); await p.addStyleTag({ content: BASE + css });
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const t = document.querySelector('.home-ways_tabs'); scrollTo(0, t.getBoundingClientRect().top + scrollY - 20); });
    await p.waitForTimeout(800);
    for (let tab = 0; tab < 4; tab++) {
      if (tab) { await p.evaluate(i => document.querySelectorAll('.home-ways_tab')[i].click(), tab); await p.waitForTimeout(2200); }
      const r = await p.evaluate(() => { const panel = [...document.querySelectorAll('.home-ways_panel')].find(x => x.getAttribute('data-active') === 'true');
        const l = panel.querySelector('.arrow-link_component').getBoundingClientRect(); const c = document.querySelector('.home-ways_content').getBoundingClientRect();
        return { ly: l.top + scrollY, cy: c.top + scrollY, ch: c.height, cx: c.left, cw: c.width }; });
      await p.screenshot({ path: `${OUT}/${vn}-row-${tab}.png`, fullPage: true, clip: { x: r.cx, y: r.ly - 22, width: r.cw, height: 84 } });
      if (tab === 0) await p.screenshot({ path: `${OUT}/${vn}-card-0.png`, fullPage: true, clip: { x: 0, y: r.cy - 16, width: 390, height: r.ch + 32 } });
      meta[`${vn} ${tab}`] = r; }
    await ctx.close(); console.log(vn, 'done'); }
  fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta, null, 1)); await b.close(); })();
