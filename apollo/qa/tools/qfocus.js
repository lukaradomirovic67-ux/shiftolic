const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  const el=p.locator('.home-sec-02'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  await p.focus('.quotes-arrow.is-prev'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
  await el.screenshot({ path: '/home/user/shiftolic/apollo/qa/staging/kb-quotes-prev.png' });
  await b.close();
})();
