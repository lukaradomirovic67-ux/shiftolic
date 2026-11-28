// Sketch: the author box on a blog post now (bio cut to 3 lines) vs with the whole bio (phone 390 and desktop 1440).
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const PATHS = ['/blog/aeo-vs-seo-in-2026-whats-the-difference-and-why-it-matters', '/blog/webflow-vs-wix-in-2026-which-one-is-right-for-your-site'];
const FULL = '.bp-author_bio{-webkit-line-clamp:unset!important;line-clamp:unset!important;display:block!important;overflow:visible!important;max-height:none!important}';
(async () => { const b = await chromium.launch();
  for (const [w, h, m] of [[390, 844, true], [1440, 900, false]]) for (const [i, path] of PATHS.entries()) for (const mode of ['now', 'new']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto(B + path + '?bio=' + Date.now(), { waitUntil: 'load' });
    if (mode === 'new') await p.addStyleTag({ content: FULL });
    await p.addStyleTag({ content: '[data-reveal],[data-reveal-early],[data-reveal-stagger]>*{opacity:1!important;transform:none!important}' });
    const box = await p.evaluate(() => { const bio = document.querySelector('.bp-author_bio'); let c = bio; for (let k = 0; k < 4 && c.parentElement; k++) { c = c.parentElement; if (c.getBoundingClientRect().width > bio.getBoundingClientRect().width + 20) break; }
      c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { cls: c.className, x: r.left, y: r.top + scrollY, w: r.width, h: r.height, bioH: Math.round(bio.getBoundingClientRect().height), sh: bio.scrollHeight }; });
    await p.waitForTimeout(800);
    await p.screenshot({ path: `bio-${mode}-${w}-${i}.png`, fullPage: true, clip: { x: Math.max(0, box.x - 16), y: box.y - 16, width: Math.min(w, box.w + 32), height: box.h + 32 } });
    console.log(w, i, mode, box.cls, 'bio height', box.bioH, 'full text height', box.sh);
    await ctx.close(); }
  await b.close(); })();
