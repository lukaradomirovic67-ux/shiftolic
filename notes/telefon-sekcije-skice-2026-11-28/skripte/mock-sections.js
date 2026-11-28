// Phone sketches (390x844): the four tall sections as they are now and with the proposed phone-only CSS.
// Nothing is changed on the site: the proposed CSS is added in the browser only.
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const SHOW = '[data-reveal],[data-reveal-early],[data-reveal-stagger]>*,[data-reveal-early-stagger]>*{opacity:1!important;transform:none!important}';
const P = {
  team: '.team_grid{grid-template-columns:1fr 1fr!important;grid-row-gap:12px!important;grid-column-gap:12px!important}.team_card{height:auto!important;aspect-ratio:3/4}.team_info{left:12px!important;right:12px!important;bottom:12px!important}.team_name{font-size:15px!important}.team_role{font-size:12px!important}.team_hire{padding:16px!important;justify-content:space-between}.team_hire-title{font-size:18px!important;line-height:1.2!important}.team_hire-btn{padding-left:12px!important;padding-right:12px!important}',
  footer: '.footer-v2_offices{flex-direction:row!important;grid-column-gap:10px!important}.footer-v2_office{flex:1 1 0!important;min-height:132px!important;height:132px!important}.footer-v2_office-text{left:12px!important;right:12px!important}.footer-v2_office-title{font-size:13px!important;line-height:1.3!important}.footer-v2_watermark{height:72px!important}.footer-v2_n{width:150px!important;height:150px!important}',
  values: '.careers-values_grid{column-gap:12px!important;row-gap:12px!important}.careers-values_grid>*{flex:0 0 calc(50% - 6px)!important;max-width:calc(50% - 6px)!important;padding:14px!important}.careers-values_grid>*:last-child{flex-basis:100%!important;max-width:100%!important}.careers-values_grid>*:last-child .careers-value_visual{max-width:60%;margin-left:auto;margin-right:auto}.careers-card_title{font-size:17px!important}.careers-card_text{font-size:13px!important;line-height:1.35!important}.careers-value_content{grid-row-gap:4px!important}',
  numbers: '[data-svc-rings] .svc-container::after{height:100vh!important}',
};
const J = [['team', '/about', 'section.section_team'], ['footer', '/', 'footer.footer-v2_component'], ['values', '/careers', 'section.section_careers-values']];
(async () => { const b = await chromium.launch(); const log = {};
  for (const w of [390, 360]) for (const [k, path, sel] of J) for (const mode of ['now', 'new']) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    const css = '<style>' + SHOW + (mode === 'new' ? '@media (max-width:767px){' + P[k] + '}' : '') + '</style>';
    await p.route(u => u.pathname === path && u.host.endsWith('webflow.io'), async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('</head>', css + '</head>') }); });
    await p.goto(B + path + '?mk=' + Date.now(), { waitUntil: 'load' });
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(s => { const e = document.querySelector(s); const q = e.getBoundingClientRect(); return { top: Math.round(q.top + scrollY), h: Math.round(q.height), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }, sel);
    (log[k] = log[k] || {})[mode + w] = r;
    await p.screenshot({ path: `mk-${k}-${mode}-${w}.png`, fullPage: true, clip: { x: 0, y: r.top, width: w, height: r.h } });
    await ctx.close(); }
  // numbers: what the screen shows after the same amount of scrolling, now vs proposed
  for (const mode of ['now', 'new']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    if (mode === 'new') await p.route(u => u.pathname === '/services' && u.host.endsWith('webflow.io'), async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('</head>', '<style>@media (max-width:767px){' + P.numbers + '}</style></head>') }); });
    await p.goto(B + '/services?mk=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => { const e = document.querySelector('section.svc-section-dark.nr-on'); const q = e.getBoundingClientRect(); return { top: Math.round(q.top + scrollY), h: Math.round(q.height) }; });
    (log.numbers = log.numbers || {})[mode] = r; let cur = 0;
    for (const [i, scr] of [0, 1, 2, 3, 4].entries()) { const target = Math.round(r.top + scr * 844 - 60);
      while (cur < target) { const st = Math.min(100, target - cur); await p.mouse.wheel(0, st); cur += st; await p.waitForTimeout(20); }
      await p.waitForTimeout(900); cur = await p.evaluate(() => scrollY); await p.screenshot({ path: `mk-numbers-${mode}-${i}.png` }); }
    await ctx.close(); }
  fs.writeFileSync('mk-log.json', JSON.stringify(log, null, 1)); console.log(JSON.stringify(log)); await b.close(); })();
