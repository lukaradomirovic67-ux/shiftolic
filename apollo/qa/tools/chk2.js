const { chromium } = require('playwright');
const U='https://apollo-corp-v2.webflow.io/';
(async()=>{
  const b = await chromium.launch(); let p = await b.newPage({ viewport:{width:1440,height:900} });
  await p.goto(U,{waitUntil:'load'});
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  console.log('skip -> focus:', await p.evaluate(()=>document.activeElement.tagName+'#'+document.activeElement.id+' hash='+location.hash));
  await p.keyboard.press('Tab'); console.log('next Tab ->', await p.evaluate(()=>document.activeElement.getAttribute('aria-label')));
  console.log('aria-current links:', await p.evaluate(()=>[...document.querySelectorAll('[aria-current=page]')].map(a=>a.className+':'+a.textContent.trim()).join(' | ')));
  // tab to Learn more
  for(let i=0;i<8;i++){ await p.keyboard.press('Tab'); const t=await p.evaluate(()=>document.activeElement.className); if(t.includes('lm-link')) break; }
  console.log('focused:', await p.evaluate(()=>{const a=document.activeElement;const cs=getComputedStyle(a);return a.className+' name="'+a.getAttribute('aria-label')+'" outline='+cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor;}));
  await p.locator('.lm-link').screenshot({path:'/home/user/shiftolic/apollo/qa/staging/kb-lm-link.png'});
  await p.close();
  for (const [w,z] of [[992,1],[1000,1],[1119,1],[800,1],[769,1],[480,1],[320,1],[1280,2],[1440,2]]) {
    const c = await b.newContext({ viewport:{width:Math.round(w/z),height:800}, deviceScaleFactor:z }); const pp=await c.newPage();
    await pp.goto(U,{waitUntil:'load'}); await pp.waitForTimeout(300);
    const r=await pp.evaluate(()=>{const s=document.querySelector('.home-sec-01').getBoundingClientRect(); const h=document.querySelector('.home-sec-01 h2').getBoundingClientRect(); return [document.documentElement.scrollWidth, innerWidth, Math.round(s.height), Math.round(h.width)];});
    console.log(`w=${w}${z>1?' @'+z*100+'%':''} scrollW/innerW=${r[0]}/${r[1]} secH=${r[2]} h2W=${r[3]}`);
    if (w===1000) await pp.locator('.home-sec-01').screenshot({path:'/home/user/shiftolic/apollo/qa/staging/sec01-1000.png'});
    await c.close();
  }
  await b.close();
})();
