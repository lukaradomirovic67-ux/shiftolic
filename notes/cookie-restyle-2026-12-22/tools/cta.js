const { chromium } = require('playwright');
const W='https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async()=>{ const b=await chromium.launch(); const out={};
for (const variant of ['now','inlineLink']) for (const [w,h] of [[1280,720],[1366,768],[1440,900],[1536,864],[1680,1050]]) {
  const c=await b.newContext({viewport:{width:w,height:h}}); await c.route('**/cdn-cgi/trace*',r=>r.fulfill({status:200,body:'loc=DE\n'})); await c.route(/google/,r=>r.abort());
  const p=await c.newPage(); await p.goto(W+'/',{waitUntil:'networkidle'}); await p.waitForSelector('[data-cookie="banner"]',{state:'visible'}); await p.waitForTimeout(900);
  if (variant==='inlineLink') await p.addStyleTag({content:'.cookie-banner_component .cookie-banner_text{display:inline}.cookie-banner_component .cookie-banner_link{display:inline;margin-left:.25rem}'});
  await p.waitForTimeout(200);
  out[variant+' '+w+'x'+h]=await p.evaluate(()=>{const bn=document.querySelector('[data-cookie="banner"]').getBoundingClientRect(); const cta=[...document.querySelectorAll('a.button')].find(a=>/Strategist/.test(a.textContent)).getBoundingClientRect();
    const ox=Math.max(0,Math.min(bn.right,cta.right)-Math.max(bn.left,cta.left)),oy=Math.max(0,Math.min(bn.bottom,cta.bottom)-Math.max(bn.top,cta.top));
    return 'banner h'+Math.round(bn.height)+' top'+Math.round(bn.top)+' | CTA y'+Math.round(cta.top)+'-'+Math.round(cta.bottom)+' x'+Math.round(cta.left)+'-'+Math.round(cta.right)+' | covered '+Math.round(ox*oy/(cta.width*cta.height)*100)+'%';});
  await c.close(); }
console.log(JSON.stringify(out,null,1)); await b.close();})();
