// Live staging: Our Work "Our Work Numbers" component. Heading, the 4 values/labels as rendered by the rings script
// (desktop labels .nr-lab, phone list .nr-list) after scrolling through the section, count-up end values, JS errors, screenshots. OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const res = {};
  for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, deviceScaleFactor: w === 1440 ? 1 : 2 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/our-work?num=' + Date.now(), { waitUntil: 'load' }); await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(1500);
    const top = await p.evaluate(() => { const s = document.querySelector('[data-ow-rings]'); return s.getBoundingClientRect().top + scrollY; });
    const hgt = await p.evaluate(() => document.querySelector('[data-ow-rings]').offsetHeight);
    for (let y = top - 200; y < top + hgt - h; y += 120) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60); }
    await p.waitForTimeout(1800);
    res[w] = await p.evaluate(() => { const s = document.querySelector('[data-ow-rings]');
      return { nrOn: s.classList.contains('nr-on'), heading: s.querySelector('h2').innerText, headingHTML: s.querySelector('h2').innerHTML,
        native: [...s.querySelectorAll('.ow-numbers_viz > .ow-stat')].map(e => e.querySelector('.ow-stat_value').textContent + ' | ' + e.querySelector('.ow-stat_label').textContent),
        labs: [...s.querySelectorAll('.nr-lab')].map(e => e.innerText.replace(/\n/g, ' | ')), list: [...s.querySelectorAll('.nr-list li')].map(e => e.innerText.replace(/\n/g, ' | ')) }; });
    res[w].errs = errs;
    // screenshot of the pinned stage near the end
    await p.evaluate(y => scrollTo(0, y), top + hgt - h - 200); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/our-work-numbers-${w}.png` });
    console.log(w, JSON.stringify(res[w])); await ctx.close(); }
  fs.writeFileSync(`${OUT}/verify.json`, JSON.stringify(res, null, 1)); await b.close(); })();
