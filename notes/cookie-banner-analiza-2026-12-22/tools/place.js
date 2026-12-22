const { chromium } = require('playwright'); const fs = require('fs');
const urls = fs.readFileSync('urls.txt','utf8').trim().split('\n');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:1366,height:768}, deviceScaleFactor:1 });
  await ctx.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body:'loc=DE\n' })); await ctx.route(/google/, r => r.abort());
  const rows = [];
  for (const u of urls) { const p = await ctx.newPage(); try { await p.goto(u, { waitUntil:'networkidle', timeout:45000 }); } catch(e) {}
    try { await p.waitForSelector('[data-cookie="banner"]', { state:'visible', timeout:5000 }); } catch(e) {}
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const bn = document.querySelector('[data-cookie="banner"]'); if (!bn) return null; const B = bn.getBoundingClientRect();
      const boxes = { left: B, right: { left: innerWidth - 20 - B.width, right: innerWidth - 20, top: B.top, bottom: B.bottom } };
      const ctas = [...document.querySelectorAll('a, button')].filter(e => !e.closest('[data-cookie]') && !e.closest('nav, .navbar_component, footer') && e.offsetParent !== null).map(e => ({ t: e.textContent.trim().replace(/\s+/g,' ').slice(0,30), r: e.getBoundingClientRect() })).filter(x => x.r.width > 0 && x.r.bottom > 0 && x.r.top < innerHeight);
      const hit = k => ctas.filter(x => { const b = boxes[k]; return x.r.left < b.right && x.r.right > b.left && x.r.top < b.bottom && x.r.bottom > b.top; }).map(x => x.t || '(icon)');
      return { left: hit('left'), right: hit('right') }; });
    rows.push([new URL(u).pathname, r]); await p.close(); }
  // sketch: home at 1366x768, current vs bottom-right
  const p = await ctx.newPage(); await p.goto(urls[0], { waitUntil:'networkidle' }); await p.waitForSelector('[data-cookie="banner"]', { state:'visible' }); await p.waitForTimeout(1500);
  await p.screenshot({ path: 'sketch-1366-now.png' });
  await p.addStyleTag({ content: '[data-cookie="banner"]{left:auto!important;right:20px!important}' }); await p.waitForTimeout(200);
  await p.screenshot({ path: 'sketch-1366-right.png' });
  console.log(JSON.stringify(rows)); await b.close(); })();
