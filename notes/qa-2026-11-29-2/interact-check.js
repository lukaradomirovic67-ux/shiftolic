// Phone 390: Services tabs (menu now on top) switch on tap and the glider follows; About timeline year tap shows its text on the same screen; Pricing tabs still work.
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(B + '/services?ic=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('.services-tabs_menu').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -70)); await p.waitForTimeout(1500);
  const tabs = await p.$$('.services-tabs_menu .services-tabs_tab');
  for (const i of [1, 2, 3, 0]) { await tabs[i].tap(); await p.waitForTimeout(1300);
    const r = await p.evaluate(i => { const t = document.querySelectorAll('.services-tabs_menu .services-tabs_tab')[i]; const g = document.querySelector('.services-tabs_glider'); const cur = document.querySelector('.services-tabs_panel.is-current .services-tabs_title');
      const tr = t.getBoundingClientRect(), gr = g ? g.getBoundingClientRect() : null; return { active: t.classList.contains('is-active') || t.classList.contains('w--current'), title: cur ? cur.textContent.trim().replace(/\s+/g, ' ') : '?', gliderOnTab: gr ? Math.abs(gr.left - tr.left) < 4 && Math.abs(gr.top - tr.top) < 4 : 'no glider' }; }, i);
    console.log('tab', i, JSON.stringify(r)); if (i === 2) await p.screenshot({ path: 'svc-tab-seo-390.png' }); }
  await p.goto(B + '/about?ic=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1200);
  await p.evaluate(() => { const s = document.querySelector('section.about-timeline'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 57); }); await p.waitForTimeout(1500);
  const pills = await p.$$('.about-timeline_pill'); console.log('pills', pills.length);
  if (pills.length > 2) { await pills[2].tap(); await p.waitForTimeout(3800); }
  console.log('timeline', JSON.stringify(await p.evaluate(() => { const st = document.querySelector('.about-timeline_step.is-on'); const t = st && st.querySelector('.about-timeline_step-text'); const tm = st && st.querySelector('.about-timeline_team');
    const r = t ? t.getBoundingClientRect() : null, rt = tm ? tm.getBoundingClientRect() : null; return { title: st ? st.querySelector('.about-timeline_step-title').textContent.trim().slice(0, 40) : '?', textBottom: r && Math.round(r.bottom), teamBottom: rt && Math.round(rt.bottom), vh: innerHeight, textVisible: r ? r.bottom <= innerHeight : false, teamVisible: rt ? rt.bottom <= innerHeight : false }; })));
  await p.screenshot({ path: 'timeline-2025-390.png' });
  await p.goto(B + '/pricing?ic=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const pt = await p.$$('.pr-tabs a, .pr-tabs button, .pr-tabs [role=tab]'); if (pt.length > 1) { await pt[1].tap(); await p.waitForTimeout(1200); }
  console.log('pricing tabs', pt.length, JSON.stringify(await p.evaluate(() => ({ heroClass: document.querySelector('.pr-hero').className, h: Math.round(document.querySelector('.pr-hero').getBoundingClientRect().height) }))));
  console.log('errors', errs); await b.close(); })();
