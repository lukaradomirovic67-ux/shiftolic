// node a11ychk.js <stgSlug> : headings outline, images alt, h-scroll at 320/640, lang, landmarks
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
 await b.close(); })();
