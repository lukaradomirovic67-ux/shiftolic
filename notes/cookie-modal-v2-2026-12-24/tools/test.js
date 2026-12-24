// Cookie settings v2 on staging (or W=...): Cookies used lists, Reject all, switch glow, buttons pinned to the bottom,
// phone layout, EU and US banners, saved choice. Screenshots go to the folder above this one.
const { chromium } = require('playwright');
const W = process.env.W || 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const OUT = __dirname + '/..';
const trace = loc => `fl=1\nh=x\nip=1.2.3.4\nts=1\ncolo=FRA\nloc=${loc}\n`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
async function ctx(b, { w = 1440, h = 1000, phone = false, loc = 'DE', dsf = 1 } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, isMobile: phone, hasTouch: phone });
  await c.route('**/cdn-cgi/trace*', r => r.fulfill({ status: 200, contentType: 'text/plain', body: trace(loc) }));
  await c.route(/challenges\.cloudflare/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(W + '/', { waitUntil: 'networkidle' }); await p.waitForSelector('[data-cookie="banner"]', { state: 'visible', timeout: 8000 }); await p.waitForTimeout(800);
  return { c, p, errs };
}
const consent = async c => ((await c.cookies()).find(x => x.name === 'nues_consent') || {}).value || '';
const gaCookies = async c => (await c.cookies()).filter(x => /^_ga/.test(x.name)).map(x => x.name);
const state = p => p.evaluate(() => {
  const d = document.querySelector('.cookie-modal_dialog'), a = document.querySelector('[data-cookie="modal"] .cookie-modal_actions');
  const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bottom: Math.round(b.bottom) }; };
  return {
    btns: [...a.querySelectorAll('button')].map(x => ({ t: x.textContent.trim(), dc: x.dataset.cookie, clipped: x.scrollWidth > x.clientWidth, ...r(x) })),
    lists: [...document.querySelectorAll('[data-cookie="used"]')].map(x => ({ exp: x.getAttribute('aria-expanded'), shown: getComputedStyle(document.getElementById(x.getAttribute('aria-controls'))).display !== 'none', icon: x.querySelector('.cookie-modal_used-icon').classList.contains('is-open'), type: x.type, tag: x.tagName })),
    dialog: r(d), scroll: d.scrollHeight + '/' + d.clientHeight, actions: r(a),
    toggleShadow: getComputedStyle(document.querySelector('[data-cookie="toggle-analytics"]')).boxShadow,
    overflowX: document.documentElement.scrollWidth > innerWidth,
  };
});
(async () => {
  const b = await chromium.launch();
  // 1. EU desktop: open, lists, glow, pinned buttons
  { const { c, p, errs } = await ctx(b, { dsf: 2 });
    ok(await p.isVisible('[data-cookie="banner"] [data-cookie="decline"]'), 'EU banner shows Decline');
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(700);
    let s = await state(p);
    ok(s.btns.map(x => x.t).join('|') === 'Save settings|Reject all|Accept all', 'buttons: ' + s.btns.map(x => `${x.t}(${x.dc}) ${x.w}px`).join(', '));
    ok(s.btns.every(x => !x.clipped), 'no button text clipped');
    ok(s.btns[0].x < s.btns[1].x - 60 && Math.abs(s.btns[1].w - s.btns[2].w) < 2, 'Save on the left, Reject and Accept equal width on the right');
    ok(s.lists.every(x => x.exp === 'false' && !x.shown && x.tag === 'BUTTON' && x.type === 'button'), 'both lists closed, real buttons');
    await p.screenshot({ path: OUT + '/desktop-1-zatvoreno.png' });
    await p.click('[aria-controls="cookie-used-necessary"]'); await p.waitForTimeout(400);
    s = await state(p); ok(s.lists[0].exp === 'true' && s.lists[0].shown && s.lists[0].icon && !s.lists[1].shown, 'Necessary list opens (aria-expanded, arrow)');
    await p.click('[aria-controls="cookie-used-necessary"]'); await p.waitForTimeout(400);
    s = await state(p); ok(s.lists[0].exp === 'false' && !s.lists[0].shown && !s.lists[0].icon, 'Necessary list closes again');
    await p.click('[aria-controls="cookie-used-necessary"]'); await p.click('[aria-controls="cookie-used-analytics"]');
    await p.click('[data-cookie="toggle-analytics"]'); await p.waitForTimeout(1300);
    s = await state(p); ok(/0px 0px 0px 6px/.test(s.toggleShadow), 'switch on has the glow: ' + s.toggleShadow.slice(0, 70));
    ok(s.actions.bottom <= s.dialog.bottom + 1, `buttons inside the window with both lists open (scroll ${s.scroll}, actions bottom ${s.actions.bottom}, dialog bottom ${s.dialog.bottom})`);
    await p.screenshot({ path: OUT + '/desktop-2-otvoreno.png' });
    await p.evaluate(() => { const d = document.querySelector('.cookie-modal_dialog'); d.scrollTop = d.scrollHeight; }); await p.waitForTimeout(300);
    s = await state(p); ok(s.actions.bottom <= s.dialog.bottom + 1, 'buttons still at the bottom after scrolling down');
    // keyboard: Escape closes, focus back
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    ok(!(await p.isVisible('[data-cookie="modal"]')), 'Escape closes the window');
    ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
    await c.close(); }
  // 2. Reject all = Decline
  { const { c, p } = await ctx(b);
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(500);
    await p.click('[data-cookie="toggle-analytics"]'); await p.click('[data-cookie="modal"] [data-cookie="decline"]'); await p.waitForTimeout(500);
    const v = decodeURIComponent(await consent(c));
    ok(/^analytics=0\|v1\|/.test(v) && !(await p.isVisible('[data-cookie="modal"]')) && !(await p.isVisible('[data-cookie="banner"]')), 'Reject all (even with the switch on): saved ' + v + ', window and banner closed');
    ok((await gaCookies(c)).length === 0, 'no Google Analytics cookies after Reject all: ' + (await gaCookies(c)).join(','));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    ok(!(await p.isVisible('[data-cookie="banner"]')), 'banner stays hidden after reload');
    await c.close(); }
  // 3. Accept all and Save settings
  { const { c, p } = await ctx(b);
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(500);
    await p.click('[data-cookie="modal"] [data-cookie="accept"]'); await p.waitForTimeout(500);
    ok(/^analytics=1/.test(decodeURIComponent(await consent(c))), 'Accept all saves analytics=1'); await c.close(); }
  { const { c, p } = await ctx(b);
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(500);
    await p.click('[data-cookie="toggle-analytics"]'); await p.click('[data-cookie="save"]'); await p.waitForTimeout(500);
    ok(/^analytics=1/.test(decodeURIComponent(await consent(c))), 'Save settings with the switch on saves analytics=1'); await c.close(); }
  // 4. Phone 375
  { const { c, p, errs } = await ctx(b, { w: 375, h: 812, phone: true, dsf: 2 });
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(700);
    await p.click('[aria-controls="cookie-used-necessary"]'); await p.click('[data-cookie="toggle-analytics"]'); await p.waitForTimeout(600);
    let s = await state(p); const [sv, rj, ac] = s.btns;
    ok(rj.y === ac.y && sv.y > rj.y && rj.w > 130 && Math.abs(rj.w - ac.w) < 2 && sv.w > rj.w * 1.8, `phone: Reject ${rj.w} + Accept ${ac.w} in one row, Save ${sv.w} full width below`);
    ok(s.btns.every(x => !x.clipped) && !s.overflowX, 'phone: nothing clipped, no sideways scroll');
    ok(s.actions.bottom <= s.dialog.bottom + 1, `phone: buttons pinned (scroll ${s.scroll})`);
    await p.screenshot({ path: OUT + '/telefon-375.png' });
    await p.evaluate(() => { const d = document.querySelector('.cookie-modal_dialog'); d.scrollTop = d.scrollHeight; }); await p.waitForTimeout(300);
    await p.screenshot({ path: OUT + '/telefon-375-dole.png' });
    ok(errs.length === 0, 'phone: no page errors'); await c.close(); }
  { const { c, p } = await ctx(b, { w: 320, h: 640, phone: true });
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(600);
    await p.click('[aria-controls="cookie-used-analytics"]'); await p.waitForTimeout(300);
    const s = await state(p); ok(s.btns.every(x => !x.clipped) && !s.overflowX, 'phone 320: nothing clipped (' + s.btns.map(x => x.w).join('/') + ')');
    const cell = await p.evaluate(() => { const e = [...document.querySelectorAll('#cookie-used-analytics .cookie-modal_table-cell')]; return e.every(x => x.scrollWidth <= x.clientWidth + 1); });
    ok(cell, 'phone 320: table cells fit'); await c.close(); }
  // 5. US notice
  { const { c, p } = await ctx(b, { loc: 'US' });
    ok(await p.isVisible('[data-cookie="banner"] [data-cookie="ok"]') && !(await p.isVisible('[data-cookie="banner"] [data-cookie="decline"]')), 'US banner: OK, no Decline');
    await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(500);
    const on = await p.getAttribute('[data-cookie="toggle-analytics"]', 'aria-checked');
    ok(on === 'true', 'US: switch starts on'); await p.click('[data-cookie="modal"] [data-cookie="decline"]'); await p.waitForTimeout(400);
    ok(/^analytics=0/.test(decodeURIComponent(await consent(c))), 'US: Reject all turns analytics off'); await c.close(); }
  await b.close(); console.log(fails ? `\n${fails} FAILED` : '\nALL OK');
})();
