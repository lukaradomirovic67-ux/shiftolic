// Read only: find "Book a Call" buttons that sit inside a team section, on the main staging pages (1440).
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const PAGES = ['/', '/about', '/services', '/services/design-development', '/services/webflow-development', '/services/seo-aeo', '/services/support-maintenance', '/pricing', '/careers', '/our-work', '/resources', '/lets-talk'];
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  for (const path of PAGES) { const p = await ctx.newPage(); const r = await p.goto(B + path + '?f=' + Date.now(), { waitUntil: 'load' }).catch(e => null);
    const hits = await p.evaluate(() => [...document.querySelectorAll('a,button')].filter(a => /book a call/i.test(a.textContent)).map(a => {
      const sec = a.closest('section') || a.closest('[class*="section"]'); const card = a.parentElement;
      return { cls: a.className, secCls: sec ? sec.className : null, parentCls: card.className, gp: card.parentElement.className, html: a.outerHTML.slice(0, 600) }; }).filter(h => /team/i.test((h.secCls || '') + h.parentCls + h.gp)));
    console.log(path, r && r.status(), JSON.stringify(hits, null, 1)); await p.close(); }
  await b.close(); })();
