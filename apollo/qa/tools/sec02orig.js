const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const w of [1440,1000,768,600,375]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } }); await require('./fontroute.js')(p);
    await p.goto('https://www.apollocorp.com/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
    await p.waitForTimeout(1500);
    const sec = await p.$('#sec-02'); const box = await sec.boundingBox();
    await p.evaluate(y=>window.scrollTo(0,y), box.y - 200); await p.waitForTimeout(600);
    const info = await p.evaluate(()=>{
      const q=s=>document.querySelector(s); const R=el=>{if(!el)return null;const r=el.getBoundingClientRect();return `x${r.x.toFixed(1)} y${(r.y+scrollY).toFixed(1)} ${r.width.toFixed(1)}x${r.height.toFixed(1)}`};
      const cs=el=>getComputedStyle(el);
      const pm=q('.parallax-mirror'); const pi=pm&&pm.querySelector('img');
      const prev=q('.slick-prev'), next=q('.slick-next'), act=q('.slick-active .slick-quote')||q('.slick-current');
      const bp=getComputedStyle(prev,'::before');
      return {
        sec:R(q('#sec-02')), secBg:cs(q('#sec-02')).backgroundColor+' '+cs(q('#sec-02')).backgroundImage.slice(0,60),
        slick:R(q('.slick-01')), list:R(q('.slick-list')), active:R(act), activeH: act&&act.outerHTML.slice(0,300),
        quoteStyle: act&&(cs(act).fontFamily+' '+cs(act).fontSize+'/'+cs(act).lineHeight+' '+cs(act).color+' pad '+cs(act).paddingTop+' bt '+cs(act).borderTopWidth),
        prev:R(prev), next:R(next), prevHTML: prev&&prev.outerHTML, bp: bp.content+' '+bp.fontFamily+' '+bp.fontSize+' '+bp.opacity+' '+bp.color+' lh '+bp.lineHeight,
        mirror: pm && (pm.style.cssText), img: pi && (pi.style.cssText + ' nat ' + pi.naturalWidth+'x'+pi.naturalHeight),
        slides: [...document.querySelectorAll('.slick-slide')].map(s=>s.className+' '+(s.getAttribute('aria-hidden'))+' '+s.getAttribute('tabindex')).join(' | '),
        track: q('.slick-track')&&q('.slick-track').style.cssText, slickAttrs: [...q('.slick-01').attributes].map(a=>a.name+'='+a.value).join(' '),
        sw: document.documentElement.scrollWidth, scrollY
      };
    });
    console.log('=== '+w, JSON.stringify(info,null,1));
    await p.close();
  }
  await b.close();
})();
