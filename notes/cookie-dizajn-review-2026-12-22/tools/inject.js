const { chromium } = require('playwright');
const CSS = `
.ckx{--nav:#0d1928;--txt:#4a5a52;--line:#e3eae6;--soft:#f1f4f1;position:fixed;left:24px;bottom:24px;z-index:99999;width:400px;max-width:calc(100vw - 48px);padding:28px;background:#fff;border:1px solid var(--line);border-radius:24px;box-shadow:0 24px 60px rgba(13,25,40,.12),0 2px 6px rgba(13,25,40,.04);box-sizing:border-box;font-family:FONT}
.ckx *{box-sizing:border-box;margin:0}
.ckx .ckx-ck{position:absolute;width:72px;height:72px;top:-28px;right:-18px;border-radius:50%;background:#f3e3c3}
.ckx h2{padding-right:56px;font-size:20px;line-height:26px;font-weight:500;letter-spacing:-.01em;color:var(--nav);font-family:FONT}
.ckx p{margin-top:6px;font-size:15px;line-height:24px;color:var(--txt);font-family:FONT}
.ckx .acts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:24px}
.ckx button{height:48px;padding:0 22px;border:0;border-radius:12px;font:500 16px/1 FONT;background:var(--soft);color:var(--nav)}
.ckx button.p{background:var(--nav);color:#fff}
@media (max-width:599px){.ckx{left:12px;right:12px;bottom:12px;width:auto;max-width:none;padding:24px;border-radius:20px}.ckx .ckx-ck{width:56px;height:56px;top:-24px;right:18px}.ckx h2{padding-right:72px}.ckx .acts{display:flex;flex-direction:column-reverse}.ckx button{width:100%}}
`;
const HTML = `<div class="ckx"><div class="ckx-ck"></div><h2>We use cookies</h2><p>We use Google Analytics to see how people use our site. Nothing loads until you say yes.</p><div class="acts"><button>Settings</button><button class="p">Accept</button></div></div>`;
const pages = ['/', '/services/webflow-development', '/services', '/about'];
const desk = [[1280,720],[1280,800],[1366,768],[1440,900],[1536,864],[1680,1050]];
const phones = [[360,640],[375,667],[390,844]];
(async () => {
  const b = await chromium.launch();
  const out = [];
  for (const [w,h] of [...desk, ...phones]) {
    const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:1, isMobile: w<600, hasTouch: w<600 });
    await ctx.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body:'loc=DE\n' }));
    await ctx.route(/google/, r => r.abort());
    for (const path of (w<600 ? ['/'] : pages)) {
      const p = await ctx.newPage();
      try { await p.goto('https://www.nues.agency'+path, { waitUntil:'networkidle', timeout:45000 }); } catch(e) {}
      try { await p.waitForSelector('[data-cookie="banner"]', { state:'visible', timeout:6000 }); } catch(e) {}
      await p.waitForTimeout(1200);
      const font = await p.evaluate(() => { const t = document.querySelector('.cookie-banner_title') || document.body; return getComputedStyle(t).fontFamily; });
      const oldH = await p.evaluate(() => { const e = document.querySelector('[data-cookie="banner"]'); return e ? Math.round(e.getBoundingClientRect().height) : null; });
      await p.addStyleTag({ content: CSS.replaceAll('FONT', font) + '[data-cookie="banner"]{display:none!important}' });
      await p.evaluate(h => document.body.insertAdjacentHTML('beforeend', h), HTML);
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => {
        const B = document.querySelector('.ckx').getBoundingClientRect();
        const ctas = [...document.querySelectorAll('a, button')].filter(e => !e.closest('.ckx,[data-cookie]') && !e.closest('nav, .navbar_component, footer') && e.offsetParent !== null)
          .map(e => ({ t: e.textContent.trim().replace(/\s+/g,' ').slice(0,32), r: e.getBoundingClientRect() }))
          .filter(x => x.r.width > 0 && x.r.bottom > 0 && x.r.top < innerHeight);
        const hits = ctas.map(x => { const ix = Math.max(0, Math.min(x.r.right,B.right)-Math.max(x.r.left,B.left)); const iy = Math.max(0, Math.min(x.r.bottom,B.bottom)-Math.max(x.r.top,B.top)); return { t: x.t || '(icon)', pct: Math.round(100*ix*iy/(x.r.width*x.r.height)) }; }).filter(x => x.pct > 0);
        return { w: Math.round(B.width), h: Math.round(B.height), screenPct: Math.round(100*B.width*B.height/(innerWidth*innerHeight)), hits };
      });
      out.push({ vp: `${w}x${h}`, path, oldH, ...r });
      if ((w===1366 && path==='/') || (w===360) || (w===1280 && h===720 && path==='/')) await p.screenshot({ path: `new-${w}x${h}.png` });
      await p.close();
    }
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 0).replace(/},{/g, '},\n{'));
  await b.close();
})();
