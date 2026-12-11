const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 600 } }); await require('./fontroute.js')(p);
  await p.goto('https://www.apollocorp.com/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(800);
  console.log(JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('ul.sub-nav-links li')].map(li=>[li.textContent.trim(), li.getBoundingClientRect().x, li.getBoundingClientRect().width]))));
  const p2 = await b.newPage({ viewport: { width: 1440, height: 600 } }); await require('./fontroute.js')(p2);
  await p2.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p2.waitForTimeout(800);
  console.log(JSON.stringify(await p2.evaluate(()=>[...document.querySelectorAll('.sub-nav-item')].map(li=>[li.textContent.trim(), li.getBoundingClientRect().x, li.getBoundingClientRect().width]))));
  await b.close();
})();
