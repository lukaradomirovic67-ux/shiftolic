const { chromium } = require('playwright');
const { S, setup } = require('./harness');
(async () => {
  const b = await chromium.launch();
  for (const [vw, vh, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
    for (const loc of ['DE', 'US']) {
      const ctx = await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2, isMobile: tag === 'phone', hasTouch: tag === 'phone' });
      await setup(ctx, { loc }); const page = await ctx.newPage();
      await page.goto(S + '/?cb=' + Date.now(), { waitUntil: 'load' }); await page.waitForTimeout(3500);
      const r = await page.evaluate(() => { const e = document.querySelector('[data-cookie="banner"]').getBoundingClientRect(); return { x: e.x, y: Math.round(e.y), w: e.width, h: Math.round(e.height), bottomGap: Math.round(innerHeight - e.bottom), docW: document.documentElement.scrollWidth }; });
      console.log(tag, loc, JSON.stringify(r));
      await page.screenshot({ path: `shots/banner-${loc === 'DE' ? 'eu' : 'us'}-${tag}.png` });
      if (loc === 'DE') {
        await page.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await page.waitForTimeout(400);
        const m = await page.evaluate(() => { const e = document.querySelector('[data-cookie="dialog"]').getBoundingClientRect(); return { x: Math.round(e.x), y: Math.round(e.y), w: Math.round(e.width), h: Math.round(e.height) }; });
        console.log('  modal', JSON.stringify(m));
        await page.screenshot({ path: `shots/settings-${tag}.png` });
        await page.click('[data-cookie="toggle-analytics"]'); await page.waitForTimeout(300);
        await page.screenshot({ path: `shots/settings-on-${tag}.png` });
      }
      await ctx.close();
    }
  }
  // footer links
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await setup(ctx, { loc: 'US' }); const page = await ctx.newPage();
  await page.goto(S + '/?cb=' + Date.now(), { waitUntil: 'load' }); await page.waitForTimeout(3000);
  await page.click('[data-cookie="banner"] [data-cookie="ok"]');
  const legal = await page.$('.footer-v2_legal-links'); await legal.scrollIntoViewIfNeeded(); await page.waitForTimeout(1500);
  const box = await legal.boundingBox();
  await page.screenshot({ path: 'shots/footer-links-desktop.png', clip: { x: Math.max(0, box.x - 40), y: box.y - 40, width: Math.min(1440, box.width + 80), height: box.height + 80 } });
  console.log('legal links:', await page.evaluate(() => [...document.querySelectorAll('.footer-v2_legal-links > *')].map(e => e.tagName + ':' + e.textContent.trim() + ':' + getComputedStyle(e).fontSize + ':' + getComputedStyle(e).color + ':' + getComputedStyle(e).fontFamily.slice(0, 20)).join(' | ')));
  await ctx.close(); await b.close();
})();
