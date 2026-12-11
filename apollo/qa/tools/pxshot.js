// node pxshot.js URL width scrollY out.png  -> viewport screenshot + parallax state
const { chromium } = require('playwright');
(async()=>{
  const [,, url, w, sy, out] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(1500);
  await p.mouse.wheel(0, +sy); await p.waitForTimeout(1200);
  const st = await p.evaluate(()=>{ const r=s=>{const e=document.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); return [b.top.toFixed(1), b.height.toFixed(1)].join('/');};
    return {sy:scrollY, sec02:r('#sec-02')||r('.home-sec-02'), sec03:r('#sec-03')||r('.home-sec-03'), mirrors:[...document.querySelectorAll('.parallax-mirror')].map(m=>m.style.top+' h'+m.style.height+' img '+m.firstChild.style.top+' '+m.firstChild.style.height+' '+m.firstChild.style.width+' L'+m.firstChild.style.left)}; });
  console.log(JSON.stringify(st));
  await p.screenshot({ path: out }); await b.close();
})();
