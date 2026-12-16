// node a11ychk.js <stgSlug> : headings outline, images alt, h-scroll at 320/640, lang, landmarks; 1.4.12 text spacing at 1280/320
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const slug=process.argv[2];
 for (const W of [1280,640,320]) { const p=await b.newPage({viewport:{width:W,height:800}});
  await p.goto('https://apollo-corp-v2.webflow.io/'+slug,{waitUntil:'networkidle'}).catch(()=>{});
  const r=await p.evaluate(()=>({sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth,
    h:[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(e=>e.getClientRects().length).map(e=>e.tagName+':'+e.textContent.trim().slice(0,40)),
    noalt:[...document.querySelectorAll('img')].filter(i=>!i.hasAttribute('alt')).length,
    lang:document.documentElement.lang, title:document.title, main:document.querySelectorAll('main').length, h1:document.querySelectorAll('h1').length,
    wide:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1 && getComputedStyle(e).position!=='fixed').slice(0,5).map(e=>e.tagName+'.'+e.className)}));
  console.log(W, JSON.stringify(W===1280?r:{sw:r.sw,cw:r.cw,wide:r.wide})); await p.close(); }
 // 1.4.12 Text Spacing: apply the WCAG spacing and report only clipping or horizontal scroll that the spacing causes.
 const SPACING='*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
 const clipped=()=>[...document.querySelectorAll('body *')].filter(e=>{const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
   if(r.width<=2||r.height<=2||cs.visibility==='hidden'||!(e.innerText||'').trim()) return false;
   const oy=/hidden|clip/.test(cs.overflowY), ox=/hidden|clip/.test(cs.overflowX);
   return (oy&&e.scrollHeight>e.clientHeight+2)||(ox&&e.scrollWidth>e.clientWidth+2);}).map(e=>e.tagName+'.'+String(e.className).split(' ')[0]+' '+(e.innerText||'').trim().slice(0,30));
 for (const W of [1280,320]) { const p=await b.newPage({viewport:{width:W,height:800}});
  await p.goto('https://apollo-corp-v2.webflow.io/'+slug,{waitUntil:'networkidle'}).catch(()=>{}); await p.waitForTimeout(500);
  const before=await p.evaluate(clipped);
  await p.addStyleTag({content:SPACING}); await p.waitForTimeout(400);
  const after=await p.evaluate(clipped); const hs=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
  console.log('1412', W, JSON.stringify({hscroll:hs, newClipped:after.filter(x=>!before.includes(x)).slice(0,8)})); await p.close(); }
 await b.close(); })();
