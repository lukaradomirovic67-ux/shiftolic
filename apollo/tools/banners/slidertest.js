const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/webflow-files-prod|www\.google\.com/, r => r.abort());
  const p = await ctx.newPage();
  await p.goto('https://apollo-corp-v2.webflow.io/?t=' + Date.now(), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const state = () => p.evaluate(() => [...document.querySelectorAll('.hero-slide')].map(s => ({
    active: s.classList.contains('is-active'), hidden: s.getAttribute('aria-hidden'),
    capVis: getComputedStyle(s.querySelector('.hero-caption')).visibility,
    capSel: getComputedStyle(s.querySelector('.hero-caption')).userSelect,
    font: getComputedStyle(s.querySelector('.ban-t')).fontFamily })));
  console.log('start', JSON.stringify(await state()));
  await p.click('.hero-arrow.is-next'); await p.waitForTimeout(900);
  console.log('after next', JSON.stringify((await state()).map(s => s.active)));
  // drag on the track from right to left
  const box = await p.locator('#hero-slides').boundingBox();
  await p.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.4);
  await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(box.x + box.width * (0.7 - i * 0.05), box.y + box.height * 0.4);
  await p.mouse.up(); await p.waitForTimeout(900);
  console.log('after drag', JSON.stringify((await state()).map(s => s.active)), 'selection:', JSON.stringify(await p.evaluate(() => String(getSelection()))));
  // keyboard: focus prev button and press Enter
  await p.focus('.hero-arrow.is-prev'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  console.log('after prev key', JSON.stringify((await state()).map(s => s.active)));
  // inner page: text selection on non-slider banner still possible, cursor
  await p.goto('https://apollo-corp-v2.webflow.io/offices-locations?t=' + Date.now(), { waitUntil: 'load' });
  console.log('contact cursor', await p.evaluate(() => getComputedStyle(document.querySelector('.ban-t')).cursor),
    'h1 count', await p.evaluate(() => document.querySelectorAll('h1').length),
    'overflowX', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  for (const w of [1920, 320]) { await p.setViewportSize({ width: w, height: 800 });
    console.log(w, 'overflowX', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      'caption inside banner', await p.evaluate(() => { const h = document.querySelector('.hero').getBoundingClientRect();
        return [...document.querySelectorAll('.ban-t')].every(e => { const r = e.getBoundingClientRect(); return r.left >= h.left && r.right <= h.right + 0.5 && r.top >= h.top && r.bottom <= h.bottom + 0.5; }); })); }
  await b.close();
})();
