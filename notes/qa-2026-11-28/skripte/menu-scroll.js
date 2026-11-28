// Small phones: with Services open in the menu, can the visitor reach Growth, Resources and "Book a call" by swiping?
const { chromium, devices } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[360, 740], [375, 667], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto(B + '/about', { waitUntil: 'load' }); await p.waitForTimeout(1200);
    await p.tap('.w-nav-button'); await p.waitForTimeout(800);
    await p.tap('.w-nav-menu .w-dropdown-toggle'); await p.waitForTimeout(700);
    const pos = () => p.evaluate(() => { const q = s => [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().height > 0); const g = [...document.querySelectorAll('.w-dropdown-list.w--open a')].pop(); const book = [...document.querySelectorAll('.w-nav-menu a')].find(a => /book a call/i.test(a.textContent)); const nav = document.querySelector('.navbar2_component'); return { growthBottom: Math.round(g.getBoundingClientRect().bottom), bookTop: Math.round(book.getBoundingClientRect().top), vh: innerHeight, scrollY: Math.round(scrollY), navPos: getComputedStyle(nav).position, bodyOverflow: getComputedStyle(document.body).overflow, htmlOverflow: getComputedStyle(document.documentElement).overflow, menuPos: getComputedStyle(document.querySelector('.w-nav-menu')).position, menuOverflowY: getComputedStyle(document.querySelector('.w-nav-menu')).overflowY }; });
    const before = await pos();
    // swipe up inside the menu (touch scroll) twice
    const cdp = await ctx.newCDPSession(p);
    for (let i = 0; i < 2; i++) { await cdp.send('Input.synthesizeScrollGesture', { x: Math.round(w / 2), y: Math.round(h * 0.7), yDistance: -400, speed: 800, gestureSourceType: 'touch' }); await p.waitForTimeout(500); }
    const after = await pos();
    await p.screenshot({ path: `menu-scroll-${w}x${h}.png` });
    console.log(`${w}x${h}`, 'before', JSON.stringify(before), '\n  after swipe', JSON.stringify(after));
    await ctx.close(); }
  await b.close(); })();
