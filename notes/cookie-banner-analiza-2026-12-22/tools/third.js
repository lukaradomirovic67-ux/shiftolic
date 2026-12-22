const { chromium } = require('playwright'); const fs = require('fs');
const urls = fs.readFileSync('urls.txt','utf8').trim().split('\n');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:1440,height:900} });
  await ctx.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body:'loc=DE\n' }));
  const hosts = {}; let cur = '';
  ctx.on('request', q => { const h = new URL(q.url()).host; if (/nues\.agency$/.test(h)) return; (hosts[h] = hosts[h] || new Set()).add(cur); });
  const pages = {};
  for (const u of urls) { cur = new URL(u).pathname; const p = await ctx.newPage();
    try { await p.goto(u, { waitUntil:'networkidle', timeout: 45000 }); } catch(e) {}
    await p.mouse.wheel(0, 20000); await p.waitForTimeout(2500);
    pages[cur] = await p.evaluate(() => ({ banner: !!document.querySelector('[data-cookie="banner"]') && getComputedStyle(document.querySelector('[data-cookie="banner"]')).display === 'block', footerBtn: !!document.querySelector('footer [data-cookie="open-settings"], [data-cookie="open-settings"].is-button'), iframes: [...document.querySelectorAll('iframe')].map(f => (f.src||f.dataset.src||'').slice(0,90)) }));
    await p.close(); }
  const ck = (await ctx.cookies()).map(c => c.name + ' @ ' + c.domain);
  const summary = Object.fromEntries(Object.entries(hosts).map(([h,s]) => [h, s.size > 5 ? s.size + ' pages' : [...s]]));
  console.log(JSON.stringify({ cookies: ck, hosts: summary, noBanner: Object.keys(pages).filter(k=>!pages[k].banner), noFooterBtn: Object.keys(pages).filter(k=>!pages[k].footerBtn), iframes: Object.fromEntries(Object.entries(pages).filter(([k,v])=>v.iframes.length).map(([k,v])=>[k,v.iframes])) }, null, 1));
  await b.close();
})();
