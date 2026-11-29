// Phone 390: exact frames of a service change in Home "Four ways" (D&D -> Webflow Development): all running animations are paused
// right after the tap and stepped to fixed times. Now vs the new script (injected in this browser only). OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const NEW = fs.readFileSync(process.env.SCRIPT || '/home/user/shiftolic/webflow-assets/site-code/nues-home-ways-phone.js', 'utf8');
const T = [0, 150, 300, 450, 550, 650, 750, 850, 950, 1100, 1300];
(async () => { const b = await chromium.launch();
  for (const v of (process.env.ONLY || 'sada,novo').split(',')) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); const p = await ctx.newPage();
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?fr=' + Date.now(), { waitUntil: 'load' });
    if (v === 'novo' && !process.env.LIVE) await p.addScriptTag({ content: NEW });
    await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' });
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const t = document.querySelector('.home-ways_tabs'); scrollTo(0, t.getBoundingClientRect().top + scrollY - 70); });
    await p.waitForTimeout(3000);
    console.log(v, 'scrollY', await p.evaluate(() => scrollY));
    await p.evaluate(() => document.querySelectorAll('.home-ways_tab')[1].click());
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => { document.getAnimations().forEach(a => a.pause()); r(); })));
    for (const t of T) {
      await p.evaluate(t => document.getAnimations().forEach(a => { try { const d = a.effect.getTiming().delay || 0; a.currentTime = t; } catch (e) {} }), t);
      await p.waitForTimeout(60);
      await p.screenshot({ path: `${OUT}/${v}-${String(t).padStart(4, '0')}.png`, clip: { x: 0, y: 140, width: 390, height: 704 } }); }
    await ctx.close(); console.log(v, 'done'); }
  await b.close(); })();
