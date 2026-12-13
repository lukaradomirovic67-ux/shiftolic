const { chromium } = require('playwright'); const fontroute = require('/home/user/shiftolic/apollo/qa/tools/fontroute.js');
const CSS = require('fs').readFileSync(process.argv[2], 'utf8');
(async () => { const b = await chromium.launch(); let bad = 0;
  for (const W of [1440, 1280, 992, 768, 479, 375, 320]) { const p = await b.newPage({ viewport: { width: W, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 1 }); await fontroute(p);
    await p.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'load' }); await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(1000);
    const hero = p.locator('.hero').first(); const a = await hero.screenshot();
    await p.addStyleTag({ content: CSS }); await p.waitForTimeout(200); const c = await hero.screenshot();
    const r = await p.evaluate(() => { const out = [];
      const ctr = [...document.querySelectorAll('.hero a, .hero button')];
      for (const e of ctr) { const r = e.getBoundingClientRect(); if (!r.width) continue; const h = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
        if (!(h === e || e.contains(h))) out.push('LOST ' + (e.getAttribute('aria-label')||e.textContent).trim().slice(0,20)); }
      for (const e of document.querySelectorAll('.hero-arrow')) { const r = e.getBoundingClientRect(); let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
        for (let y = r.y - 20; y <= r.bottom + 20; y++) for (let x = r.x - 20; x <= r.right + 20; x++) { const h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) { x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);} }
        out.push(e.getAttribute('aria-label') + ' hit ' + (x1-x0+1) + 'x' + (y1-y0+1)); }
      return out; });
    const lost = r.filter(x => x.startsWith('LOST')); const same = a.equals(c); bad += lost.length + (same?0:1);
    console.log(String(W).padEnd(5), 'hero pixels identical:', same, '|', r.join(' | ')); await p.close(); }
  console.log('PROBLEMS', bad); await b.close(); })();
