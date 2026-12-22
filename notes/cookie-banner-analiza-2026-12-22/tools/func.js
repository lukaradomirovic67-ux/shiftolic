const { W, ctxFor, cookies, chromium } = require('./run.js');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = {};
  // 1) live code == repo code
  { const html = await (await fetch(W + '/')).text();
    const rh = fs.readFileSync('/home/user/shiftolic/webflow-assets/site-code/site-head.min.html','utf8');
    const rf = fs.readFileSync('/home/user/shiftolic/webflow-assets/site-code/site-footer.min.html','utf8');
    const grab = (s, a) => { const i = s.indexOf(a); return i < 0 ? null : s.slice(i, s.indexOf('</script>', i) + 9); };
    const p1 = grab(rh, 'nuesConsent') ? rh.slice(0, rh.indexOf('</script>') + 9) : null;
    out.headBlockLive = p1 ? html.includes(p1.trim()) : 'n/a';
    const ft = rf.slice(rf.lastIndexOf('<script', rf.indexOf("nues-region")), rf.indexOf('</script>', rf.indexOf('nues-region')) + 9);
    out.footBlockLive = html.includes(ft.trim()); }
  // 2) hero CTA vs banner overlap at common laptop sizes
  out.overlap = {};
  for (const [w,h] of [[1280,720],[1280,800],[1366,768],[1440,900],[1536,864],[1680,1050],[1920,1080]]) {
    const ctx = await b.newContext({ viewport:{width:w,height:h} });
    await ctx.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body:'loc=DE\n' }));
    await ctx.route(/google/, r => r.abort());
    const p = await ctx.newPage(); await p.goto(W + '/', { waitUntil:'networkidle' });
    await p.waitForSelector('[data-cookie="banner"]', { state:'visible' }); await p.waitForTimeout(1500);
    out.overlap[w+'x'+h] = await p.evaluate(() => { const bn = document.querySelector('[data-cookie="banner"]').getBoundingClientRect();
      const cta = [...document.querySelectorAll('a.button')].find(a => /Strategist/.test(a.textContent)); const c = cta.getBoundingClientRect();
      const ox = Math.max(0, Math.min(bn.right, c.right) - Math.max(bn.left, c.left)), oy = Math.max(0, Math.min(bn.bottom, c.bottom) - Math.max(bn.top, c.top));
      return { ctaY: Math.round(c.top)+'-'+Math.round(c.bottom), bannerTop: Math.round(bn.top), ctaCoveredPct: Math.round(ox*oy/(c.width*c.height)*100) }; });
    await ctx.close(); }
  // 3) consent flows (dataLayer + ga-disable + cookies). Google hosts are blocked by this sandbox's network, so GA hits themselves are not measured here.
  const st = p => p.evaluate(() => ({ disabled: window['ga-disable-G-NNTMD9FV5D'], consent: (window.dataLayer||[]).filter(a => a[0]==='consent').map(a => a[1]+':'+a[2].analytics_storage+(a[2].ad_storage?'/ad='+a[2].ad_storage:'')), banner: getComputedStyle(document.querySelector('[data-cookie="banner"]')).display }));
  const cc = async ctx => ((await ctx.cookies()).find(c => c.name==='nues_consent')||{}).value || null;
  out.flows = {};
  for (const [name, opt, click] of [['EU-noclick',{loc:'DE'},null],['EU-decline',{loc:'DE'},'decline'],['EU-accept',{loc:'DE'},'accept'],['US',{loc:'US'},null],['US-GPC',{loc:'US',gpc:true},null],['RS',{loc:'RS'},null],['unknown-XX',{loc:'XX'},null]]) {
    const { ctx, log } = await ctxFor(b, { ...opt, dsf:1 }); const p = await ctx.newPage();
    await p.goto(W + '/', { waitUntil:'networkidle' }); await p.waitForTimeout(1200);
    const before = await st(p); const ckBefore = await cc(ctx);
    if (click) { await p.click(`[data-cookie="banner"] [data-cookie="${click}"]`); await p.waitForTimeout(300); }
    const after = await st(p);
    await p.goto(W + '/pricing', { waitUntil:'networkidle' }); await p.waitForTimeout(1200);
    const next = await st(p);
    out.flows[name] = { before, ckBefore, after: click ? after : undefined, ck: decodeURIComponent(await cc(ctx) || ''), nextPage: next, maxAgeDays: Math.round((((await ctx.cookies()).find(c=>c.name==='nues_consent')||{}).expires - Date.now()/1000)/86400) || null };
    await ctx.close(); }
  // 4) withdraw: accept then footer Cookie settings -> toggle off -> save
  { const { ctx } = await ctxFor(b, { loc:'DE', dsf:1 }); const p = await ctx.newPage(); await p.goto(W + '/', { waitUntil:'networkidle' });
    await p.click('[data-cookie="banner"] [data-cookie="accept"]');
    await ctx.addCookies([{ name:'_ga', value:'GA1.1.1.1', domain:'.nues.agency', path:'/' }, { name:'_ga_NNTMD9FV5D', value:'x', domain:'.nues.agency', path:'/' }]);
    await p.click('footer [data-cookie="open-settings"]'); await p.waitForTimeout(300);
    const aria1 = await p.getAttribute('[data-cookie="toggle-analytics"]', 'aria-checked');
    await p.click('[data-cookie="toggle-analytics"]'); await p.click('[data-cookie="save"]'); await p.waitForTimeout(300);
    out.withdraw = { toggleWasOn: aria1, consent: decodeURIComponent(await cc(ctx)), gaCookiesLeft: (await ctx.cookies()).filter(c=>/^_ga/.test(c.name)).map(c=>c.name), state: await st(p) };
    await ctx.close(); }
  // 5) real region lookup timing (no override), this sandbox is in the US
  { const ctx = await b.newContext({ viewport:{width:1440,height:900} }); await ctx.route(/google/, r => r.abort()); const p = await ctx.newPage();
    const t0 = Date.now(); await p.goto(W + '/', { waitUntil:'domcontentloaded' }); const tDcl = Date.now()-t0;
    await p.waitForSelector('[data-cookie="banner"]', { state:'visible', timeout: 8000 }); out.realRegion = { dclMs: tDcl, bannerVisibleMs: Date.now()-t0, region: await p.evaluate(()=>sessionStorage.getItem('nues-region')) }; await ctx.close(); }
  console.log(JSON.stringify(out, null, 1)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
