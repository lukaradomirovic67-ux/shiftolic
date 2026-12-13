// Inject candidate CSS, check pixel identity of the footer and pointer hit areas of small targets.
const { chromium } = require('playwright');
const CSS = require('fs').readFileSync(process.argv[2], 'utf8');
const JS = process.argv[3] ? require('fs').readFileSync(process.argv[3], 'utf8') : '';
const fontroute = require('/home/user/shiftolic/apollo/qa/tools/fontroute.js');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const slug of ['', 'about', 'site-map']) for (const W of [1440, 1280, 992, 768, 479, 414, 390, 375, 360, 340, 320]) {
    const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1 });
    await fontroute(p); await p.route(/google\.com/, r => r.abort());
    await p.goto('https://apollo-corp-v2.webflow.io/' + slug, { waitUntil: 'load' });
    await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' });
    await p.waitForTimeout(600);
    const f = p.locator('footer').first();
    const a = await f.screenshot();
    await p.addStyleTag({ content: CSS }); if (JS) await p.addScriptTag({ content: JS });
    await p.waitForTimeout(200);
    const c = await f.screenshot();
    const same = a.equals(c);
    const r = await p.evaluate(() => {
      const out = [];
      const links = [...document.querySelectorAll('footer a, footer button')];
      // every link/button center still hits itself
      for (const e of links) { e.scrollIntoView({block:'center'}); const r = e.getBoundingClientRect(); if (!r.width) continue;
        const h = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
        if (!(h === e || e.contains(h))) out.push('CENTER-LOST ' + (e.textContent||e.className).trim().slice(0,20) + ' -> ' + (h && (h.textContent||h.className).trim().slice(0,20))); }
      // effective hit box of small footer targets (scan 1px grid around them)
      for (const e of document.querySelectorAll('.ft-sub-link')) { e.scrollIntoView({block:'center'}); const r = e.getBoundingClientRect();
        let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
        for (let y = r.y - 16; y <= r.bottom + 16; y++) for (let x = r.x - 16; x <= r.right + 16; x++) {
          const h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) { x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);} }
        out.push(`${(e.textContent||'').trim().slice(0,8).padEnd(8)} hit ${(x1-x0+1)}x${(y1-y0+1)} box ${r.width.toFixed(0)}x${r.height.toFixed(0)}`); }
      return out; });
    const lost = r.filter(x => x.startsWith('CENTER-LOST')); bad += lost.length + (same ? 0 : 1);
    const small = r.filter(x => !x.startsWith('CENTER') && / hit (\d+)x(\d+)/.test(x) && (+x.match(/hit (\d+)x(\d+)/)[1] < 24 || +x.match(/hit (\d+)x(\d+)/)[2] < 24));
    if(lost.length) console.log('   ', lost.join(' | '));
    console.log((slug||'home').padEnd(9), String(W).padEnd(5), 'footer pixels identical:', same, '| lost:', lost.length, '| hit<24:', small.length, small.join('; ').slice(0, 200));
    await p.close();
  }
  console.log('PROBLEMS', bad); await b.close();
})();
