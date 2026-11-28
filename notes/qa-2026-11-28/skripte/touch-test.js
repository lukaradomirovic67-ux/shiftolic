// Validate touch scrolling: (1) the page itself, (2) the open menu's links holder, with raw touch events.
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
async function swipe(cdp, x, y0, y1) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
  const steps = 12; for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * i / steps }] }); await new Promise(r => setTimeout(r, 16)); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
(async () => { const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await p.goto(B + '/about', { waitUntil: 'load' }); await p.waitForTimeout(1000);
  await swipe(cdp, 180, 600, 200); await p.waitForTimeout(800); console.log('page scrollY after swipe', await p.evaluate(() => scrollY));
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
  await p.tap('.w-nav-button'); await p.waitForTimeout(800); await p.tap('.w-nav-menu .w-dropdown-toggle'); await p.waitForTimeout(700);
  const st = () => p.evaluate(() => ({ holderScrollTop: document.querySelector('.navbar-links_holder').scrollTop, pageY: scrollY }));
  console.log('menu open', JSON.stringify(await st()));
  await swipe(cdp, 180, 600, 250); await p.waitForTimeout(800); console.log('after touch swipe in menu', JSON.stringify(await st()));
  await swipe(cdp, 180, 600, 250); await p.waitForTimeout(800); console.log('after 2nd swipe', JSON.stringify(await st()));
  await p.screenshot({ path: 'menu-touch-360.png' });
  await b.close(); })();
