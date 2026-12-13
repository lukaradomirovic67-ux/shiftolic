// Run axe-core (WCAG 2.0 A + AA rules) on every published page at desktop and phone width.
// Usage: node axeall.js <pages.json> <out.json>
// TAGS=wcag2a,wcag2aa,wcag21aa,wcag22aa,best-practice to widen the rule set (default: WCAG 2.0 A + AA).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const pages = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3];
const BASE = process.env.BASE || 'https://apollo-corp-v2.webflow.io/';
const TAGS = (process.env.TAGS || 'wcag2a,wcag2aa').split(',');

(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const width of [1280, 375]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    for (const p of pages) {
      const page = await ctx.newPage();
      await page.route(/webflow-files-prod|fonts\.googleapis/, r => r.abort());
      try {
        await page.goto(BASE + p.slug, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(1500);
        await page.addScriptTag({ content: AXE });
        const r = await page.evaluate(async (tags) => {
          const res = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete'] });
          const pick = a => a.map(v => ({ id: v.id, impact: v.impact, tags: v.tags.filter(t => /^wcag\d|best-practice/.test(t)), n: v.nodes.length,
            nodes: v.nodes.slice(0, 4).map(x => ({ t: x.target.join(' '), s: (x.failureSummary || '').slice(0, 240), h: x.html.slice(0, 160) })) }));
          return { violations: pick(res.violations), incomplete: pick(res.incomplete), passes: res.passes.length };
        }, TAGS);
        results.push({ slug: p.slug || '/', width, ...r });
        console.log(width, p.slug || '/', 'viol', r.violations.map(v => v.id + ':' + v.n).join(',') || '0', 'inc', r.incomplete.map(v => v.id + ':' + v.n).join(','));
      } catch (e) {
        results.push({ slug: p.slug || '/', width, error: String(e).slice(0, 200) });
        console.log(width, p.slug, 'ERROR', String(e).slice(0, 120));
      }
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(out, JSON.stringify(results, null, 1));
  console.log('DONE');
})();
