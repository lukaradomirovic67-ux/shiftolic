const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 375, height: 812 } });
  await p.goto('https://www.apollocorp.com/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(800);
  await p.click('.slicknav_btn'); await p.waitForTimeout(600);
  await p.click('.slicknav_nav li.slicknav_parent > a'); await p.waitForTimeout(600);
  const out = await p.evaluate(() => {
    const pick = (el) => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
      return [el.tagName+'.'+(typeof el.className=='string'?el.className:''), +r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1), cs.padding, cs.margin, cs.lineHeight, cs.height, cs.display, (el.childElementCount==0?el.textContent.trim().slice(0,18):'')]};
    const q = s => [...document.querySelectorAll(s)];
    return q('.slicknav_menu, .slicknav_btn, .slicknav_nav, .slicknav_nav > li, .slicknav_nav > li > a, .slicknav_parent a > a, .slicknav_arrow, .slicknav_nav ul, .slicknav_nav ul li, .slicknav_nav ul li a').filter(e=>e.getClientRects().length).slice(0,40).map(pick);
  });
  out.forEach(o=>console.log(JSON.stringify(o)));
  const css = await p.evaluate(()=>{const r=[];for(const s of document.styleSheets){try{for(const ru of s.cssRules){const t=ru.cssText;if(/sub-menu|slicknav_nav (ul|li|a)|slicknav_arrow/.test(t))r.push(t.slice(0,220))}}catch(e){}}return r});
  css.forEach(c=>console.log(c));
  await b.close();
})();
