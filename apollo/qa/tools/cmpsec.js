// node cmpsec.js "origSel1;..." "stgSel1;..." widths  -> per-element deltas relative to section top (first selector)
const { chromium } = require('playwright');
const ORIG='https://www.apollocorp.com/', STG='https://apollo-corp-v2.webflow.io/';
async function grab(b,url,sels,w){
  const p = await b.newPage({ viewport: { width: w, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.evaluate(()=>window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(900); await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(300);
  const r = await p.evaluate((sels)=>sels.split(';').map(s=>{const el=document.querySelector(s); if(!el) return null; const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); return {x:r.x,y:r.y+scrollY,w:r.width,h:r.height,fs:cs.fontSize,lh:cs.lineHeight,c:cs.color};}), sels);
  const sw = await p.evaluate(()=>document.documentElement.scrollWidth);
  await p.close(); return {r,sw};
}
(async()=>{
  const [,, os, ss, ws] = process.argv; const names=os.split(';');
  const b = await chromium.launch();
  for (const w of ws.split(',').map(Number)) {
    const o=await grab(b,ORIG,os,w), s=await grab(b,STG,ss,w);
    console.log(`=== ${w}  scrollWidth orig=${o.sw} stg=${s.sw}`);
    const o0=o.r[0], s0=s.r[0]; let worst=0;
    names.forEach((n,i)=>{ const a=o.r[i], c=s.r[i]; if(!a||!c){console.log(n,'missing',!!a,!!c);return;}
      const d={x:c.x-a.x, y:(c.y-s0.y)-(a.y-o0.y), w:c.w-a.w, h:c.h-a.h};
      const m=Math.max(...Object.values(d).map(Math.abs)); worst=Math.max(worst,m);
      console.log(n.padEnd(28), `orig x${a.x.toFixed(1)} y+${(a.y-o0.y).toFixed(1)} ${a.w.toFixed(1)}x${a.h.toFixed(1)}`, `| d x${d.x.toFixed(1)} y${d.y.toFixed(1)} w${d.w.toFixed(1)} h${d.h.toFixed(1)}`, (a.fs!==c.fs||a.lh!==c.lh||a.c!==c.c)?`STYLE ${a.fs}/${a.lh}/${a.c} vs ${c.fs}/${c.lh}/${c.c}`:'');
    });
    console.log('worst delta', worst.toFixed(2));
  }
  await b.close();
})();
