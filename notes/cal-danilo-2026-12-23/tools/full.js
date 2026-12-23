// Full staging test of Let's talk before going live: steps 1-3 through the real Continue button (with an empty-field check),
// calendar with Danilo's free times, time zone switch, a real booking marked TEST, and the row in the leads sheet.
// The Webflow submit is replaced by showing the success box, because Cloudflare Turnstile cannot load from this machine.
// MOBILE=1: same steps at 390x844 up to the calendar, no booking.
const { chromium, devices } = require('playwright');
const W = process.env.W || 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const MOBILE = process.env.MOBILE === '1';
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext(MOBILE ? { ...devices['iPhone 13'], timezoneId: 'Europe/Belgrade', locale: 'en-US' } : { viewport: { width: 1440, height: 900 }, timezoneId: 'Europe/Belgrade', locale: 'en-US' });
  if (!process.env.NOROUTE) await c.route(/googletagmanager|google-analytics|challenges\.cloudflare/, r => r.abort()); // Playwright routing stalls keepalive fetches (lead saves), NOROUTE=1 turns it off
  const p = await c.newPage(); const out = { errors: [], leadPosts: 0 }; let booking = null;
  p.on('pageerror', e => out.errors.push(String(e).slice(0, 160)));
  p.on('request', r => { if (/script\.google\.com/.test(r.url()) && r.method() === 'POST') out.leadPosts++; });
  p.on('response', async r => { if (/api\.cal\.com\/v2\/bookings$/.test(r.url()) && r.request().method() === 'POST') { try { booking = { http: r.status(), body: await r.json() }; } catch (e) { booking = { http: r.status() }; } } });
  const stage = () => p.$$eval('[data-lt-stage]', s => (s.find(x => x.offsetParent !== null) || {}).dataset?.ltStage || null);
  const shot = n => p.screenshot({ path: `notes/cal-danilo-2026-12-23/${MOBILE ? 'm' : 'd'}-${n}.png` });
  await p.goto(W + '/lets-talk', { waitUntil: 'networkidle' });
  out.link = await p.getAttribute('[data-lt-form]', 'data-cal-link');
  out.leadUrl = (await p.getAttribute('[data-lt-form]', 'data-lead-url')).slice(0, 60);
  out.stage0 = await stage();
  await p.click('[data-lt-next]'); await p.waitForTimeout(400);
  out.emptyContinueStaysOn = await stage();
  await p.fill('[name="Email"]', 'hello@nues.agency');
  await p.fill('[name="Name"]', process.env.NAME || 'TEST - Nues website test (not a real client)');
  await shot('1-contact');
  await p.click('[data-lt-next]'); await p.waitForTimeout(800);
  out.afterStep1 = await stage();
  await p.click('[name="Phone"]'); await p.waitForTimeout(1500);
  out.phonePlugin = await p.$eval('[name="Phone"]', e => !!e.closest('.iti'));
  await p.fill('[name="Phone"]', '+1 202 555 0143');
  await p.fill('[name="Company"]', 'TEST (Nues website test)');
  await p.fill('[name="Website"]', 'nues.agency');
  await shot('2-about');
  await p.click('[data-lt-next]'); await p.waitForTimeout(800);
  out.afterStep2 = await stage();
  // tap the visible chips (labels), as a visitor does
  for (const [n, v] of [['Budget', 'Not sure yet'], ['Source', 'Other']]) {
    const lab = p.locator(`label:has(input[name="${n}"][value="${v}"])`);
    out['chipVisible_' + n] = await lab.isVisible();
    await lab.click();
    out['chipChecked_' + n] = await p.isChecked(`input[name="${n}"][value="${v}"]`);
  }
  await p.fill('[name="Notes"]', 'TEST: end-to-end test of the website form before going live. Not a real client, please ignore. The booking can be cancelled.');
  out.submitVisible = await p.isVisible('[data-lt-form] input[type="submit"]');
  await shot('3-project');
  // stand-in for a successful Webflow submit (Turnstile cannot load here)
  await p.evaluate(() => { const w = document.querySelector('[data-lt-form]'); w.querySelector('form').style.display = 'none'; w.querySelector('.w-form-done').style.display = 'block'; });
  await p.waitForSelector('.lt-cal_day.is-available', { timeout: 20000 }); await p.waitForTimeout(800);
  out.days = await p.$$eval('.lt-cal_day.is-available', e => e.map(x => x.textContent));
  out.overflowX = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  // time zone switch: New York, then back
  const firstSlot = async () => { await p.click('.lt-cal_day.is-available >> text="30"'); await p.waitForTimeout(300); return p.$$eval('.lt-cal_slot', e => [e[0]?.textContent, e[e.length - 1]?.textContent, e.length]); };
  out.slots30Belgrade = await firstSlot();
  await shot('4-calendar');
  await p.click('.lt-cal_tz-button'); await p.fill('.lt-cal_tz-search', 'New York'); await p.waitForTimeout(300);
  await p.locator('.lt-cal_tz-item').first().click();
  await p.waitForSelector('.lt-cal_day.is-available', { timeout: 20000 }); await p.waitForTimeout(800);
  out.tzLabel = await p.$eval('.lt-cal_tz-label', e => e.textContent);
  out.slots30NewYork = await firstSlot();
  await p.click('.lt-cal_tz-button'); await p.fill('.lt-cal_tz-search', 'Belgrade'); await p.waitForTimeout(300);
  await p.locator('.lt-cal_tz-item').first().click();
  await p.waitForSelector('.lt-cal_day.is-available', { timeout: 20000 }); await p.waitForTimeout(800);
  out.slots30BackBelgrade = await firstSlot();
  if (!MOBILE) {
    await p.locator('.lt-cal_slot').last().click();
    await p.click('.lt-cal_confirm');
    for (let i = 0; i < 40 && !booking; i++) await p.waitForTimeout(500);
    await p.waitForTimeout(1500);
    const d = booking && booking.body && booking.body.data || {};
    out.booking = { http: booking && booking.http, status: booking && booking.body && booking.body.status, uid: d.uid, start: d.start, meeting: d.meetingUrl || d.location, error: booking && booking.body && booking.body.error };
    out.doneScreen = await p.$eval('.lt-cal_done', e => e.innerText).catch(() => null);
    await shot('5-booked');
    await p.waitForTimeout(15000);          // the page sends one lead update at a time
    await p.goto('about:blank');            // leaving the page sends the last state
    await p.waitForTimeout(3000);
  }
  if (MOBILE) { await p.waitForTimeout(8000); }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
