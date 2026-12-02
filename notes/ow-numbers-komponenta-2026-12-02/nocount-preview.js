// Before writing to Webflow: load /our-work with the edited footer code swapped in (this browser only) and sample the ring values
// while scrolling. Each sample must already be the final figure (no 0x, 3x...). MODE=live checks the published page instead.
const { chromium } = require('playwright'); const fs = require('fs');
const OLD = fs.readFileSync('/home/user/shiftolic/backup/ow-numbers-no-count-2026-12-02/our-work-footer-before.html', 'utf8');
const NEW = fs.readFileSync('/home/user/shiftolic/webflow-assets/site-code/our-work-page-footer.html', 'utf8');
(async () => { const b = await chromium.launch();
  for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    if (process.env.MODE !== 'live') await p.route(/\/our-work\?nc=/, async r => { const res = await r.fetch(); let body = await res.text(); const ok = body.includes(OLD.trim()); body = body.replace(OLD.trim(), NEW.trim()); console.log(w, 'swapped:', ok); r.fulfill({ response: res, body }); });
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/our-work?nc=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1200);
    const top = await p.evaluate(() => document.querySelector('[data-ow-rings]').getBoundingClientRect().top + scrollY);
    const hgt = await p.evaluate(() => document.querySelector('[data-ow-rings]').offsetHeight);
    const seen = new Set();
    for (let y = top - 200; y < top + hgt - h; y += 40) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(25);
      (await p.evaluate(() => [...document.querySelectorAll('.nr-lab .ow-stat_value, .nr-list .ow-stat_value span')].map(e => e.textContent))).forEach(t => seen.add(t)); }
    console.log(w, 'values seen while scrolling:', [...seen].join(' , '), errs.length ? errs : 'no errors'); await ctx.close(); }
  await b.close(); })();
