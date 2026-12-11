const { chromium } = require('playwright');
(async () => {
  const [,, url] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 375, height: 812 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(800);
  await p.click('.menu-toggle'); await p.waitForTimeout(600);
  await p.click('.has-sub > .sub-toggle'); await p.waitForTimeout(600);
  const out = await p.evaluate(() => {
    const pick = (el) => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
      return [el.tagName+'.'+(typeof el.className=='string'?el.className:''), +r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1), cs.padding, cs.margin, cs.lineHeight, cs.display, (el.childElementCount==0?el.textContent.trim().slice(0,18):'')]};
    const q = s => [...document.querySelectorAll(s)];
    return q('.full-width, .logo, .main-nav, .menu-toggle, .menu-toggle-text, .menu-icon, .menu-icon-bar, .menu-links, .menu-links > li, .menu-links > li > a, .sub-toggle, .sub-toggle-icon, .sub-menu, .sub-menu li a').filter(e=>e.getClientRects().length).slice(0,40).map(pick);
  });
  out.forEach(o=>console.log(JSON.stringify(o)));
  await b.close();
})();
