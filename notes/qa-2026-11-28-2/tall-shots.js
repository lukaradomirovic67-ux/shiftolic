// Phone 390 x 844: screenshot every section taller than one screen (list in tall-plan.json, from the QA crawl).
// The page is scrolled to the end first so lazy images and reveal animations run, then captured at scroll 0 (full page, clipped to the section).
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const plan = JSON.parse(fs.readFileSync('tall-plan.json', 'utf8')); const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const CSS = '.w-webflow-badge{display:none!important}[data-reveal],[data-reveal-early],[data-reveal-stagger]>*,[data-reveal-early-stagger]>*{opacity:1!important;transform:none!important}';
const pages = Object.entries(plan).map(([k, v]) => k === '__footer__' ? ['/', v.map(x => [x[1], x[2], x[3]]), 'footer'] : [k, v, null]);
(async () => { const b = await chromium.launch(); const meta = [];
  for (const [path, secs, tag] of pages) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto(B + path + '?tall=' + Date.now(), { waitUntil: 'load', timeout: 90000 }); await p.addStyleTag({ content: CSS });
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 350) { scrollTo(0, y); await new Promise(r => setTimeout(r, 140)); } scrollTo(0, document.documentElement.scrollHeight); await new Promise(r => setTimeout(r, 600)); scrollTo(0, 0); });
    await p.waitForTimeout(2500);
    for (const [i, sel, h] of secs) {
      const box = await p.evaluate(([i]) => { const main = document.querySelector('main'), foot = document.querySelector('footer');
        const tops = [...(main ? main.children : []), ...(foot ? foot.children : [])].filter(e => e.getBoundingClientRect().height > 0 && !['SCRIPT', 'STYLE'].includes(e.tagName));
        const e = tops[i]; const r = e.getBoundingClientRect(); return { x: 0, y: r.top + scrollY, w: 390, h: r.height, cls: e.tagName.toLowerCase() + '.' + String(e.className).trim().split(/\s+/).join('.') }; }, [i]);
      const name = `${(tag || path.replace(/\//g, '_').replace(/^_/, '') || 'home')}__${String(i).padStart(2, '0')}.png`;
      await p.screenshot({ path: `${OUT}/${name}`, fullPage: true, clip: { x: 0, y: box.y, width: 390, height: box.h } });
      meta.push({ page: tag ? 'footer' : path, i, sel, planned: h, now: Math.round(box.h), cls: box.cls, file: name, match: box.cls.startsWith(sel.split('.').slice(0, 2).join('.')) });
      console.log(path, i, Math.round(box.h), box.cls.slice(0, 50)); }
    await ctx.close(); }
  fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta, null, 1)); await b.close(); })();
