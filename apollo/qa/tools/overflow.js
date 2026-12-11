const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, z] of [[320,1],[375,1],[479,1],[480,1],[600,1],[767,1],[768,1],[991,1],[992,1],[1024,1],[1280,1],[1440,1],[1280,2],[1440,2]]) {
    const p = await b.newPage({ viewport: { width: Math.round(w/z), height: 800 } }); await require('./fontroute.js')(p);
    await p.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, hh: document.querySelector('.full-width').getBoundingClientRect().height, toggle: getComputedStyle(document.querySelector('.menu-toggle')).display}));
    console.log(`${w}px @${z*100}% -> css ${Math.round(w/z)}px: scrollWidth ${r.sw} / client ${r.cw} ${r.sw>r.cw?'OVERFLOW':'ok'} header ${r.hh} toggle ${r.toggle}`);
    await p.close();
  }
  await b.close();
})();
