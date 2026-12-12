// node cmcontrast2.js <url> <W> <H> <outPrefix> <json [label,selector]> [extraCss]
// Two screenshots per position: normal, and glyph fill hidden (text-shadow kept). Glyph mask = diff;
// background measured in a 3px ring around/inside glyphs (WCAG: halo counts as background).
const { chromium } = require('playwright');
const [,, url, W, H, out, list, extra] = process.argv;
const items = JSON.parse(list);
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:+W,height:+H}}); try { await require('./fontroute.js')(p); } catch (e) { /* optional: routes blocked font/CSS hosts to local copies */ }
 await p.goto(url,{waitUntil:'networkidle',timeout:60000}).catch(()=>{}); await p.waitForTimeout(1500);
 if (extra) { await p.addStyleTag({content:extra}); await p.waitForTimeout(300); }
 await p.addStyleTag({content:'.w-webflow-badge{display:none!important}'});
 const res=[]; let n=0;
 for (const [label, sel] of items) {
  const count = await p.evaluate(s=>document.querySelectorAll(s).length, sel);
  for (let i=0;i<count;i++) {
   const info = await p.evaluate(([s,i])=>{ const e=document.querySelectorAll(s)[i]; const r=e.getBoundingClientRect(); return {top:r.top+scrollY}; },[sel,i]);
   const positions = [0.05,0.4,0.75].map(f=>Math.round(Math.max(0, info.top - f*(+H)))).filter((v,k,a)=>a.indexOf(v)===k);
   for (const sy of positions) {
    await p.evaluate(y=>window.scrollTo(0,y), sy); await p.waitForTimeout(150);
    const meta = await p.evaluate(([s,i])=>{ const e=document.querySelectorAll(s)[i]; const out=[]; const cs=getComputedStyle(e);
      const w=document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t;
      while((t=w.nextNode())){ if(!t.textContent.trim()) continue; const par=t.parentElement; if(par.closest('.sr-only')) continue;
        const c=getComputedStyle(par); const rg=document.createRange(); rg.selectNodeContents(t);
        for (const r of rg.getClientRects()) if(r.width>1&&r.height>1) out.push({x:r.x,y:r.y,w:r.width,h:r.height,color:c.color,fs:c.fontSize,fw:c.fontWeight,txt:t.textContent.trim().slice(0,20)}); }
      e.setAttribute('data-ctr','1'); return out; },[sel,i]);
    const f1=`${out}-${n}-a.png`, f2=`${out}-${n}-b.png`; n++;
    await p.screenshot({path:f1});
    const h = await p.addStyleTag({content:'[data-ctr], [data-ctr] *{-webkit-text-fill-color:transparent!important}'});
    await p.screenshot({path:f2});
    await h.evaluate(e=>e.remove()); await p.evaluate(()=>document.querySelectorAll('[data-ctr]').forEach(e=>e.removeAttribute('data-ctr')));
    res.push({label, idx:i, scrollY:sy, fa:f1, fb:f2, rects:meta});
   }
  }
 }
 require('fs').writeFileSync(out+'.json', JSON.stringify(res));
 await b.close(); })();
