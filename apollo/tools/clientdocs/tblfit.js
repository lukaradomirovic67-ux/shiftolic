// node tblfit.js <widths> [shotPrefix]: each table: fits in its wrapper, or wrapper scrolls (keyboard focusable); wrapper inside viewport
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ws = process.argv[2].split(',').map(Number); const shot = process.argv[3];
  for (const pg of ['accessibility-policy', 'multi-year-accessibility-plan']) for (const W of ws) {
    const p = await b.newPage({ viewport: { width: W, height: 800 } });
    await p.goto('https://apollo-corp-v2.webflow.io/' + pg + '?v=' + Date.now(), { waitUntil: 'networkidle' }).catch(() => {});
    const r = await p.evaluate(() => ({ page: [document.documentElement.scrollWidth, document.documentElement.clientWidth], t: [...document.querySelectorAll('.aoda-table-wrap')].map(w => {
      const t = w.querySelector('table'), wr = w.getBoundingClientRect();
      return { l: w.getAttribute('aria-label'), wrapRight: Math.round(wr.right), vw: innerWidth, scroll: w.scrollWidth > w.clientWidth ? w.scrollWidth - w.clientWidth : 0, tab: w.tabIndex, role: w.getAttribute('role') }; }) }));
    console.log(pg, W, JSON.stringify(r));
    if (shot) { const t = await p.$$('.aoda-table-wrap'); for (let i = 0; i < t.length; i++) await t[i].screenshot({ path: `${shot}-${pg}-${W}-${i}.png` }); }
    await p.close(); }
  await b.close(); })();
