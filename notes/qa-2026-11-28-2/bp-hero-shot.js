// Phone 390: the blog post title section (bp-hero) on a post where it is taller than one screen.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/blog/webflow-vs-wordpress-for-b2b-saas-in-2026-whats-changed-and-when-each-one-wins', { waitUntil: 'load' });
  await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const e = document.querySelector('header.bp-hero'); const q = e.getBoundingClientRect(); return { y: q.top + scrollY, h: q.height }; });
  await p.screenshot({ path: process.argv[2], fullPage: true, clip: { x: 0, y: r.y, width: 390, height: r.h } }); console.log('bp-hero', Math.round(r.h)); await b.close(); })();
