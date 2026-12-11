// usage: node measure.js URL "sel1;sel2" widths
const { chromium } = require('playwright');
(async () => {
  const [,, url, sels, ws] = process.argv;
  const b = await chromium.launch();
  for (const w of ws.split(',').map(Number)) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } }); await require('./fontroute.js')(p);
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
    await p.waitForTimeout(800);
    const out = await p.evaluate((sels) => {
      const res=[]; const sw=document.documentElement.scrollWidth;
      for (const s of sels.split(';')) {
        const els=[...document.querySelectorAll(s)].slice(0,6);
        els.forEach((el,i)=>{ const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
          res.push(`${s}${els.length>1?'['+i+']':''} x=${r.x.toFixed(1)} y=${(r.y+scrollY).toFixed(1)} w=${r.width.toFixed(1)} h=${r.height.toFixed(1)} | fs=${cs.fontSize} lh=${cs.lineHeight} ff=${cs.fontFamily.split(',')[0]} c=${cs.color} m=${cs.marginTop}/${cs.marginBottom} p=${cs.paddingTop}/${cs.paddingRight}/${cs.paddingBottom}/${cs.paddingLeft} ta=${cs.textAlign} bg=${cs.backgroundImage.slice(0,30)}`);
        });
      }
      return [`scrollWidth=${sw}`, ...res];
    }, sels);
    console.log(`=== ${w}`); out.forEach(l=>console.log(l));
    await p.close();
  }
  await b.close();
})();
