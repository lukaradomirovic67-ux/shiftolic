const { chromium } = require('playwright');
(async () => {
  const [,, url, w, out] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const pick = (el) => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
      return [el.tagName+'.'+el.className+'#'+el.id+'['+(el.getAttribute('aria-label')||'')+']', +r.x.toFixed(2), +r.y.toFixed(2), +r.width.toFixed(2), +r.height.toFixed(2), cs.backgroundPosition, cs.display, cs.visibility, cs.opacity]};
    const c = document.querySelector('.hero');
    return [pick(c), ...[...c.querySelectorAll('.hero-slides, .hero-dots, .hero-dot, .hero-arrow, .hero-pause')].map(pick)];
  });
  r.forEach(x=>console.log(JSON.stringify(x)));
  const H = Math.min(600, 100 + Math.round(+w*400/1920) + 60);
  await p.screenshot({path: out, clip:{x:0,y:0,width:+w,height:H}});
  const hb = await p.locator('.hero').boundingBox();
  await p.mouse.move(+w/2, hb.y + hb.height/2); await p.waitForTimeout(800);
  console.log('after hover:');
  (await p.evaluate(()=>[...document.querySelectorAll('.hero-arrow')].map(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return [e.className, +r.x.toFixed(2), +r.y.toFixed(2), +r.width.toFixed(2), +r.height.toFixed(2), cs.opacity]}))).forEach(x=>console.log(JSON.stringify(x)));
  await p.screenshot({path: out.replace('.png','-hover.png'), clip:{x:0,y:0,width:+w,height:H}});
  await b.close();
})();
