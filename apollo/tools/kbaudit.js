// Keyboard audit of every published page: skip link, tab order, visible focus, traps, mobile menu.
// Usage: node kbaudit.js <pages.json> <out.json>
const { chromium } = require('playwright');
const fs = require('fs');
const pages = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const BASE = process.env.BASE || 'https://apollo-corp-v2.webflow.io/';

const info = () => {
  const a = document.activeElement;
  if (!a || a === document.body) return { tag: 'BODY' };
  const cs = getComputedStyle(a);
  const r = a.getBoundingClientRect();
  const drawn = s => (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
  // A ring may be drawn on ::before/::after (footer links since 14 Dec: ring at the old link box).
  const pseudo = p => { const s = getComputedStyle(a, p); return s.content !== 'none' && s.content !== 'normal' && s.display !== 'none' && drawn(s); };
  const ring = drawn(cs) || pseudo('::before') || pseudo('::after');
  return { tag: a.tagName, cls: String(a.className || '').split(' ')[0], txt: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 30),
    href: a.getAttribute('href'), ring, w: Math.round(r.width), h: Math.round(r.height),
    inView: r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth, hidden: cs.visibility === 'hidden' || cs.opacity === '0' };
};

(async () => {
  const browser = await chromium.launch();
  const out = [];
  for (const p of pages) {
    const res = { slug: p.slug || '/' };
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.route(/webflow-files-prod|fonts\.googleapis/, r => r.abort());
    await page.goto(BASE + p.slug, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(800);
    await page.keyboard.press('Tab');
    const first = await page.evaluate(info);
    res.skipFirst = first.cls === 'skip-link' && first.inView && first.w > 0;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    res.skipToMain = await page.evaluate(() => document.activeElement.id === 'main-content');
    // full tab cycle from the top
    await page.goto(BASE + p.slug, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(500);
    const total = await page.evaluate(() => [...document.querySelectorAll('a[href],button,input,select,textarea,iframe,[tabindex]')]
      .filter(e => e.tabIndex >= 0 && !e.disabled && e.offsetParent !== null).length);
    const seen = []; let same = 0, prevKey = '';
    for (let i = 0; i < 400; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(25);
      const f = await page.evaluate(info);
      if (f.tag === 'BODY' && seen.length) break;
      const key = f.tag + f.cls + f.txt + f.href;
      same = key === prevKey ? same + 1 : 0; prevKey = key;
      if (same > 3) { res.trap = key; break; }
      if (f.tag === 'IFRAME') { seen.push(f); break; } // focus enters the map; tested separately
      seen.push(f);
    }
    res.tabStops = seen.length; res.tabbable = total;
    res.noRing = seen.filter(f => !f.ring && f.tag !== 'IFRAME').map(f => f.tag + '.' + f.cls + ' ' + f.txt);
    res.invisible = seen.filter(f => f.hidden || f.w === 0 || f.h === 0).map(f => f.tag + '.' + f.cls + ' ' + f.txt);
    // desktop dropdowns: open with keyboard
    res.dropdowns = await page.evaluate(() => [...document.querySelectorAll('.sub-toggle')].length);
    for (const id of ['sub-products', 'sub-commitments']) {
      const t = page.locator(`.sub-toggle[aria-controls="${id}"]`);
      if (!(await t.count())) continue;
      await t.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(250);
      const open = await page.evaluate(id => { const t = document.querySelector(`.sub-toggle[aria-controls="${id}"]`); const m = document.getElementById(id);
        return t.getAttribute('aria-expanded') === 'true' && m && getComputedStyle(m).display !== 'none' && getComputedStyle(m).visibility !== 'hidden'; }, id);
      await page.keyboard.press('Escape'); await page.waitForTimeout(250);
      const closed = await page.evaluate(id => document.querySelector(`.sub-toggle[aria-controls="${id}"]`).getAttribute('aria-expanded') === 'false', id);
      res['dd_' + id] = open && closed;
    }
    await ctx.close();
    // phone: menu button
    const m = await browser.newContext({ viewport: { width: 375, height: 800 } });
    const mp = await m.newPage();
    await mp.route(/webflow-files-prod|fonts\.googleapis/, r => r.abort());
    await mp.goto(BASE + p.slug, { waitUntil: 'load', timeout: 60000 });
    await mp.waitForTimeout(500);
    await mp.locator('.menu-toggle').focus();
    await mp.keyboard.press('Enter'); await mp.waitForTimeout(400);
    res.mobileMenu = await mp.evaluate(() => {
      const t = document.querySelector('.menu-toggle'); const menu = document.getElementById('main-menu');
      return t.getAttribute('aria-expanded') === 'true' && getComputedStyle(menu).display !== 'none';
    });
    await mp.keyboard.press('Escape'); await mp.waitForTimeout(300);
    res.mobileMenuEsc = await mp.evaluate(() => document.querySelector('.menu-toggle').getAttribute('aria-expanded') === 'false');
    await m.close();
    out.push(res);
    console.log(JSON.stringify(res));
  }
  await browser.close();
  fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
  console.log('DONE');
})();
