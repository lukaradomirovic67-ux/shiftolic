const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const w of [1440,768,375]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } }); await require('./fontroute.js')(p);
    await p.goto('https://www.apollocorp.com/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
    await p.waitForTimeout(1000);
    const info = await p.evaluate(()=>[...document.querySelectorAll('.slick-slide')].map(s=>{const r=s.getBoundingClientRect(); const cs=getComputedStyle(s); return `${s.className.replace('slick-quote slick-slide','')} h${r.height} w${r.width} ff=${cs.fontFamily} fw=${cs.fontWeight} pad=${cs.paddingLeft}/${cs.paddingRight} trans=${getComputedStyle(document.querySelector('.slick-track')).transition}`;}));
    console.log('=== '+w); info.forEach(l=>console.log(l));
    await p.close();
  }
  await b.close();
})();
