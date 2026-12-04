const { chromium } = require('playwright');
const { S, setup } = require('./harness');
const ev = hits => hits.flatMap(h => h.ens);
(async () => {
  const b = await chromium.launch();
  for (const d of [0, 50, 150, 300, 500, 800, 1200, 2500]) {
    const ctx = await b.newContext();
    const hits = await setup(ctx, { loc: 'US', traceDelay: d });
    const page = await ctx.newPage();
    await page.goto(S + '/?cb=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(d + 3500);
    // enhanced measurement: scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(3000);
    const e = ev(hits);
    console.log('delay', d, 'page_view x' + e.filter(x => x === 'page_view').length, 'events:', e.join(','));
    await ctx.close();
  }
  await b.close();
})();
