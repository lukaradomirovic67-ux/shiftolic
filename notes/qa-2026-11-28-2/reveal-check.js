// Elements the fast crawl saw as not yet revealed: scroll slowly to each one (like a person) and check it becomes visible.
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const T = [['/blog/aeo-for-marketing-teams-what-you-can-do-without-a-developer', ['.bp-tk', '.bp-side', '.bp-tk_ai-title']], ['/services', ['.trusted_header', '.trusted_video', '.trusted_grid']],
  ['/careers', ['h2.heading-style-h2.text-color-white.text-align-center']], ['/our-work/shiftolic', ['.cs-copy', '.cs-shots', '.cs-gallery_cards']], ['/about', ['h2.heading-style-h2.text-color-dark-navy.text-align-center']],
  ['/services/design-development', ['.svc-steps_left']], ['/blog', ['.cta-v2_text']]];
(async () => { const b = await chromium.launch(); let bad = 0;
  for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) for (const [path, sels] of T) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m }); const p = await ctx.newPage();
    await p.goto(B + path + '?rv=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(800);
    for (const sel of sels) {
      const el = await p.$(sel); if (!el) { console.log(w, path, sel, 'not found'); continue; }
      const top = await el.evaluate(e => e.getBoundingClientRect().top + scrollY);
      for (let y = 0; y < top - h * 0.4; y += 250) { await p.mouse.wheel(0, 250); await p.waitForTimeout(90); }
      await p.waitForTimeout(1500);
      const o = await el.evaluate(e => { let min = 1; for (let x = e; x && x !== document.body; x = x.parentElement) min = Math.min(min, +getComputedStyle(x).opacity); const r = e.getBoundingClientRect(); return { opacity: +min.toFixed(2), h: Math.round(r.height), inView: r.top < innerHeight && r.bottom > 0 }; });
      const ok = o.h === 0 || o.opacity > 0.95; if (!ok) bad++;
      console.log(ok ? 'ok ' : 'BAD', w, path, sel, JSON.stringify(o)); }
    await ctx.close(); }
  console.log('not revealed after slow scroll:', bad); await b.close(); })();
