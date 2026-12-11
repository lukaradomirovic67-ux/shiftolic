const { chromium } = require('playwright');
(async () => {
  const [,, url, w, out] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const pick = (el) => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
      return [el.tagName+'.'+(typeof el.className=='string'?el.className:'')+'#'+el.id+'['+(el.getAttribute('u')||'')+']', +r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1), cs.transform.slice(0,40), cs.backgroundPosition, cs.display, cs.visibility, cs.opacity]};
    const c = document.getElementById('slider1_container');
    return [pick(c), pick(c.parentElement), ...[...c.querySelectorAll('[u=navigator], [u=navigator] > div, [u=arrowleft], [u=arrowright], [u=slides]')].map(pick)];
  });
  r.forEach(x=>console.log(JSON.stringify(x)));
  await p.screenshot({path: out, clip:{x:0,y:0,width:+w,height: Math.min(600, 100 + Math.round(+w*400/1920) + 60)}});
  await p.mouse.move(+w/2, 100 + (+w*400/1920)/2); await p.waitForTimeout(800);
  console.log('after hover:'); 
  (await p.evaluate(()=>[...document.querySelectorAll('[u=arrowleft],[u=arrowright]')].map(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return [e.className, r.x, r.y, r.width, r.height, cs.display, cs.visibility]}))).forEach(x=>console.log(JSON.stringify(x)));
  await p.screenshot({path: out.replace('.png','-hover.png'), clip:{x:0,y:0,width:+w,height: Math.min(600, 100 + Math.round(+w*400/1920) + 60)}});
  await b.close();
})();
