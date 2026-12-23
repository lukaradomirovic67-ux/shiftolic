// Staging check of the lead capture: types a test name and email into step 1 of the Let's talk form (the page saves it to
// the leads sheet through data-lead-url). The Webflow form is not submitted.
const { chromium } = require('playwright');
const W = process.env.W || 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Europe/Belgrade', locale: 'en-US' });
  await c.route(/googletagmanager|google-analytics|challenges\.cloudflare/, r => r.abort());
  const p = await c.newPage(); const sent = [];
  p.on('request', r => { if (/script\.google\.com/.test(r.url())) sent.push(r.method() + ' ' + r.url().slice(0, 70)); });
  p.on('response', async r => { if (/script\.google(usercontent)?\.com/.test(r.url())) { let t = ''; try { t = (await r.text()).slice(0, 40); } catch (e) {} sent.push('  -> ' + r.status() + ' ' + t); } });
  await p.goto(W + '/lets-talk', { waitUntil: 'networkidle' });
  const url = await p.getAttribute('[data-lt-form]', 'data-lead-url');
  await p.fill('[data-lt-form] [name="Name"]', 'Test (Claude, staging) - obrisati');
  await p.fill('[data-lt-form] [name="Email"]', 'test@example.com');
  await p.locator('[data-lt-form] [name="Email"]').blur();
  await p.waitForTimeout(6000);
  console.log(JSON.stringify({ leadUrl: url, requests: sent }, null, 1));
  await b.close();
})();
