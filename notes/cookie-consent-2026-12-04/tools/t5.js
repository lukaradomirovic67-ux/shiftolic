const { chromium } = require('playwright');
const { S, setup, gaCookies, consentCookie } = require('./harness');
const ev = hits => hits.flatMap(h => h.ens).join(',');
const shown = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none'; }, sel);
const active = page => page.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute('data-cookie') || a.tagName + '.' + a.className).slice(0, 40) : null; });
async function fresh(b, opt) { const ctx = await b.newContext(); const hits = await setup(ctx, opt); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message)); await page.goto(S + '/?cb=' + Date.now(), { waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(2500); return { ctx, hits, page, errs }; }
(async () => {
  const b = await chromium.launch();
  // 1. EU Accept
  let t = await fresh(b, { loc: 'DE' });
  await t.page.click('[data-cookie="banner"] [data-cookie="accept"]'); await t.page.waitForTimeout(3000);
  console.log('EU accept:', { banner: await shown(t.page, '[data-cookie="banner"]'), ev: ev(t.hits), ga: (await gaCookies(t.ctx)).length, consent: await consentCookie(t.ctx), errs: t.errs });
  await t.page.goto(S + '/services?cb=' + Date.now(), { waitUntil: 'load' }); await t.page.waitForTimeout(3000);
  console.log('  next page:', { banner: await shown(t.page, '[data-cookie="banner"]'), ev: ev(t.hits) });
  // withdraw via footer Cookie settings
  await t.page.click('footer [data-cookie="open-settings"]'); await t.page.waitForTimeout(300);
  console.log('  modal open:', { modal: await shown(t.page, '[data-cookie="modal"]'), aria: await t.page.getAttribute('[data-cookie="toggle-analytics"]', 'aria-checked'), focus: await active(t.page), overflow: await t.page.evaluate(() => document.body.style.overflow) });
  await t.page.click('[data-cookie="toggle-analytics"]');
  console.log('  toggled:', await t.page.getAttribute('[data-cookie="toggle-analytics"]', 'aria-checked'), await t.page.getAttribute('[data-cookie="toggle-analytics"]', 'class'), await t.page.evaluate(() => document.querySelector('[data-cookie="toggle-analytics"]').firstElementChild.className));
  await t.page.click('[data-cookie="save"]'); await t.page.waitForTimeout(500);
  const n = t.hits.length;
  console.log('  saved off:', { modal: await shown(t.page, '[data-cookie="modal"]'), ga: await gaCookies(t.ctx), consent: await consentCookie(t.ctx), overflow: await t.page.evaluate(() => document.body.style.overflow) });
  for (let i = 0; i < 30; i++) { await t.page.mouse.wheel(0, 800); await t.page.waitForTimeout(80); }
  await t.page.goto(S + '/about?cb=' + Date.now(), { waitUntil: 'load' }); await t.page.waitForTimeout(3000);
  console.log('  after withdrawal hits:', t.hits.length - n, ev(t.hits.slice(n)), 'ga cookies:', (await gaCookies(t.ctx)).length, 'errs', t.errs);
  await t.ctx.close();
  // 2. EU Decline
  t = await fresh(b, { loc: 'FR' });
  await t.page.click('[data-cookie="banner"] [data-cookie="decline"]'); await t.page.waitForTimeout(3000);
  console.log('EU decline:', { banner: await shown(t.page, '[data-cookie="banner"]'), ev: ev(t.hits), ga: (await gaCookies(t.ctx)).length, consent: await consentCookie(t.ctx), ls: await t.page.evaluate(() => Object.keys(localStorage)) });
  await t.ctx.close();
  // 3. EU Settings from banner -> keyboard -> turn on -> Save
  t = await fresh(b, { loc: 'IT' });
  await t.page.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await t.page.waitForTimeout(300);
  const seq = [await active(t.page)];
  for (let i = 0; i < 7; i++) { await t.page.keyboard.press('Tab'); seq.push(await active(t.page)); }
  await t.page.keyboard.press('Shift+Tab'); seq.push('S:' + await active(t.page));
  console.log('EU settings tab order:', seq.join(' > '));
  await t.page.keyboard.press('Escape'); await t.page.waitForTimeout(200);
  console.log('  esc:', { modal: await shown(t.page, '[data-cookie="modal"]'), banner: await shown(t.page, '[data-cookie="banner"]'), focus: await active(t.page), consent: await consentCookie(t.ctx) });
  await t.page.keyboard.press('Enter'); await t.page.waitForTimeout(300);
  await t.page.focus('[data-cookie="toggle-analytics"]'); await t.page.keyboard.press('Space');
  console.log('  space on switch:', await t.page.getAttribute('[data-cookie="toggle-analytics"]', 'aria-checked'));
  await t.page.click('[data-cookie="save"]'); await t.page.waitForTimeout(3000);
  console.log('  saved on:', { banner: await shown(t.page, '[data-cookie="banner"]'), modal: await shown(t.page, '[data-cookie="modal"]'), ev: ev(t.hits), ga: (await gaCookies(t.ctx)).length, consent: await consentCookie(t.ctx), focus: await active(t.page) });
  await t.ctx.close();
  // 4. overlay click closes, Accept all inside modal
  t = await fresh(b, { loc: 'ES' });
  await t.page.click('footer [data-cookie="open-settings"]'); await t.page.waitForTimeout(200);
  await t.page.mouse.click(5, 5); await t.page.waitForTimeout(200);
  console.log('overlay click:', { modal: await shown(t.page, '[data-cookie="modal"]'), banner: await shown(t.page, '[data-cookie="banner"]') });
  await t.page.click('footer [data-cookie="open-settings"]'); await t.page.waitForTimeout(200);
  await t.page.click('[data-cookie="modal"] [data-cookie="accept"]'); await t.page.waitForTimeout(3000);
  console.log('  accept all in modal:', { modal: await shown(t.page, '[data-cookie="modal"]'), banner: await shown(t.page, '[data-cookie="banner"]'), ev: ev(t.hits), consent: await consentCookie(t.ctx), errs: t.errs });
  await t.ctx.close();
  // 5. US OK; then settings off
  t = await fresh(b, { loc: 'US' });
  await t.page.click('[data-cookie="banner"] [data-cookie="ok"]'); await t.page.waitForTimeout(500);
  console.log('US ok:', { banner: await shown(t.page, '[data-cookie="banner"]'), ev: ev(t.hits), consent: await consentCookie(t.ctx), types: await t.page.evaluate(() => [...document.querySelectorAll('button[data-cookie]')].map(b => b.type).join(',')) });
  await t.ctx.close();
  await b.close();
})();
