const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const [W,SY] of [[1440,650],[1440,300],[1440,1100],[1000,700],[768,700],[375,800],[375,1200]]) {
    const p = await b.newPage({ viewport: { width: W, height: 900 } }); await require('./fontroute.js')(p);
    await p.goto('https://www.apollocorp.com/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
    await p.waitForTimeout(800);
    await p.evaluate(()=>{ jQuery(window).trigger('resize'); }); await p.waitForTimeout(300);
    await p.evaluate(y=>window.scrollTo(0,y), SY); await p.waitForTimeout(800);
    const r = await p.evaluate(()=>{
      const out=[];
      const ms=[...document.querySelectorAll('.parallax-mirror')].reverse(); // [sec-02, sec-03]
      [['#sec-02',ms[0],1500,1048],['#sec-03',ms[1],1500,800]].forEach(([sel,m,nw,nh])=>{
        const sec=document.querySelector(sel), de=document.documentElement, d=document;
        const winH=de.clientHeight, docH=Math.max(d.body.scrollHeight,de.scrollHeight,d.body.offsetHeight,de.offsetHeight,de.clientHeight);
        const ar=nw/nh,bw=sec.offsetWidth,bh=sec.offsetHeight,s=0.2, top=sec.getBoundingClientRect().top+pageYOffset;
        const maxO=Math.min(top,docH-winH),minO=Math.max(top+bh-winH,0);
        const hMin=bh+(maxO-minO)*(1-s)|0,oMin=(top-maxO)*(1-s)|0; let w,h,base,left;
        if(hMin*ar>=bw){w=hMin*ar|0;h=hMin;base=oMin;left=-(w-bw)/2|0;} else {w=bw;h=bw/ar|0;left=0;base=oMin-(h-hMin)/2|0;}
        const st0=Math.max(0,Math.min(docH-winH,pageYOffset)); const mine=base-(top-st0)*(1-s);
        const img=m.querySelector('img'); const ir=img.getBoundingClientRect(), mr=m.getBoundingClientRect();
        out.push(`${sel} orig img rel ${(ir.top-mr.top).toFixed(1)} L${(ir.left-mr.left).toFixed(0)} ${ir.width}x${ir.height} | mine ${mine.toFixed(1)} L${left} ${w}x${h} | mirrorTop-secTop ${(mr.top-sec.getBoundingClientRect().top).toFixed(1)}`);
      });
      return out;
    });
    console.log(W,SY,'\n  '+r.join('\n  '));
    await p.close();
  }
  await b.close();
})();
