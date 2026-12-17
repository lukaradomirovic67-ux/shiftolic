// node bshots.js <outdir> [widths]  : screenshot every banner placement on staging
const { chromium } = require('playwright'); const fs = require('fs');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const widths = (process.argv[3] || '1920,1440,1280,991,768,600,375').split(',').map(Number);
const ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const P0 = [['', 1], ['', 2], ['', 3], ['products'], ['research-development'], ['about'], ['compliance'], ['services'], ['distribution'], ['mission'], ['animal-testing'], ['green-initiative'], ['offices-locations'], ['privacy'], ['careers']];
const P = ONLY ? P0.filter(([s, k]) => ONLY.includes((s || 'home') + (k ? '-s' + k : ''))) : P0;
(async () => {
  const b = await chromium.launch();
  for (const w of widths) {
    const ctx = await b.newContext({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await ctx.route(/webflow-files-prod/, r => r.abort());
    const p = await ctx.newPage();
    for (const [slug, k] of P) {
      await p.goto('https://apollo-corp-v2.webflow.io/' + slug + '?b=' + Date.now(), { waitUntil: 'load' });
      await p.evaluate(async () => { document.querySelectorAll('.hero img').forEach(i => i.loading = 'eager'); await document.fonts.load('500 40px Gotham').catch(() => 0); await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('.hero img')].map(i => i.decode().catch(() => 0))); });
      await p.addStyleTag({ content: `.hero-pause{visibility:hidden!important}` + (k ? `.hero-slide{visibility:hidden!important;transform:none!important;transition:none!important}.hero-slide:nth-child(${k}){visibility:visible!important}` : '') });
      await p.waitForTimeout(250);
      const name = (slug || 'home') + (k ? '-s' + k : '');
      await p.locator('.hero').first().screenshot({ path: `${out}/${name}-${w}.png` });
      const ax = await p.locator('.hero').first().ariaSnapshot().catch(() => '');
      fs.writeFileSync(`${out}/${name}-${w}.aria.txt`, ax);
    }
    await ctx.close();
  }
  await b.close();
})();
