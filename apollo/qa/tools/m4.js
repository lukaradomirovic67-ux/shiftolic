const { chromium } = require('playwright');
(async () => {
  const [,, url, w, mode] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(800);
  if (mode==='open') { await p.click('.menu-toggle'); await p.waitForTimeout(600); }
  if (mode==='hover') { await p.hover('.has-sub > .menu-link'); await p.waitForTimeout(500); }
  const out = await p.evaluate(() => {
    const pick = (el) => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
      return {tag:el.tagName+'.'+(typeof el.className=='string'?el.className:''), x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1), fs:cs.fontSize, lh:cs.lineHeight, ff:cs.fontFamily.slice(0,16), fw:cs.fontWeight, col:cs.color, txt:(el.childElementCount==0?el.textContent.trim().slice(0,22):'')}};
    const q = s => [...document.querySelectorAll(s)];
    return q('.full-width, .header-main, .logo, .sub-nav, .sub-nav-item, .main-nav, .menu-toggle, .menu-toggle-text, .menu-icon, .menu-icon-bar, .menu-links, .menu-links > .menu-item, .menu-links > .menu-item > .menu-link, .sub-toggle, .sub-menu, .sub-menu-link').filter(e=>e.getClientRects().length).map(pick);
  });
  out.forEach(o=>console.log(JSON.stringify(o)));
  if (process.argv[5]) await p.screenshot({path: process.argv[5], clip:{x:0,y:0,width:+w,height: mode==='open'?520:(mode==='hover'?480:140)}});
  await b.close();
})();
