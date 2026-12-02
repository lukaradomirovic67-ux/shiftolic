// Hero sections on /services and the 4 service pages: computed styles of every element inside the hero (classes, colours,
// backgrounds, sizes, SVG shape paths/fills, texts, links) at 1440, 768 and 390. Used before and after turning the components
// into plain sections; the two runs must match. OUT=file
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const PAGES = ['/services', '/services/design-development', '/services/webflow-development', '/services/seo-aeo', '/services/growth'];
const PROPS = ['display', 'position', 'width', 'height', 'max-width', 'padding', 'margin', 'color', 'background-color', 'background-image', 'font-size', 'line-height', 'border-radius', 'opacity', 'grid-row-gap', 'justify-content', 'align-items'];
(async () => { const b = await chromium.launch(); const out = {};
  for (const [w, h, m] of [[1440, 900, false], [768, 1024, true], [390, 844, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, reducedMotion: 'reduce' });
    for (const path of PAGES) { const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(B + path + '?cmp=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
      out[`${w} ${path}`] = { errs, els: await p.evaluate(PROPS => { const sec = document.querySelector('section.svc-hero'); if (!sec) return null;
        return [sec, ...sec.querySelectorAll('*')].map(e => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
          const o = { tag: e.tagName, cls: (e.getAttribute('class') || '').split(' ').filter(c => !c.startsWith('w-variant-')).join(' '), box: [Math.round(r.width), Math.round(r.height)] };
          PROPS.forEach(k => o[k] = cs.getPropertyValue(k));
          if (e.tagName === 'path') { o.d = e.getAttribute('d'); o.fill = e.getAttribute('fill') || cs.fill; }
          if (e.tagName === 'A') o.href = e.getAttribute('href');
          if (!e.children.length) o.text = (e.textContent || '').trim().slice(0, 80);
          if (e.tagName === 'IMG') o.src = (e.getAttribute('src') || '').split('/').pop();
          return o; }); }, PROPS) };
      await p.close(); }
    await ctx.close(); }
  fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1)); console.log('saved', Object.keys(out).length); await b.close(); })();
