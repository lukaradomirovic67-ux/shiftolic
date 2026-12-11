const { chromium } = require('playwright');
(async () => {
  const [,, url, outdir] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 375, height: 812 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(800);
  await p.screenshot({ path: outdir+'/mobile-closed.png', clip:{x:0,y:0,width:375,height:400} });
  await p.click('.menu-toggle'); await p.waitForTimeout(600);
  await p.click('.has-sub > .sub-toggle');
  await p.waitForTimeout(600);
  await p.screenshot({ path: outdir+'/mobile-open.png', clip:{x:0,y:0,width:375,height:700} });
  console.log(await p.evaluate(()=>[...document.querySelectorAll('[aria-expanded]')].map(e=>e.className+'='+e.getAttribute('aria-expanded')).join(' | ')));
  await b.close();
})();
