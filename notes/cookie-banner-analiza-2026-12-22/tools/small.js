const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const out = {};
  for (const [w,h] of [[360,640],[375,667],[390,844]]) {
    const ctx = await b.newContext({ viewport:{width:w,height:h}, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
    await ctx.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body:'loc=DE\n' })); await ctx.route(/google/, r => r.abort());
    const p = await ctx.newPage(); await p.goto('https://www.nues.agency/', { waitUntil:'networkidle' });
    await p.waitForSelector('[data-cookie="banner"]', { state:'visible' }); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const bn = document.querySelector('[data-cookie="banner"]').getBoundingClientRect(); const c = [...document.querySelectorAll('a.button')].find(a => /Strategist/.test(a.textContent)).getBoundingClientRect();
      return { bannerH: Math.round(bn.height), coverPct: Math.round(bn.height*bn.width/(innerWidth*innerHeight)*100), ctaVisibleAboveBanner: c.bottom <= bn.top, ctaY: Math.round(c.top), bannerTop: Math.round(bn.top) }; });
    if (w === 360) await p.screenshot({ path: 'shot-eu-360.png' });
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(400);
    r.modal = await p.evaluate(() => { const d = document.querySelector('[data-cookie="dialog"]'); const q = d.getBoundingClientRect(); const s = getComputedStyle(d); return { h: Math.round(q.height), top: Math.round(q.top), bottom: Math.round(q.bottom), vh: innerHeight, overflowY: s.overflowY, maxH: s.maxHeight, scrollable: d.scrollHeight > d.clientHeight }; });
    if (w === 360) await p.screenshot({ path: 'shot-modal-360.png' });
    out[w+'x'+h] = r; await ctx.close(); }
  // keyboard: where is the banner in tab order, and is focus visible on its buttons
  { const ctx = await b.newContext({ viewport:{width:1440,height:900} }); await ctx.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body:'loc=DE\n' })); await ctx.route(/google/, r => r.abort());
    const p = await ctx.newPage(); await p.goto('https://www.nues.agency/', { waitUntil:'networkidle' }); await p.waitForSelector('[data-cookie="banner"]', { state:'visible' });
    let n = 0, hit = null; for (; n < 400; n++) { await p.keyboard.press('Tab'); const inB = await p.evaluate(() => !!document.activeElement.closest('[data-cookie="banner"]')); if (inB) { hit = n + 1; break; } }
    const focusStyle = await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return { el: e.textContent.trim(), outline: s.outline, outlineOffset: s.outlineOffset, boxShadow: s.boxShadow }; });
    await p.screenshot({ path: 'shot-focus.png', clip: { x:0, y:620, width:480, height:280 } });
    const total = await p.evaluate(() => [...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e => e.offsetParent !== null || getComputedStyle(e).position==='fixed').length);
    out.keyboard = { tabsToReachBanner: hit, focusablesOnPage: total, focusStyle, bannerRole: await p.getAttribute('[data-cookie="banner"]','role'), bannerLabel: await p.getAttribute('[data-cookie="banner"]','aria-label') };
    await ctx.close(); }
  console.log(JSON.stringify(out, null, 1)); await b.close(); })();
