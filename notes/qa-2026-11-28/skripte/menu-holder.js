// Does .navbar-links_holder scroll when Services is open? Check sizes, then a touch swipe and a direct scrollTop.
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[360, 740], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto(B + '/about', { waitUntil: 'load' }); await p.waitForTimeout(1000);
    await p.tap('.w-nav-button'); await p.waitForTimeout(800); await p.tap('.w-nav-menu .w-dropdown-toggle'); await p.waitForTimeout(700);
    const st = () => p.evaluate(() => { const hd = document.querySelector('.navbar-links_holder'); const book = [...document.querySelectorAll('.w-nav-menu a')].find(a => /book a call/i.test(a.textContent)); const dl = document.querySelector('.w-dropdown-list.w--open'); const cs = getComputedStyle(dl);
      return { holderTop: Math.round(hd.getBoundingClientRect().top), holderH: hd.clientHeight, holderScrollH: hd.scrollHeight, scrollTop: hd.scrollTop, bookTop: Math.round(book.getBoundingClientRect().top), listPos: cs.position, listH: Math.round(dl.getBoundingClientRect().height), holderKids: [...hd.children].map(k => k.className.split(' ')[0] + ':' + Math.round(k.getBoundingClientRect().height) + ':' + getComputedStyle(k).flexShrink) }; });
    console.log(w, 'open', JSON.stringify(await st()));
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Input.synthesizeScrollGesture', { x: Math.round(w / 2), y: Math.round(h * 0.6), yDistance: -300, speed: 600, gestureSourceType: 'touch' }); await p.waitForTimeout(600);
    console.log(w, 'after swipe', JSON.stringify(await st()));
    await p.evaluate(() => { document.querySelector('.navbar-links_holder').scrollTop = 400; }); await p.waitForTimeout(300);
    console.log(w, 'after scrollTop=400', JSON.stringify(await st()));
    await ctx.close(); }
  await b.close(); })();
