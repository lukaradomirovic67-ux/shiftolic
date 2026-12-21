// node tbltry.js <W> <css> [shot] : inject css, measure table fit, list cells whose words break mid-word
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const W = +process.argv[2]; const css = process.argv[3]; const shot = process.argv[4];
  for (const pg of ['accessibility-policy', 'multi-year-accessibility-plan']) {
    const p = await b.newPage({ viewport: { width: W, height: 800 } });
    await p.goto('https://apollo-corp-v2.webflow.io/' + pg, { waitUntil: 'networkidle' }).catch(() => {});
    if (css) await p.addStyleTag({ content: css }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => [...document.querySelectorAll('table')].map(t => {
      const tr = t.getBoundingClientRect(), col = t.parentElement.getBoundingClientRect();
      const broken = [];
      for (const c of t.querySelectorAll('th,td')) { // a word split over two lines = one text node range with a word whose chars have different tops
        const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { const s = n.textContent; const re = /\S+/g; let m;
          while ((m = re.exec(s))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); if (rg.getClientRects().length > 1) broken.push(m[0]); } } }
      return { label: t.getAttribute('aria-label'), fits: tr.right <= col.right + 0.5, right: Math.round(tr.right), colRight: Math.round(col.right), broken }; }));
    console.log(pg, W, JSON.stringify(r));
    if (shot) { const t = await p.$$('table'); for (let i = 0; i < t.length; i++) await t[i].screenshot({ path: `${shot}-${pg}-${W}-${i}.png` }); }
    await p.close(); }
  await b.close(); })();
