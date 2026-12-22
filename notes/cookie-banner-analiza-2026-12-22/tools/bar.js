const { chromium } = require('playwright'); const fs = require('fs');
const urls = fs.readFileSync('urls.txt','utf8').trim().split('\n');
const CSS = `@media (min-width:992px){[data-cookie="banner"]{max-width:none!important;width:auto!important;left:20px!important;right:20px!important;bottom:20px!important;display:grid!important;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;column-gap:24px;padding:16px 16px 16px 24px!important}
[data-cookie="banner"]>*{margin:0!important}[data-cookie="banner"] .cookie-banner_actions{margin:0!important}}`;
(async () => { const b = await chromium.launch(); const res = {};
  for (const [w,h] of [[1280,720],[1366,768],[1440,900]]) {
    const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor: w===1366?2:1 });
    await ctx.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body:'loc=DE\n' })); await ctx.route(/google|challenges\.cloudflare/, r => r.abort());
    await ctx.addInitScript(css => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }), CSS);
    const hits = []; let bh = null;
    for (const u of (w===1366 ? urls : urls.slice(0,1))) { const p = await ctx.newPage(); try { await p.goto(u, { waitUntil:'networkidle', timeout:45000 }); } catch(e) {}
      try { await p.waitForSelector('[data-cookie="banner"]', { state:'visible', timeout:5000 }); } catch(e) {} await p.waitForTimeout(1500);
      const r = await p.evaluate(() => { const bn = document.querySelector('[data-cookie="banner"]'); const B = bn.getBoundingClientRect();
        const hit = [...document.querySelectorAll('a, button')].filter(e => !e.closest('[data-cookie]') && !e.closest('nav, .navbar_component, footer') && e.offsetParent !== null).filter(e => { const r = e.getBoundingClientRect(); return r.width>0 && r.left < B.right && r.right > B.left && r.top < B.bottom && r.bottom > B.top; }).map(e => e.textContent.trim().replace(/\s+/g,' ').slice(0,30) || '(icon)');
        return { h: Math.round(B.height), top: Math.round(B.top), hit }; });
      bh = r.h; if (r.hit.length) hits.push([new URL(u).pathname, r.hit.slice(0,3)]);
      if (u === urls[0] && w === 1366) await p.screenshot({ path: 'sketch-1366-bar.png' });
      await p.close(); }
    res[w+'x'+h] = { barHeight: bh, pagesWithHiddenLinks: hits }; await ctx.close(); }
  console.log(JSON.stringify(res, null, 1)); await b.close(); })();
