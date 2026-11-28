// After applying proposal A natively: phone menus (overflow + screenshots), plus JS errors; the published CSS must carry the new small-breakpoint rules.
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch(); const res = {};
  for (const [w, h] of [[360, 740], [375, 667], [390, 844], [430, 932]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(B + '/about?af=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(900);
    await p.tap('.w-nav-button'); await p.waitForTimeout(800); await p.tap('.w-nav-menu .w-dropdown-toggle'); await p.waitForTimeout(900);
    const m = await p.evaluate(() => { const hd = document.querySelector('.navbar-links_holder'); const c = document.querySelector('.w-nav-menu .navbar_services-card'); const t = c.querySelector('.navbar_services-card-title'); const s = c.querySelector('.navbar_services-card-subtitle');
      return { over: hd.scrollHeight - hd.clientHeight, cards: [...document.querySelectorAll('.w-nav-menu .navbar_services-card')].map(x => Math.round(x.getBoundingClientRect().height)), title: getComputedStyle(t).fontSize, sub: getComputedStyle(s).fontSize, pad: getComputedStyle(c).padding, arrow: Math.round(c.querySelector('.navbar_services-card-arrow').getBoundingClientRect().width) }; });
    m.errs = errs; res[`${w}x${h}`] = m; console.log(w, h, JSON.stringify(m));
    await p.screenshot({ path: `menu-after-${w}.png` });
    // tap the first card: it must navigate to its service page
    if (w === 390) { await Promise.all([p.waitForNavigation({ timeout: 15000 }), p.tap('.w-nav-menu .navbar_services-card.is-webflow')]); console.log('tap card ->', p.url()); }
    await ctx.close(); }
  fs.writeFileSync('menu-after.json', JSON.stringify(res, null, 1)); await b.close(); })();
