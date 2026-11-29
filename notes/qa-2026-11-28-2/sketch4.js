// Sketch only (nothing saved in Webflow): 4 phone sections, now vs proposal (CSS injected in this browser only), 390 x 844 and 360 x 740.
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io'; const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const BASE = '.home-ways_layout *,.services-tabs_tabs *,.pr-hero *,.about-timeline *{transition:none!important;animation:none!important}.w-webflow-badge{display:none!important}[data-reveal],[data-reveal-early],[data-reveal-stagger]>*,[data-reveal-early-stagger]>*{opacity:1!important;transform:none!important}';
const M = (css) => `@media (max-width:767px){${css}}`;
const S = {
  ways: { path: '/', sel: 'section.section_home-ways', v: {
    a: M(`.home-ways_deck{max-width:260px!important;margin-left:auto!important;margin-right:auto!important}.home-ways_card-title{font-size:21px!important}.home-ways_card-content{padding:18px!important}.home-ways_content{row-gap:36px!important}`) } },
  timeline: { path: '/about', sel: 'section.about-timeline', v: {
    a: M(`.about-timeline .padding-section-large{padding-top:40px!important;padding-bottom:40px!important}.about-timeline_inner{row-gap:24px!important}
      .about-timeline_step-photo{height:130px!important;object-fit:cover!important;margin-bottom:16px!important}.about-timeline_step-text{margin-top:10px!important}
      .about-timeline_team{margin-top:16px!important;padding-top:16px!important}`),
    b: M(`.about-timeline .padding-section-large{padding-top:40px!important;padding-bottom:40px!important}.about-timeline_inner{row-gap:24px!important}
      .about-timeline_step{display:flex!important;flex-direction:column!important}.about-timeline_step-title{order:1}.about-timeline_step-text{order:2;margin-top:10px!important}
      .about-timeline_team{order:3;margin-top:16px!important;padding-top:16px!important;margin-bottom:20px!important}
      .about-timeline_step-photo{order:4;height:140px!important;object-fit:cover!important;margin-bottom:0!important}`) } },
  tabs: { path: '/services', sel: 'section.services-tabs', v: {
    a: M(`.services-tabs_menu{order:-1!important;margin:24px auto 0!important}.services-tabs_shape{translate:0 90px}.services-tabs_inner{padding-top:28px!important;padding-bottom:32px!important}
      .services-tabs_panel{row-gap:24px!important}.services-tabs_item{padding-top:9px!important;padding-bottom:9px!important;min-height:0!important}`) } },
  pricing: { path: '/pricing', sel: 'header.pr-hero', v: {
    a: M(`.pr-hero{padding-bottom:190px!important}.pr-hero_shape{width:290px!important;height:auto!important}.pr-container{row-gap:40px!important}.pr-hero_top{row-gap:28px!important}`) } } };
(async () => { const b = await chromium.launch(); const res = {};
  for (const [key, s] of Object.entries(S)) for (const [vn, css] of Object.entries({ now: '', ...s.v })) for (const [w, h] of [[390, 844], [360, 740]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(B + s.path + '?sk=' + Date.now(), { waitUntil: 'load' }); await p.addStyleTag({ content: BASE + css });
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 350) { scrollTo(0, y); await new Promise(r => setTimeout(r, 130)); } scrollTo(0, 0); });
    await p.waitForTimeout(2500);
    const box = await p.evaluate(sel => { const e = document.querySelector(sel); const r = e.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; }, s.sel);
    await p.screenshot({ path: `${OUT}/${key}-${vn}-${w}.png`, fullPage: true, clip: { x: 0, y: box.y, width: w, height: box.h } });
    res[`${key} ${vn} ${w}`] = { h: Math.round(box.h), errs: errs.length }; console.log(key, vn, w, Math.round(box.h), errs.length ? errs : '');
    await ctx.close(); }
  fs.writeFileSync(`${OUT}/heights.json`, JSON.stringify(res, null, 1)); await b.close(); })();
