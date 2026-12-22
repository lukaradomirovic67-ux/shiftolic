const { W, ctxFor, chromium } = require('./run.js');
(async () => {
  const b = await chromium.launch();
  const res = {};
  for (const [name, opt] of [['eu-desktop',{loc:'DE'}],['us-desktop',{loc:'US'}],['eu-phone',{loc:'DE',phone:true}],['us-phone',{loc:'US',phone:true}]]) {
    const { ctx } = await ctxFor(b, opt);
    const p = await ctx.newPage();
    await p.goto(W + '/', { waitUntil: 'networkidle' });
    await p.waitForSelector('[data-cookie="banner"]', { state: 'visible', timeout: 8000 });
    await p.waitForTimeout(800);
    await p.screenshot({ path: `shot-${name}.png` });
    res[name] = await p.evaluate(() => {
      const bn = document.querySelector('[data-cookie="banner"]');
      const r = bn.getBoundingClientRect(); const cs = getComputedStyle(bn);
      const vis = el => el.offsetParent !== null;
      const pick = el => { const s = getComputedStyle(el), q = el.getBoundingClientRect(); return { t: el.textContent.trim().replace(/\s+/g,' ').slice(0,200), tag: el.tagName, cls: el.className, w: Math.round(q.width), h: Math.round(q.height), fs: s.fontSize, fw: s.fontWeight, ff: s.fontFamily.split(',')[0], color: s.color, bg: s.backgroundColor, border: s.border, radius: s.borderRadius, pad: s.padding, lh: s.lineHeight }; };
      return {
        box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight, coverPct: Math.round(r.width*r.height/(innerWidth*innerHeight)*100) },
        style: { bg: cs.backgroundColor, color: cs.color, radius: cs.borderRadius, shadow: cs.boxShadow, border: cs.border, pad: cs.padding, z: cs.zIndex, maxW: cs.maxWidth, pos: cs.position, backdrop: cs.backdropFilter },
        parts: [...bn.querySelectorAll('*')].filter(e => vis(e) && (e.children.length === 0 || /^(BUTTON|A)$/.test(e.tagName))).map(pick),
        siteBtn: (() => { const a = document.querySelector('.navbar_component a.button, a.button, .button'); return a ? pick(a) : null; })(),
      };
    });
    await ctx.close();
  }
  // Settings modal, desktop + phone (EU)
  for (const [name, opt] of [['modal-desktop',{loc:'DE'}],['modal-phone',{loc:'DE',phone:true}]]) {
    const { ctx } = await ctxFor(b, opt);
    const p = await ctx.newPage();
    await p.goto(W + '/', { waitUntil: 'networkidle' });
    await p.waitForSelector('[data-cookie="banner"]', { state: 'visible' });
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]');
    await p.waitForTimeout(500);
    await p.screenshot({ path: `shot-${name}.png` });
    res[name] = await p.evaluate(() => { const d = document.querySelector('[data-cookie="dialog"]'); const r = d.getBoundingClientRect(); const s = getComputedStyle(d); const m = getComputedStyle(document.querySelector('[data-cookie="modal"]'));
      return { w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight, bg: s.backgroundColor, radius: s.borderRadius, pad: s.padding, overlay: m.backgroundColor, text: d.innerText.replace(/\n+/g,' | ').slice(0,700),
        btns: [...d.querySelectorAll('button,a')].filter(e=>e.offsetParent!==null).map(e => { const q=e.getBoundingClientRect(), c=getComputedStyle(e); return { t: e.textContent.trim()||e.getAttribute('aria-label'), w: Math.round(q.width), h: Math.round(q.height), fs: c.fontSize, color: c.color, bg: c.backgroundColor }; }) }; });
    await ctx.close();
  }
  // Footer "Cookie settings" link look
  { const { ctx } = await ctxFor(b, { loc:'US' }); const p = await ctx.newPage(); await p.goto(W + '/', { waitUntil:'networkidle' });
    const f = await p.$('.footer-v2_legal-links'); if (f) { await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await f.screenshot({ path: 'shot-footer-links.png' }); }
    await ctx.close(); }
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
