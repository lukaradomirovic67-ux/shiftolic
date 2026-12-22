// Restyled cookie banner/modal check on staging: screenshots, geometry, flows. Google hosts blocked.
const { chromium } = require('playwright');
const W = process.env.W || 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const OUT = process.argv[2] || '.';
const trace = loc => `fl=1\nh=x\nip=1.2.3.4\nts=1\ncolo=FRA\nloc=${loc}\n`;
async function ctx(b, { loc='DE', w=1366, h=768, phone=false, dsf=1 } = {}) {
  const c = await b.newContext(phone ? { viewport:{width:w,height:h}, deviceScaleFactor:dsf, isMobile:true, hasTouch:true } : { viewport:{width:w,height:h}, deviceScaleFactor:dsf });
  await c.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body: trace(loc) }));
  await c.route(/google/, r => r.abort());
  return c;
}
const geo = () => {
  const r = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { x:Math.round(b.left), y:Math.round(b.top), w:Math.round(b.width), h:Math.round(b.height) }; };
  const bn = document.querySelector('[data-cookie="banner"]'), md = document.querySelector('[data-cookie="modal"]');
  const btns = [...document.querySelectorAll('[data-cookie="banner"] button, [data-cookie="modal"] button')].filter(x => x.offsetParent).map(x => ({ t:x.textContent.trim(), ...r(x), clipped: x.scrollWidth > x.clientWidth }));
  const cs = s => { const e = document.querySelector(s); return e && getComputedStyle(e); };
  return { vw: innerWidth, docOverflowX: document.documentElement.scrollWidth > innerWidth, banner: r(bn), bannerArt: r(document.querySelector('.cookie-banner_art')), card: r(document.querySelector('.cookie-modal_card')), modalArt: r(document.querySelector('.cookie-modal_art')), dialog: r(document.querySelector('.cookie-modal_dialog')), close: r(document.querySelector('.cookie-modal_close')), btns,
    bgPos: cs('.cookie-banner_component').backgroundPosition, anim: cs('.cookie-banner_component').animationName, modalAnim: cs('.cookie-modal_card') && cs('.cookie-modal_card').animationName,
    dialogScroll: (() => { const d = document.querySelector('.cookie-modal_dialog'); return d ? d.scrollHeight + '/' + d.clientHeight : null; })() };
};
(async () => {
  const b = await chromium.launch(); const out = {};
  const shot = async (p, name) => { await p.screenshot({ path: `${OUT}/${name}.png` }); };
  // desktop + phone, EU + US, banner + modal
  for (const [name, o] of [['eu-1366', { w:1366, h:768, dsf:2 }], ['us-1366', { loc:'US', w:1366, h:768, dsf:2 }], ['eu-1440', { w:1440, h:900 }], ['eu-1280', { w:1280, h:720 }], ['eu-375', { w:375, h:667, phone:true, dsf:2 }], ['us-375', { loc:'US', w:375, h:667, phone:true, dsf:2 }], ['eu-360', { w:360, h:640, phone:true }], ['eu-768', { w:768, h:1024 }]]) {
    const c = await ctx(b, o); const p = await c.newPage();
    await p.goto(W + '/', { waitUntil:'networkidle' }); await p.waitForSelector('[data-cookie="banner"]', { state:'visible' }); await p.waitForTimeout(1200);
    const g = await p.evaluate(geo);
    g.ctaCovered = await p.evaluate(() => { const bn = document.querySelector('[data-cookie="banner"]').getBoundingClientRect(); const cta = [...document.querySelectorAll('a.button')].find(a => /Strategist/.test(a.textContent)); if (!cta) return null; const c = cta.getBoundingClientRect();
      const ox = Math.max(0, Math.min(bn.right, c.right) - Math.max(bn.left, c.left)), oy = Math.max(0, Math.min(bn.bottom, c.bottom) - Math.max(bn.top, c.top)); return Math.round(ox*oy/(c.width*c.height)*100) + '%'; });
    out[name + ' banner'] = g; if (o.dsf === 2) await shot(p, name + '-banner');
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(900);
    out[name + ' modal'] = await p.evaluate(geo); if (o.dsf === 2) await shot(p, name + '-modal');
    if (name === 'eu-1366') { await p.click('[data-cookie="toggle-analytics"]'); await p.waitForTimeout(700); await shot(p, name + '-modal-on'); await p.hover('[data-cookie="modal"] [data-cookie="accept"]'); await p.waitForTimeout(600); await shot(p, name + '-modal-hover'); }
    await c.close();
  }
  // flows
  const st = async (p, c) => ({ banner: await p.evaluate(() => getComputedStyle(document.querySelector('[data-cookie="banner"]')).display), modal: await p.evaluate(() => getComputedStyle(document.querySelector('[data-cookie="modal"]')).display), ga: await p.evaluate(() => window['ga-disable-G-NNTMD9FV5D']), ck: decodeURIComponent(((await c.cookies()).find(x => x.name === 'nues_consent') || {}).value || '') });
  out.flows = {};
  for (const [name, loc, steps] of [['EU decline','DE',['banner decline']], ['EU accept','DE',['banner accept']], ['US ok','US',['banner ok']], ['EU settings save on','DE',['banner open-settings','toggle-analytics','save']], ['EU settings esc','DE',['banner open-settings','Escape']], ['EU settings overlay','DE',['banner open-settings','overlay']], ['EU settings close','DE',['banner open-settings','close']], ['EU settings accept all','DE',['banner open-settings','modal accept']]]) {
    const c = await ctx(b, { loc }); const p = await c.newPage(); await p.goto(W + '/', { waitUntil:'networkidle' }); await p.waitForTimeout(1000);
    for (const s of steps) {
      if (s === 'Escape') await p.keyboard.press('Escape');
      else if (s === 'overlay') await p.mouse.click(10, 10);
      else if (s.startsWith('banner ')) await p.click(`[data-cookie="banner"] [data-cookie="${s.slice(7)}"]`);
      else if (s.startsWith('modal ')) await p.click(`[data-cookie="modal"] [data-cookie="${s.slice(6)}"]`);
      else await p.click(`[data-cookie="${s}"]`);
      await p.waitForTimeout(400);
    }
    out.flows[name] = await st(p, c); await c.close();
  }
  // focus trap + focus on open
  { const c = await ctx(b, {}); const p = await c.newPage(); await p.goto(W + '/', { waitUntil:'networkidle' }); await p.waitForTimeout(1000);
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(400);
    const seq = []; seq.push(await p.evaluate(() => document.activeElement.getAttribute('data-cookie') || document.activeElement.textContent.trim()));
    for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => { const a = document.activeElement; return (a.getAttribute('data-cookie') || a.textContent.trim()) + (a.closest('[data-cookie="modal"]') ? '' : ' (OUTSIDE)'); })); }
    out.focusSeq = seq; await c.close(); }
  // reduced motion
  { const c = await b.newContext({ viewport:{width:1366,height:768}, reducedMotion:'reduce' }); await c.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, body: trace('DE') })); await c.route(/google/, r => r.abort());
    const p = await c.newPage(); await p.goto(W + '/', { waitUntil:'networkidle' }); await p.waitForTimeout(1000);
    out.reducedMotion = await p.evaluate(() => getComputedStyle(document.querySelector('.cookie-banner_component')).animationName); await c.close(); }
  console.log(JSON.stringify(out, null, 1)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
