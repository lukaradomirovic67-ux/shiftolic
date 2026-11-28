// Phone menu at 360 and 390, forms on every page (lead capture and booking requests blocked), 404 page.
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const paths = fs.readFileSync('paths43.txt', 'utf8').split('\n').filter(Boolean);
const BLOCK = ['script.google.com', 'api.cal.com', 'hooks.slack.com'];
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[360, 740], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto(B + '/about', { waitUntil: 'load' }); await p.waitForTimeout(1200);
    await p.tap('.w-nav-button'); await p.waitForTimeout(900);
    const m = await p.evaluate(() => { const menu = document.querySelector('.w-nav-menu'); const r = menu.getBoundingClientRect(); const links = [...menu.querySelectorAll('a,.w-dropdown-toggle')].filter(a => a.getBoundingClientRect().height > 0).map(a => a.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)); return { open: document.querySelector('.w-nav-button').classList.contains('w--open'), menuH: Math.round(r.height), bottom: Math.round(r.bottom), links }; });
    await p.screenshot({ path: `menu-${w}-open.png` });
    const dd = await p.$$('.w-nav-menu .w-dropdown-toggle'); const ddInfo = [];
    for (const t of dd) { await t.tap(); await p.waitForTimeout(600);
      ddInfo.push(await p.evaluate(() => { const o = document.querySelector('.w-dropdown-list.w--open'); if (!o) return 'no open list'; const r = o.getBoundingClientRect(); const menu = document.querySelector('.w-nav-menu'); return { items: [...o.querySelectorAll('a')].map(a => a.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)), listBottom: Math.round(r.bottom), vh: innerHeight, menuScrolls: menu.scrollHeight > menu.clientHeight + 1 }; }));
      await p.screenshot({ path: `menu-${w}-dd${ddInfo.length}.png` }); await t.tap(); await p.waitForTimeout(400); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    const closedEsc = await p.evaluate(() => !document.querySelector('.w-nav-button').classList.contains('w--open'));
    console.log('MENU', w, JSON.stringify(m), JSON.stringify(ddInfo), 'closes on Esc:', closedEsc);
    await ctx.close(); }
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  await p.route(u => BLOCK.some(h => u.host.endsWith(h)), r => r.abort());
  for (const path of paths) { await p.goto(B + path, { waitUntil: 'domcontentloaded' });
    const f = await p.evaluate(() => [...document.querySelectorAll('form')].map(f => ({ name: f.getAttribute('data-name') || f.id || f.className.slice(0, 30), fields: [...f.querySelectorAll('input:not([type=hidden]),textarea,select')].map(i => (i.name || i.id || i.type) + (i.required ? '*' : '')).slice(0, 12), action: f.getAttribute('action') || '', redirect: f.getAttribute('data-redirect') || '' })));
    if (f.length) console.log('FORMS', path, JSON.stringify(f)); }
  const r = await p.goto(B + '/this-page-does-not-exist-' + Date.now());
  console.log('404 status', r.status(), JSON.stringify(await p.evaluate(() => ({ h1: (document.querySelector('h1') || {}).textContent, links: [...document.querySelectorAll('main a')].map(a => a.getAttribute('href')).slice(0, 5) }))));
  await b.close(); })();
