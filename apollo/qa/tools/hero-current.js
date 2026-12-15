// Hero slider: dots carry aria-current only while the slider is stopped (paused, hover, keyboard focus, reduced motion).
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const run = async (opts, label, fn) => {
    const ctx = await b.newContext(opts); const p = await ctx.newPage();
    await require('/home/user/shiftolic/apollo/qa/tools/fontroute.js')(p);
    await p.goto('https://apollo-corp-v2.webflow.io/?v=' + Date.now(), { waitUntil: 'networkidle' });
    const st = () => p.evaluate(() => ({ slide: [...document.querySelectorAll('.hero-slide')].findIndex(s => s.classList.contains('is-active')),
      cur: [...document.querySelectorAll('.hero-dot')].map(d => d.getAttribute('aria-current')).join(','),
      live: document.querySelector('.hero-slides').getAttribute('aria-live'),
      pause: document.querySelector('.hero-pause').getAttribute('aria-label') }));
    console.log('==', label); await fn(p, st); await ctx.close();
  };
  // phone, autoplay: sample 12 s
  await run({ ...devices['iPhone 13'] }, 'phone autoplay', async (p, st) => {
    for (let i = 0; i < 4; i++) { console.log(JSON.stringify(await st())); await p.waitForTimeout(3500); }
    await p.tap('.hero-pause'); await p.waitForTimeout(300); console.log('after pause', JSON.stringify(await st()));
    await p.tap('.hero-arrow.is-next'); await p.waitForTimeout(1200); console.log('after next', JSON.stringify(await st()));
    await p.tap('.hero-pause'); await p.waitForTimeout(300); console.log('after play', JSON.stringify(await st()));
  });
  await run({ viewport: { width: 1440, height: 900 } }, 'desktop hover/keyboard', async (p, st) => {
    console.log('start', JSON.stringify(await st()));
    await p.hover('.hero'); await p.waitForTimeout(300); console.log('hover', JSON.stringify(await st()));
    await p.mouse.move(5, 880); await p.waitForTimeout(300); console.log('leave', JSON.stringify(await st()));
    await p.focus('.hero-pause'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
    console.log('kb focus', JSON.stringify(await st()));
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1200); console.log('kb right', JSON.stringify(await st()));
  });
  await run({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, 'reduced motion', async (p, st) => {
    console.log('start', JSON.stringify(await st()));
  });
  await b.close();
})();
