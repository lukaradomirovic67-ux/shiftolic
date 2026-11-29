// Preview only (nothing saved in Webflow): team "Book a Call" hover, now vs fixed (CSS injected in this browser).
// Fix: the arrow comes in right after the label (like every other button) instead of at the far edge; the background
// colour fades like on the other buttons (the Team embed's transition:transform dropped it). Frames at rest and 120/300/800 ms of hover. OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const FIX = fs.readFileSync(__dirname + '/fix.css', 'utf8');
const T = [0, 120, 300, 800];
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [1100, 800]]) for (const v of ['sada', 'novo']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/about?pv=' + Date.now(), { waitUntil: 'load' });
    await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' + (v === 'novo' ? FIX : '') }); await p.waitForTimeout(1200);
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } });
    await p.locator('.team_hire-btn').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
    const box = await p.evaluate(() => { const r = document.querySelector('.team_hire-btn').getBoundingClientRect(); return { x: r.left - 14, y: r.top - 14, width: r.width + 28, height: r.height + 28 }; });
    await p.screenshot({ path: `${OUT}/${w}-${v}-0000.png`, clip: box });
    await p.hover('.team_hire-btn');
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => { document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.team_hire-btn')).forEach(a => a.pause()); r(); })));
    for (const t of T.slice(1)) { await p.evaluate(t => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.team_hire-btn')).forEach(a => { try { a.currentTime = t; } catch (e) {} }), t); await p.waitForTimeout(50);
      await p.screenshot({ path: `${OUT}/${w}-${v}-${String(t).padStart(4, '0')}.png`, clip: box }); }
    const pos = await p.evaluate(() => { document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.team_hire-btn')).forEach(a => a.finish()); const a = document.querySelector('.team_hire-btn'); const tx = a.querySelector('.btn-shift_text').getBoundingClientRect(), ic = a.querySelector('.btn-shift_icon').getBoundingClientRect(), r = a.getBoundingClientRect();
      return { btnW: Math.round(r.width), textEnd: Math.round(tx.right - r.left), iconStart: Math.round(ic.left - r.left), iconEnd: Math.round(ic.right - r.left), gap: Math.round(ic.left - tx.right), leftSpace: Math.round(tx.left - r.left), rightSpace: Math.round(r.right - ic.right), bg: getComputedStyle(a).backgroundColor }; });
    console.log(w, v, JSON.stringify(pos), errs.length ? errs : ''); await ctx.close(); }
  await b.close(); })();
