// Published staging, no injection: every audit URL + cookie-policy, desktop. EU visitor: banner shown, no GA hits, footer "Cookie settings" opens the modal, Esc closes, no JS errors.
const { chromium } = require('playwright');
const fs = require('fs');
const { S, setup } = require('./harness');
const urls = fs.readFileSync(__dirname + '/../../audit-urls-staging.txt', 'utf8').trim().split('\n').map(u => u.replace(/^https:\/\/[^/]+/, '') || '/').concat(['/cookie-policy']);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const hits = await setup(ctx, { loc: 'DE' });
  const bad = [];
  for (const p of urls) {
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(e.message.slice(0, 120)));
    try {
      await page.goto(S + p + (p.includes('?') ? '&' : '?') + 'cb=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(1200);
      const r = await page.evaluate(() => {
        const shown = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none'; };
        return { consentCode: !!window.nuesConsent, banner: shown('[data-cookie="banner"]'), gaDisabled: window['ga-disable-G-NNTMD9FV5D'] === true };
      });
      const btn = await page.$('footer [data-cookie="open-settings"]');
      let modal = null, closed = null;
      if (btn) { await btn.scrollIntoViewIfNeeded(); await btn.click(); await page.waitForTimeout(200); modal = await page.evaluate(() => getComputedStyle(document.querySelector('[data-cookie="modal"]')).display); await page.keyboard.press('Escape'); await page.waitForTimeout(150); closed = await page.evaluate(() => getComputedStyle(document.querySelector('[data-cookie="modal"]')).display); }
      const ok = r.consentCode && r.banner && r.gaDisabled && modal === 'flex' && closed === 'none' && !errs.length;
      if (!ok) bad.push(p + ' ' + JSON.stringify({ ...r, modal, closed, errs }));
    } catch (e) { bad.push(p + ' ERROR ' + e.message.slice(0, 100)); }
    await page.close();
  }
  console.log('pages:', urls.length, 'GA hits total:', hits.length, 'cookies:', (await ctx.cookies()).map(c => c.name).join(','));
  console.log(bad.length ? 'PROBLEMS:\n' + bad.join('\n') : 'all pages OK');
  await b.close();
})();
