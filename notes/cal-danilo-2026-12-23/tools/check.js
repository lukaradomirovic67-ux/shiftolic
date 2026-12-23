// Staging check after switching data-cal-link to Danilo's event.
// Default: only opens the calendar (no booking). BOOK=1: also books one real slot through the page's own Confirm button
// (attendee = the public company address), prints the booking uid. Lead capture (script.google.com) is blocked so no
// test row goes to the leads sheet; the Webflow form is not submitted (calendar is opened by showing the success box).
const { chromium } = require('playwright');
const W = process.env.W || 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const BOOK = process.env.BOOK === '1';
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Europe/Belgrade', locale: 'en-US' });
  await c.route(/script\.google\.com|googletagmanager|challenges\.cloudflare/, r => r.abort());
  const p = await c.newPage();
  const slotReqs = []; let booking = null;
  p.on('request', r => { if (/api\.cal\.com\/v2\/slots/.test(r.url())) slotReqs.push(r.url().replace(/^.*slots\?/, '')); });
  p.on('response', async r => { if (/api\.cal\.com\/v2\/bookings$/.test(r.url()) && r.request().method() === 'POST') { try { booking = { http: r.status(), body: await r.json() }; } catch (e) { booking = { http: r.status() }; } } });
  await p.goto(W + '/lets-talk', { waitUntil: 'networkidle' });
  const link = await p.getAttribute('[data-lt-form]', 'data-cal-link');
  const preview = await p.$$eval('.is-available', e => e.length);
  if (BOOK) {
    await p.evaluate(() => {
      const f = document.querySelector('[data-lt-form] form');
      const set = (n, v) => { const x = f.querySelector('[name="' + n + '"]'); if (x && x.type !== 'radio' && x.type !== 'checkbox') { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); } };
      set('Name', 'Website test (Nues) - will be cancelled'); set('Email', 'hello@nues.agency');
      set('Notes', 'Test booking from nues.agency after switching the site calendar to this Cal.com event. It is cancelled right away.');
    });
  }
  // open the calendar step the way a successful submit does: show the success box
  await p.evaluate(() => { const w = document.querySelector('[data-lt-form]'); const f = w.querySelector('form'); const ok = w.querySelector('.w-form-done'); f.style.display = 'none'; ok.style.display = 'block'; });
  await p.waitForSelector('.lt-cal_day.is-available', { timeout: 20000 });
  await p.waitForTimeout(800);
  const days = await p.$$eval('.lt-cal_day.is-available', e => e.map(x => x.textContent));
  const head = await p.$eval('.lt-cal_head, .lt-cal_month, [class*="lt-cal_head"]', e => e.textContent.trim()).catch(() => '');
  const out = { link, previewAvailableDays: preview, calendarMonth: head, availableDays: days, slotRequests: slotReqs };
  if (BOOK) {
    // pick a day about a week out (or the last available), then its last slot
    const want = process.env.DAY || '30';
    const target = days.includes(want) ? want : days[days.length - 1];
    await p.click(`.lt-cal_day.is-available >> text="${target}"`);
    await p.waitForTimeout(300);
    const slots = await p.$$eval('.lt-cal_slot', e => e.map(x => x.textContent));
    await p.locator('.lt-cal_slot').last().click();
    await p.click('.lt-cal_confirm');
    for (let i = 0; i < 40 && !booking; i++) await p.waitForTimeout(500);
    await p.waitForTimeout(1500);
    const done = await p.$eval('.lt-cal_done', e => e.innerText).catch(() => null);
    const statusText = await p.$eval('.lt-cal_status, [class*="lt-cal_status"]', e => e.textContent).catch(() => '');
    out.book = { day: target, slots: slots.length, lastSlot: slots[slots.length - 1], http: booking && booking.http, status: booking && booking.body && booking.body.status,
      uid: booking && booking.body && booking.body.data && booking.body.data.uid, start: booking && booking.body && booking.body.data && booking.body.data.start,
      meeting: booking && booking.body && booking.body.data && (booking.body.data.meetingUrl || booking.body.data.location), error: booking && booking.body && booking.body.error, pageDone: done, statusText };
    await p.screenshot({ path: 'notes/cal-danilo-2026-12-23/staging-booked.png' });
  } else {
    await p.screenshot({ path: 'notes/cal-danilo-2026-12-23/staging-calendar.png' });
  }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
