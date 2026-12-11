const { chromium } = require('playwright');
(async () => {
  const [,, url, out, sel, measure] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 700 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(800);
  await p.hover(sel); await p.waitForTimeout(600);
  await p.screenshot({ path: out, clip: {x:400,y:0,width:1040,height:520} });
  if (measure) console.log(JSON.stringify(await p.evaluate((m)=>[...document.querySelectorAll(m)].map(el=>{const r=el.getBoundingClientRect();const cs=getComputedStyle(el);return [el.tagName,el.className,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),cs.padding,cs.color,cs.borderBottom,(el.innerText||'').slice(0,20)]}),measure)));
  await b.close();
})();
