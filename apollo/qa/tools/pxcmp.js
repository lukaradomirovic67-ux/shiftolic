// node pxcmp.js width scrollY  -> parallax image offset relative to section, orig vs staging, + viewport screenshots
const { chromium } = require('playwright');
const [,, W, SY, tag] = process.argv;
async function run(b,url,isOrig,out){
  const p = await b.newPage({ viewport: { width: +W, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.evaluate(()=>window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(800);
  await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(800);
  await p.mouse.move(5,890);
  await p.evaluate(y=>window.scrollTo(0,y), +SY); await p.waitForTimeout(1200);
  const r = await p.evaluate((isOrig)=>{
    const sec=document.querySelector(isOrig?'#sec-02':'.home-sec-02'); const sr=sec.getBoundingClientRect();
    let img; if(isOrig){ const ms=[...document.querySelectorAll('.parallax-mirror')]; img=ms[ms.length-1].querySelector('img'); } else img=sec.querySelector('.px-img');
    const ir=img.getBoundingClientRect();
    return {sy:scrollY, secTop:sr.top.toFixed(1), secH:sr.height, imgRel:(ir.top-sr.top).toFixed(1), imgLeft:(ir.left-sr.left).toFixed(1), imgW:ir.width.toFixed(1), imgH:ir.height.toFixed(1)};
  }, isOrig);
  await p.screenshot({ path: out });
  await p.close(); return r;
}
(async()=>{
  const b = await chromium.launch();
  const o = await run(b,'https://www.apollocorp.com/',true,`cmp-o-${tag}.png`);
  const s = await run(b,'https://apollo-corp-v2.webflow.io/',false,`cmp-s-${tag}.png`);
  console.log(W, SY, 'orig', JSON.stringify(o)); console.log(W, SY, 'stg ', JSON.stringify(s));
  await b.close();
})();
