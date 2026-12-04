const { chromium } = require('playwright');
const { S, setup, gaCookies, consentCookie } = require('./harness');
const pv = hits => hits.reduce((n, h) => n + h.ens.filter(e => e === 'page_view').length, 0);
async function state(page) {
  return page.evaluate(() => {
    const b = document.querySelector('[data-cookie="banner"]');
    const shown = el => el && getComputedStyle(el).display !== 'none';
    return {
      banner: shown(b),
      regionEls: b ? [...b.querySelectorAll('[data-cookie-region]')].filter(shown).map(e => e.getAttribute('data-cookie-region') + ':' + (e.textContent || '').trim().slice(0, 14)) : null,
      modal: shown(document.querySelector('[data-cookie="modal"]')),
      gaDisable: window['ga-disable-G-NNTMD9FV5D'], gtm: !!(window.google_tag_manager && window.google_tag_manager['G-NNTMD9FV5D']),
      ls: Object.keys(localStorage), ss: Object.keys(sessionStorage)
    };
  });
}
(async () => {
  const b = await chromium.launch();
  const cases = [
    ['EU DE', { loc: 'DE' }],
    ['US', { loc: 'US' }],
    ['US slow trace 1500ms', { loc: 'US', traceDelay: 1500 }],
    ['RS (rest of world)', { loc: 'RS' }],
    ['unknown XX', { loc: 'XX' }],
    ['trace fails', { traceFail: true }],
    ['US + GPC', { loc: 'US', gpc: true }],
  ];
  for (const [name, opt] of cases) {
    const ctx = await b.newContext();
    if (opt.gpc) await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }));
    const hits = await setup(ctx, opt);
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(S + '/?cb=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(5000);
    console.log(name, JSON.stringify({ st: await state(page), pv: pv(hits), hits: hits.length, ga: await gaCookies(ctx), consent: await consentCookie(ctx), errs }));
    // second page in same session
    await page.goto(S + '/about-us?cb=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(4000);
    console.log('  page2', JSON.stringify({ st: await state(page), pv: pv(hits), ga: await gaCookies(ctx), consent: await consentCookie(ctx) }));
    await ctx.close();
  }
  await b.close();
})();
