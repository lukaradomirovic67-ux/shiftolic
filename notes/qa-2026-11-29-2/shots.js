// Design review: full-page screenshots of the main pages at desktop 1440 and phone 390 (reveal animations shown, badge hidden). OUT=dir
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const PAGES = ['/', '/services', '/services/design-development', '/pricing', '/our-work', '/our-work/ballerine', '/about', '/careers', '/resources', '/blog', '/blog/webflow-vs-framer-in-2026-which-one-is-right-for-your-site', '/lets-talk'];
(async () => { const b = await chromium.launch();
  for (const [vn, o] of [['d', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['p', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }]]) {
    const ctx = await b.newContext({ ...o, reducedMotion: 'reduce' });
    for (const path of PAGES) { const name0 = (path === '/' ? 'home' : path.slice(1).replace(/\//g, '__')).slice(0, 60); if (fs.existsSync(`${OUT}/${vn}-${name0}.jpg`)) continue; const p = await ctx.newPage(); try {
      await p.goto(B + path + '?ds=' + Date.now(), { waitUntil: 'load', timeout: 90000 });
      await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}[data-reveal],[data-reveal-early],[data-reveal-stagger]>*,[data-reveal-early-stagger]>*{opacity:1!important;translate:none!important;transform:none!important}' });
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } scrollTo(0, 0); });
      await p.waitForTimeout(1500);
      const name = (path === '/' ? 'home' : path.slice(1).replace(/\//g, '__')).slice(0, 60);
      await p.screenshot({ path: `${OUT}/${vn}-${name}.jpg`, fullPage: true, type: 'jpeg', quality: 70, timeout: 120000 });
      } catch (e) { console.log('fail', vn, path, e.message.slice(0, 80)); } await p.close(); }
    await ctx.close(); }
  await b.close(); console.log('done'); })();
