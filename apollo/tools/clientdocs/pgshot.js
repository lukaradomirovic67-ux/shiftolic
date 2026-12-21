// node pgshot.js <outPrefix> <widths> : full-page screenshots of the two AODA pages (badge hidden)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const [,, out, ws] = process.argv;
  for (const pg of ['accessibility-policy', 'multi-year-accessibility-plan']) for (const W of ws.split(',').map(Number)) {
    const p = await b.newPage({ viewport: { width: W, height: 900 } });
    await p.goto('https://apollo-corp-v2.webflow.io/' + pg + '?v=' + Date.now(), { waitUntil: 'networkidle' }).catch(() => {});
    await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}-${pg}-${W}.png`, fullPage: true }); await p.close(); }
  await b.close(); })();
