const { chromium } = require('playwright');
async function setup(b,url,o={}){
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: o.rm?'reduce':'no-preference' }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  return p;
}
const tx = (sel)=>`(()=>{const m=getComputedStyle(document.querySelector('${sel}')).transform; const v=m.match(/matrix\\(([^)]+)\\)/); return v?Math.round(parseFloat(v[1].split(',')[4])):m;})()`;
(async()=>{
  const b = await chromium.launch();
  const cfg = { o:{url:'https://www.apollocorp.com/',track:'.slick-track',next:'.slick-next',prev:'.slick-prev',list:'.slick-list'}, s:{url:'https://apollo-corp-v2.webflow.io/',track:'.quotes-track',next:'.quotes-arrow.is-next',prev:'.quotes-arrow.is-prev',list:'.quotes-list'} };
  for (const k of ['o','s']) {
    const c=cfg[k]; const p=await setup(b,c.url);
    await p.locator(c.list).scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
    const samples=[]; const t0=Date.now();
    await p.click(c.next);
    for (const t of [100,250,500,750,1100]) { while(Date.now()-t0<t) await p.waitForTimeout(5); samples.push(t+':'+await p.evaluate(tx(c.track))); }
    // click during animation ignored?
    await p.click(c.next); await p.waitForTimeout(150); await p.click(c.next); await p.waitForTimeout(1300);
    const afterDouble = await p.evaluate(tx(c.track));
    // prev twice from current -> loop check
    await p.click(c.prev); await p.waitForTimeout(1200); await p.click(c.prev); await p.waitForTimeout(1200); await p.click(c.prev); await p.waitForTimeout(1200);
    const afterLoopBack = await p.evaluate(tx(c.track));
    // drag 100px left (below threshold) and 300px left
    const box = await p.locator(c.list).boundingBox();
    const y=box.y+box.height/2, x=box.x+box.width/2;
    await p.mouse.move(x,y); await p.mouse.down(); await p.mouse.move(x-50,y,{steps:5}); await p.mouse.move(x-100,y,{steps:5});
    const during = await p.evaluate(tx(c.track));
    await p.mouse.up(); await p.waitForTimeout(1200); const afterSmall = await p.evaluate(tx(c.track));
    await p.mouse.move(x,y); await p.mouse.down(); await p.mouse.move(x-150,y,{steps:5}); await p.mouse.move(x-300,y,{steps:5}); await p.mouse.up(); await p.waitForTimeout(1300);
    const afterBig = await p.evaluate(tx(c.track));
    console.log(k, 'anim', samples.join(' '), '| after 3 rapid next', afterDouble, '| after 3 prev', afterLoopBack, '| drag-100 during', during, 'after', afterSmall, '| drag-300 after', afterBig);
    if (k==='s') {
      // keyboard + aria
      await p.focus(c.next); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
      const a1 = await p.evaluate(()=>[...document.querySelectorAll('.quote:not([data-clone])')].map(q=>q.getAttribute('aria-label')+':'+(q.getAttribute('aria-hidden')||'shown')).join(' '));
      await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(1200);
      const a2 = await p.evaluate(()=>[...document.querySelectorAll('.quote:not([data-clone])')].map(q=>q.getAttribute('aria-label')+':'+(q.getAttribute('aria-hidden')||'shown')).join(' '));
      const fr = await p.evaluate(()=>{const e=document.activeElement; const cs=getComputedStyle(e); return e.getAttribute('aria-label')+' outline '+cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor+' shadow '+cs.boxShadow+' color '+cs.color;});
      const clones = await p.evaluate(()=>[...document.querySelectorAll('.quote[data-clone]')].map(c=>c.inert+'/'+c.getAttribute('aria-hidden')).join(','));
      console.log('s kb: after Enter on next ->', a1, '| after ArrowLeft ->', a2, '| focus:', fr, '| clones inert/aria-hidden:', clones);
      const rp = await setup(b,c.url,{rm:true}); await rp.locator(c.list).scrollIntoViewIfNeeded(); await rp.waitForTimeout(500);
      await rp.click(c.next); await rp.waitForTimeout(30); console.log('s reduced motion: 30ms after click track', await rp.evaluate(tx(c.track)), 'px-img inline top:', await rp.evaluate(()=>document.querySelector('.px-img').style.top||'(none, cover)'));
      await rp.close();
    }
    await p.close();
  }
  await b.close();
})();
