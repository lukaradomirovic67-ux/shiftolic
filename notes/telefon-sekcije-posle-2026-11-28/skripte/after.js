// After publish: the four sections on the live staging (same capture method as the sketches' "now" shots),
// section heights at 360/390/600/768/1440, overflow check, and the numbers frames after the same scroll distances.
const { chromium } = require('playwright'); const fs = require('fs'); const PFX = process.env.PFX || 'af';
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const SHOW = '[data-reveal],[data-reveal-early],[data-reveal-stagger]>*,[data-reveal-early-stagger]>*{opacity:1!important;transform:none!important}';
const J = [['team', '/about', 'section.section_team'], ['team-careers', '/careers', 'section.section_team'], ['footer', '/', 'footer.footer-v2_component'], ['values', '/careers', 'section.section_careers-values'],
  ['numbers', '/services', 'section.svc-section-dark.nr-on'], ['numbers-dd', '/services/design-development', 'section.nr-on'], ['numbers-ow', '/our-work', 'section.ow-numbers']];
(async () => { const b = await chromium.launch(); const log = {};
  for (const [w, h] of [[390, 844], [360, 740], [600, 900], [768, 1024], [1440, 900]]) for (const [k, path, sel] of J) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000, deviceScaleFactor: w === 390 ? 2 : 1 }); const p = await ctx.newPage();
    await p.route(u => u.pathname === path && u.host.endsWith('webflow.io'), async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('</head>', '<style>' + SHOW + '</style></head>') }); });
    await p.goto(B + path + '?af=' + Date.now(), { waitUntil: 'load' });
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); } scrollTo(0, 0); });
    await p.waitForTimeout(1200);
    const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { top: Math.round(q.top + scrollY), h: Math.round(q.height), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }, sel);
    (log[k] = log[k] || {})[w] = r;
    if (r && w === 390 && !k.startsWith('numbers')) await p.screenshot({ path: `${PFX}-${k}-390.png`, fullPage: true, clip: { x: 0, y: r.top, width: w, height: r.h } });
    if (r && w === 360 && !k.startsWith('numbers')) await p.screenshot({ path: `${PFX}-${k}-360.png`, fullPage: true, clip: { x: 0, y: r.top, width: w, height: r.h } });
    await ctx.close(); }
  // numbers frames on the live page, same scroll distances as the sketch
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  await p.goto(B + '/services?af=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { const e = document.querySelector('section.svc-section-dark.nr-on'); const q = e.getBoundingClientRect(); return { top: Math.round(q.top + scrollY), h: Math.round(q.height) }; });
  let cur = 0;
  for (const [i, scr] of [0, 1, 2, 3, 4].entries()) { const target = Math.round(r.top + scr * 844 - 60);
    while (cur < target) { const st = Math.min(100, target - cur); await p.mouse.wheel(0, st); cur += st; await p.waitForTimeout(20); }
    await p.waitForTimeout(900); cur = await p.evaluate(() => scrollY); await p.screenshot({ path: `${PFX}-numbers-${i}.png` }); }
  await ctx.close();
  fs.writeFileSync(PFX + '-log.json', JSON.stringify(log, null, 1)); console.log(JSON.stringify(log)); await b.close(); })();
