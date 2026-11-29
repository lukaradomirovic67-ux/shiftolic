// Read only: the team "Book a Call" button (About, 1440) at rest and during hover, plus how other data-shift buttons on the site behave, for comparison. OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto(B + '/about?h=' + Date.now(), { waitUntil: 'load' }); await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(1500);
  const sel = '.team_hire-btn';
  await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } });
  await p.locator(sel).scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  const info = await p.evaluate(sel => { const a = document.querySelector(sel); const out = [];
    for (const e of [a, ...a.querySelectorAll('*')]) { const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
      out.push({ tag: e.tagName, cls: e.getAttribute('class'), x: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), disp: cs.display, jc: cs.justifyContent, pos: cs.position, color: cs.color, bg: cs.backgroundColor, tr: cs.transform, trans: cs.transition.slice(0, 160), pad: cs.padding, op: cs.opacity, ov: cs.overflow }); }
    return { html: a.outerHTML, els: out }; }, sel);
  fs.writeFileSync(`${OUT}/button.json`, JSON.stringify(info, null, 1));
  const box = await p.evaluate(sel => { const r = document.querySelector(sel).closest('.team_hire').getBoundingClientRect(); return { x: r.left - 10, y: r.top - 10, width: r.width + 20, height: r.height + 20 }; }, sel);
  await p.screenshot({ path: `${OUT}/rest.png`, clip: box });
  await p.hover(sel); for (const t of [60, 150, 300, 500, 800]) { await p.waitForTimeout(t === 60 ? 60 : t - [60, 150, 300, 500, 800][[60, 150, 300, 500, 800].indexOf(t) - 1]); await p.screenshot({ path: `${OUT}/hover-${t}.png`, clip: box }); }
  const hov = await p.evaluate(sel => { const a = document.querySelector(sel); return [a, ...a.querySelectorAll('span')].map(e => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { cls: e.getAttribute('class'), x: Math.round(r.left), w: Math.round(r.width), color: cs.color, bg: cs.backgroundColor, tr: cs.transform, op: cs.opacity }; }); }, sel);
  fs.writeFileSync(`${OUT}/button-hover.json`, JSON.stringify(hov, null, 1)); console.log('hover', JSON.stringify(hov));
  // other data-shift buttons on the page and site CSS rules that mention shift
  const others = await p.evaluate(() => [...document.querySelectorAll('[data-shift]')].map(e => ({ cls: e.className, text: e.textContent.trim().slice(0, 30), style: e.getAttribute('style') })));
  console.log('data-shift on about', JSON.stringify(others));
  const rules = await p.evaluate(() => { const out = []; for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch (e) { continue; }
    const walk = list => { for (const r of list) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.cssText && /shift|team_hire/.test(r.cssText)) out.push((r.parentRule && r.parentRule.conditionText ? '@' + r.parentRule.conditionText + ' ' : '') + r.cssText.slice(0, 400)); } }; walk(rs); } return out; });
  fs.writeFileSync(`${OUT}/rules.txt`, rules.join('\n')); console.log(rules.length, 'rules');
  await b.close(); })();
