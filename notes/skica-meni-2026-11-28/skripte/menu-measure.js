// Phone menu with Services open: structure of the dropdown cards, sizes, and whether everything fits without scrolling.
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[360, 740], [375, 667], [390, 844], [430, 932]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto(B + '/about?m=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1000);
    await p.tap('.w-nav-button'); await p.waitForTimeout(800); await p.tap('.w-nav-menu .w-dropdown-toggle'); await p.waitForTimeout(900);
    const info = await p.evaluate(() => {
      const holder = document.querySelector('.navbar-links_holder'); const list = document.querySelector('.w-nav-menu .w-dropdown-list');
      const r = e => { const q = e.getBoundingClientRect(); return [Math.round(q.top), Math.round(q.height), Math.round(q.width)]; };
      const kids = [...list.querySelectorAll('a')].map(a => ({ cls: a.className, r: r(a), txt: a.innerText.replace(/\s+/g, ' ').slice(0, 80), img: !!a.querySelector('img,video,svg'), kids: [...a.children].map(k => k.className + ':' + r(k).join('/')) }));
      const items = [...holder.children].map(k => ({ cls: k.className.slice(0, 50), r: r(k) }));
      return { holder: { cls: holder.className, sh: holder.scrollHeight, ch: holder.clientHeight, r: r(holder) }, list: { cls: list.className, r: r(list), html: list.innerHTML.length }, cards: kids, items };
    });
    console.log('\n==', w, h, JSON.stringify(info, null, 0));
    await p.screenshot({ path: `menu-now-${w}.png` });
    await ctx.close(); }
  await b.close(); })();
