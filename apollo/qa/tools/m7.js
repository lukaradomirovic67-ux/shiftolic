const { chromium } = require('playwright');
(async () => {
  const [,, w] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 812 } }); await require('./fontroute.js')(p);
  await p.goto('https://www.apollocorp.com/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(800);
  const out = await p.evaluate(() => {
    const pick = (el) => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
      return [el.tagName+'.'+(typeof el.className=='string'?el.className:'')+'#'+el.id, +r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1), cs.padding, cs.margin, cs.lineHeight, cs.display, cs.fontSize]};
    let el=document.querySelector('img.logo'); const chain=[]; while(el && el.tagName!=='BODY'){chain.push(pick(el)); el=el.parentElement;}
    return chain.concat([...document.querySelectorAll('.slicknav_menu, #slick-nav, header#main > .row, header#main > .row > div')].map(pick));
  });
  out.forEach(o=>console.log(JSON.stringify(o)));
  await b.close();
})();
