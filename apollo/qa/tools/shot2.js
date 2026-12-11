const { chromium } = require('playwright');
(async () => {
  const [,, url, out, w, h] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(800);
  await p.screenshot({ path: out, clip:{x:0,y:0,width:+w,height:+h} });
  await b.close();
})();
