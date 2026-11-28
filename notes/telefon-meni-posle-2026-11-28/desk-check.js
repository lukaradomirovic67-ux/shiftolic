const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch();
  for (const w of [1440, 800]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
  await p.goto(B + '/about?d=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(900);
  if (w === 1440) { await p.hover('.navbar2_menu-dropdown .w-dropdown-toggle'); await p.waitForTimeout(1200); await p.screenshot({ path: 'desk-dropdown-after-1440.png' }); }
  else { await p.click('.w-nav-button'); await p.waitForTimeout(800); await p.click('.w-nav-menu .w-dropdown-toggle'); await p.waitForTimeout(900); }
  console.log(w, JSON.stringify(await p.evaluate(() => { const c = document.querySelector('.navbar_services-card'); const g = (s) => getComputedStyle(c.querySelector(s));
    return { open: getComputedStyle(document.querySelector('.navbar2_dropdown-list')).display, cardPad: getComputedStyle(c).padding, radius: getComputedStyle(c).borderTopLeftRadius, title: g('.navbar_services-card-title').fontSize, sub: g('.navbar_services-card-subtitle').fontSize, arrow: g('.navbar_services-card-arrow').width, gridGap: getComputedStyle(document.querySelector('.navbar-menu-services_grid')).rowGap, contentPad: getComputedStyle(document.querySelector('.navbar-dropdown-menu_content')).paddingTop }; })));
  await ctx.close(); }
  await b.close(); })();
