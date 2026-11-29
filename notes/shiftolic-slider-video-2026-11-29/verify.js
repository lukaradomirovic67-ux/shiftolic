// Live staging: Our Work hero slider plays the new Shiftolic video (desktop 1440 and phone 390): source, size, plays, advances
// to the next slide when it ends; screenshots of the Shiftolic slide while playing; JS errors. OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const res = {};
  for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, deviceScaleFactor: 1 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/our-work?sv=' + Date.now(), { waitUntil: 'load' }); await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(2000);
    const idx = await p.evaluate(() => [...document.querySelectorAll('.ow-hs_video')].findIndex(v => /shiftolic/.test(v.getAttribute('data-src') || '')));
    // go to the Shiftolic slide with the slider's own control (bars), like a visitor
    await p.evaluate(i => { const bars = document.querySelectorAll('.ow-hs_bar'); (bars[i] || {}).click && bars[i].click(); }, idx);
    await p.waitForTimeout(6000);
    const st = await p.evaluate(i => { const v = document.querySelectorAll('.ow-hs_video')[i]; return { src: v.currentSrc, w: v.videoWidth, h: v.videoHeight, dur: v.duration, t: v.currentTime, paused: v.paused, active: v.closest('.w-dyn-item').classList.contains('is-active') }; }, idx);
    const box = await p.evaluate(i => { const r = document.querySelectorAll('.ow-hs_video')[i].closest('.ow-hs_slide').getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, width: r.width, height: r.height }; }, idx);
    if (box.width > 10) await p.screenshot({ path: `${OUT}/shiftolic-slide-${w}.png`, clip: box, fullPage: true });
    await p.waitForTimeout(Math.max(0, (st.dur - st.t) * 1000) + 2500);
    const after = await p.evaluate(i => { const items = [...document.querySelectorAll('.ow-hs_item')]; return { activeIndex: items.findIndex(x => x.classList.contains('is-active')), shiftolicIndex: i }; }, idx);
    res[w] = { idx, st, after, errs }; console.log(w, JSON.stringify(res[w])); await ctx.close(); }
  fs.writeFileSync(`${OUT}/verify.json`, JSON.stringify(res, null, 1)); await b.close(); })();
