// Phone 390: record a service change in Home "Four ways" (Design & Development -> Webflow Development), now vs the new script
// injected in this browser only. Writes videos and the tap time so frames can be cut. OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const NEW = fs.readFileSync('/home/user/shiftolic/webflow-assets/site-code/nues-home-ways-phone.js', 'utf8');
(async () => { const b = await chromium.launch(); const meta = {};
  for (const v of ['uzivo']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, recordVideo: { dir: OUT, size: { width: 390, height: 844 } } });
    const t0 = Date.now(); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/?anim=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
    if (v === 'novo') await p.addScriptTag({ content: NEW });
    await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' });
    await p.evaluate(() => { const t = document.querySelector('.home-ways_tabs'); scrollTo(0, t.getBoundingClientRect().top + scrollY - 70); });
    await p.waitForTimeout(3500);
    const tabs = await p.$$('.home-ways_tab'); const tTap = Date.now(); await tabs[1].tap(); await p.waitForTimeout(2200);
    const tabs2 = await p.$$('.home-ways_tab'); const tTap2 = Date.now(); await tabs2[2].tap(); await p.waitForTimeout(2200);
    const path = await p.video().path(); await ctx.close();
    meta[v] = { video: path, tap: (tTap - t0) / 1000, tap2: (tTap2 - t0) / 1000, errs }; console.log(v, JSON.stringify(meta[v])); }
  fs.writeFileSync(OUT + '/meta.json', JSON.stringify(meta, null, 1)); await b.close(); })();
