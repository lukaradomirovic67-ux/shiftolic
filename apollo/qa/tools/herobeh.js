const { chromium } = require('playwright');
const URL = 'https://apollo-corp-v2.webflow.io/';
const st = p => p.evaluate(() => {
  const h=document.querySelector('.hero');
  const act=[...h.querySelectorAll('.hero-slide')].findIndex(s=>s.classList.contains('is-active'))+1;
  const dot=[...h.querySelectorAll('.hero-dot')].findIndex(d=>d.getAttribute('aria-current')==='true')+1;
  const pb=h.querySelector('.hero-pause');
  const ae=document.activeElement;
  return {slide:act, dot, live:h.querySelector('.hero-slides').getAttribute('aria-live'),
    pause:pb.getAttribute('aria-label'), state:pb.dataset.state,
    hidden:[...h.querySelectorAll('.hero-slide')].map(s=>s.getAttribute('aria-hidden')).join(','),
    arrowOpacity:getComputedStyle(h.querySelector('.hero-arrow')).opacity,
    focus: ae ? (ae.getAttribute('aria-label')||ae.textContent.trim().slice(0,20)||ae.tagName) : null,
    outline: ae ? getComputedStyle(ae).outlineStyle+' '+getComputedStyle(ae).outlineWidth+' '+getComputedStyle(ae).outlineColor : null};
});
const log=(t,o)=>console.log(t.padEnd(34), JSON.stringify(o));
(async () => {
  const b = await chromium.launch();
  let p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await require('./fontroute.js')(p);
  await p.mouse.move(700, 800);
  await p.goto(URL, { waitUntil: 'load' }); const t0=Date.now();
  log('load', await st(p));
  await p.waitForTimeout(4500-(Date.now()-t0)); log('t=4.5s (must still be 1)', await st(p));
  await p.waitForTimeout(6000-(Date.now()-t0)); log('t=6.0s (should be 2)', await st(p));
  // hover pause
  await p.mouse.move(700, 250); const th=Date.now();
  await p.waitForTimeout(7000); log('hover 7s (no change)', await st(p));
  await p.mouse.move(700, 800);
  // drag left on slides
  await p.mouse.move(800, 250); await p.mouse.down(); await p.mouse.move(760, 252, {steps:5}); await p.mouse.move(700, 252, {steps:5}); await p.mouse.up();
  await p.waitForTimeout(1000); log('drag left 100px (next)', await st(p));
  await p.mouse.move(700, 250); await p.mouse.down(); await p.mouse.move(710, 250, {steps:3}); await p.mouse.up();
  await p.waitForTimeout(600); log('drag 10px (no change)', await st(p));
  await p.mouse.move(700, 800);
  // keyboard: tab through header to the carousel
  await p.evaluate(()=>{document.activeElement&&document.activeElement.blur(); window.scrollTo(0,0);});
  await p.focus('.menu-toggle').catch(()=>{});
  const order=[];
  await p.evaluate(()=>document.body.focus());
  for(let i=0;i<30;i++){ await p.keyboard.press('Tab'); const f=await p.evaluate(()=>{const a=document.activeElement;return (a.getAttribute('aria-label')||a.textContent.trim().slice(0,18))}); order.push(f); if(f==='Pause slideshow'||f==='Play slideshow') break; }
  console.log('tab order:', order.join(' | '));
  log('focus on pause', await st(p));
  await p.keyboard.press('Enter'); log('Enter on pause', await st(p));
  const s1=(await st(p)).slide;
  await p.keyboard.press('Tab'); log('tab -> prev', await st(p));
  await p.keyboard.press('Enter'); await p.waitForTimeout(1000); log('Enter prev', await st(p));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1000); log('ArrowRight', await st(p));
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  log('tab -> dot 3', await st(p));
  await p.keyboard.press('Enter'); await p.waitForTimeout(1000); log('Enter dot3', await st(p));
  await p.screenshot({path:'/home/user/shiftolic/apollo/qa/staging/kb-hero-dot.png', clip:{x:0,y:90,width:1440,height:320}});
  await p.keyboard.press('Tab'); log('tab out of hero', await st(p));
  await p.waitForTimeout(6500); log('paused 6.5s (no change)', await st(p));
  // resume
  await p.click('.hero-pause'); log('click play', await st(p));
  await p.mouse.move(700, 800);
  await p.waitForTimeout(6000); log('6s after play (advanced)', await st(p));
  await p.close();
  // reduced motion
  const c = await b.newContext({ viewport:{width:1440,height:900}, reducedMotion:'reduce' }); p = await c.newPage(); await require('./fontroute.js')(p);
  await p.mouse.move(700, 800);
  await p.goto(URL, { waitUntil: 'load' });
  log('RM load', await st(p));
  await p.waitForTimeout(6500); log('RM 6.5s (no autoplay)', await st(p));
  await p.click('.hero-arrow.is-next', {force:true}); await p.waitForTimeout(60); log('RM next (instant)', await st(p));
  const tr = await p.evaluate(()=>getComputedStyle(document.querySelector('.hero-slide.is-active')).transitionDuration);
  console.log('RM transition', tr);
  // no-overflow check at 375 and 200% zoom
  await c.close();
  for (const [w,dpr] of [[375,1],[720,2]]) {
    const cc = await b.newContext({ viewport:{width:w,height:800}, deviceScaleFactor:dpr }); const pp=await cc.newPage();
    await pp.goto(URL,{waitUntil:'load'}); const o=await pp.evaluate(()=>[document.documentElement.scrollWidth, innerWidth]); console.log('overflow',w,o); await cc.close();
  }
  await b.close();
})();
