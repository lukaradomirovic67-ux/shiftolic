// Live staging after the change: published site head equals the repo file on 6 pages; team "Book a Call" hover on About and
// Careers (1440, 1100, 800 with a mouse): arrow 10px after the label, label+arrow centred, background fades; rest look unchanged;
// other Shift buttons keep their arrow at the edge; reduced motion has no transition; phone 390; JS errors. OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const REF = fs.readFileSync('/home/user/shiftolic/webflow-assets/site-code/site-head.min.html', 'utf8');
const inBtn = "document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.team_hire-btn'))";
(async () => { const b = await chromium.launch(); const res = { head: {}, hover: {}, other: {}, reduced: {}, phone: {} };
  // 1. head
  for (const path of ['/', '/about', '/careers', '/lets-talk', '/pricing', '/blog']) {
    const html = await (await fetch(B + path + '?hd=' + Date.now())).text();
    res.head[path] = html.includes(REF.trim()); }
  console.log('head', JSON.stringify(res.head));
  // 2. hover
  for (const path of ['/about', '/careers']) for (const [w, h] of [[1440, 900], [1100, 800], [800, 1000]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w === 1440 ? 2 : 1 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(B + path + '?vh=' + Date.now(), { waitUntil: 'load' }); await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(1200);
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } });
    await p.locator('.team_hire-btn').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
    const box = await p.evaluate(() => { const r = document.querySelector('.team_hire-btn').getBoundingClientRect(); return { x: r.left - 14, y: r.top - 14, width: r.width + 28, height: r.height + 28 }; });
    const rest = await p.evaluate(() => { const a = document.querySelector('.team_hire-btn'), r = a.getBoundingClientRect(), tx = a.querySelector('.btn-shift_text').getBoundingClientRect(), cs = getComputedStyle(a);
      return { btnW: Math.round(r.width), leftSpace: Math.round(tx.left - r.left), rightSpace: Math.round(r.right - tx.right), iconOpacity: getComputedStyle(a.querySelector('.btn-shift_icon')).opacity, bg: cs.backgroundColor, transition: cs.transition }; });
    if (w === 1440) await p.screenshot({ path: `${OUT}/${path.replace('/', '')}-${w}-rest.png`, clip: box });
    await p.hover('.team_hire-btn');
    await p.evaluate(inB => new Promise(r => requestAnimationFrame(() => { eval(inB).forEach(a => a.pause()); r(); })), inBtn);
    const mid = await p.evaluate(inB => { eval(inB).forEach(a => { try { a.currentTime = 120; } catch (e) {} }); return getComputedStyle(document.querySelector('.team_hire-btn')).backgroundColor; }, inBtn);
    await p.evaluate(inB => eval(inB).forEach(a => a.finish()), inBtn); await p.waitForTimeout(80);
    const end = await p.evaluate(() => { const a = document.querySelector('.team_hire-btn'), r = a.getBoundingClientRect(), tx = a.querySelector('.btn-shift_text').getBoundingClientRect(), ic = a.querySelector('.btn-shift_icon').getBoundingClientRect();
      return { gap: Math.round(ic.left - tx.right), leftSpace: Math.round(tx.left - r.left), rightSpace: Math.round(r.right - ic.right), iconH: Math.round(ic.height), iconMidVsBtnMid: Math.round((ic.top + ic.height / 2) - (r.top + r.height / 2)), bg: getComputedStyle(a).backgroundColor, iconOpacity: getComputedStyle(a.querySelector('.btn-shift_icon')).opacity }; });
    if (w === 1440) await p.screenshot({ path: `${OUT}/${path.replace('/', '')}-${w}-hover.png`, clip: box });
    res.hover[`${path} ${w}`] = { rest, bgAt120ms: mid, end, errs }; console.log(path, w, JSON.stringify(res.hover[`${path} ${w}`]));
    if (path === '/about' && w === 1440) { // 3. other Shift buttons (CTA section on About): arrow still at the edge
      res.other = await p.evaluate(() => [...document.querySelectorAll('[data-shift]:not(.team_hire-btn)')].map(a => { const ic = a.querySelector('.btn-shift_icon'); const cs = getComputedStyle(ic);
        return { cls: a.className.split(' ')[0], pos: cs.position, right: cs.right, margin: cs.margin }; })); console.log('other', JSON.stringify(res.other)); }
    await ctx.close(); }
  // 4. reduced motion
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    await p.goto(B + '/about?rm=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1200);
    res.reduced = await p.evaluate(() => { const a = document.querySelector('.team_hire-btn'); return { btn: getComputedStyle(a).transition, icon: getComputedStyle(a.querySelector('.btn-shift_icon')).transition }; }); console.log('reduced', JSON.stringify(res.reduced)); await ctx.close(); }
  // 5. phone
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(B + '/about?ph=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1200);
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } });
    await p.locator('.team_hire-btn').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
    res.phone = await p.evaluate(() => { const a = document.querySelector('.team_hire-btn'), r = a.getBoundingClientRect(), tx = a.querySelector('.btn-shift_text').getBoundingClientRect();
      return { btnW: Math.round(r.width), btnH: Math.round(r.height), leftSpace: Math.round(tx.left - r.left), rightSpace: Math.round(r.right - tx.right), iconOpacity: getComputedStyle(a.querySelector('.btn-shift_icon')).opacity }; });
    const box = await p.evaluate(() => { const r = document.querySelector('.team_hire').getBoundingClientRect(); return { x: r.left - 8, y: r.top - 8, width: r.width + 16, height: r.height + 16 }; });
    await p.screenshot({ path: `${OUT}/about-390-rest.png`, clip: box });
    res.phone.errs = errs; console.log('phone', JSON.stringify(res.phone)); await ctx.close(); }
  fs.writeFileSync(`${OUT}/verify.json`, JSON.stringify(res, null, 1)); await b.close(); })();
