// Sketch only (nothing saved in Webflow): phone menu with Services open, now vs two compact proposals injected as CSS.
// Measures whether the whole menu fits without scrolling at 360/375/390/430 and takes screenshots.
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const COMMON = `
.w-nav-menu .navbar-dropdown-menu_content{row-gap:12px!important;padding-top:12px!important;padding-bottom:12px!important}
.w-nav-menu .navbar-menu-services_grid{row-gap:8px!important;column-gap:8px!important}
.w-nav-menu .navbar_services-card{padding:14px 16px!important;border-radius:12px!important}
.w-nav-menu .navbar_services-card-text{row-gap:2px!important;padding-right:32px!important}
.w-nav-menu .navbar_services-card-title{font-size:18px!important;line-height:1.2!important}
.w-nav-menu .navbar_services-card-subtitle{font-size:13px!important;line-height:1.35!important}
.w-nav-menu .navbar_services-card-arrow{width:24px!important;height:24px!important;top:14px!important;right:14px!important}
.w-nav-menu .navbar_services-card-arrow svg{width:100%!important;height:100%!important}`;
const A = COMMON;
const Bv = COMMON + `
.w-nav-menu .navbar-menu-services_grid{display:grid!important;grid-template-columns:1fr 1fr!important}
.w-nav-menu .navbar_services-card{padding:12px!important;min-height:0!important}
.w-nav-menu .navbar_services-card-text{padding-right:0!important;padding-top:28px!important}
.w-nav-menu .navbar_services-card-title{font-size:16px!important}
.w-nav-menu .navbar_services-card-subtitle{font-size:12px!important}
.w-nav-menu .navbar_services-card-arrow{top:12px!important;right:auto!important;left:12px!important}`;
const VARIANTS = { now: '', a: A, b: Bv };
(async () => { const b = await chromium.launch(); const res = {};
  for (const [w, h] of [[360, 740], [375, 667], [390, 844], [430, 932]]) for (const [k, css] of Object.entries(VARIANTS)) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto(B + '/about?m=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(900);
    if (css) await p.addStyleTag({ content: css });
    await p.tap('.w-nav-button'); await p.waitForTimeout(800); await p.tap('.w-nav-menu .w-dropdown-toggle'); await p.waitForTimeout(900);
    const m = await p.evaluate(() => { const hd = document.querySelector('.navbar-links_holder'); const arrow = getComputedStyle(document.querySelector('.w-nav-menu .navbar_services-card-arrow'));
      const cards = [...document.querySelectorAll('.w-nav-menu .navbar_services-card')].map(c => Math.round(c.getBoundingClientRect().height));
      const btn = document.querySelector('.navbar2_button.is-menu').getBoundingClientRect();
      return { sh: hd.scrollHeight, ch: hd.clientHeight, over: hd.scrollHeight - hd.clientHeight, cards, arrowPos: arrow.position, btnBottom: Math.round(btn.bottom), vh: innerHeight }; });
    res[`${w}x${h} ${k}`] = m; console.log(w, h, k, JSON.stringify(m));
    if ([360, 390].includes(w)) await p.screenshot({ path: `menu-${k}-${w}.png` });
    await ctx.close(); }
  fs.writeFileSync('menu-sketch.json', JSON.stringify(res, null, 1)); await b.close(); })();
