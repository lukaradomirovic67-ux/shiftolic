const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const W of [1440,768,375]) {
    const p = await b.newPage({ viewport: { width: W, height: 900 } }); await require('./fontroute.js')(p);
    await p.goto('https://www.apollocorp.com/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
    await p.waitForTimeout(800);
    const r = await p.evaluate(()=>{
      const f=document.querySelector('footer#main'), fr=f.getBoundingClientRect(), top=fr.top+scrollY;
      const R=(el)=>{const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); return `x${r.x.toFixed(1)} y+${(r.y+scrollY-top).toFixed(1)} ${r.width.toFixed(1)}x${r.height.toFixed(1)} ${cs.fontFamily.split(',')[0]} ${cs.fontSize}/${cs.lineHeight} ${cs.color} fw${cs.fontWeight}`;};
      const out=[`footer ${R(f)} pad ${getComputedStyle(f).padding} bs ${getComputedStyle(f).boxSizing} bg ${getComputedStyle(f).backgroundColor}`];
      out.push('logo '+R(f.querySelector('.logo-footer')));
      f.querySelectorAll('.col-md-9 .col-md-3').forEach((c,i)=>{out.push(`col${i} `+R(c)); const lis=c.querySelectorAll('li'); out.push(`  li0 ${R(lis[0])} | li1 ${R(lis[1])} ${lis[1].querySelector('a')?'a:'+R(lis[1].querySelector('a')):''}`);});
      out.push('hr '+R(f.querySelector('.fw-sep'))+' bg '+getComputedStyle(f.querySelector('.fw-sep')).backgroundColor);
      out.push('legal '+R(f.querySelector('.legal')));
      out.push('sublinks '+R(f.querySelector('.ft-sub-links')));
      f.querySelectorAll('.ft-sub-links li').forEach((li,i)=>{const a=li.querySelector('a'); const af=getComputedStyle(li,'::after'); out.push(`  sub${i} ${R(li)} a:${a?R(a):''} after:${af.content} ml${af.marginLeft}`);});
      const ic=f.querySelector('.fa'); out.push('icon '+R(ic)+' '+getComputedStyle(ic,'::before').content);
      out.push('docH '+document.documentElement.scrollHeight);
      // text widths for planning
      const m=document.createElement('span'); m.style.cssText='font:14px CenturyGothic;position:absolute;white-space:nowrap'; document.body.appendChild(m);
      ['Liquid Soap & Sanitizers','Offices & Location','info@apollocorp.com','Accessibility at Apollo','Accessibility Policy','Multi-Year Accessibility Plan 2026–2031','Multi-Year Accessibility','Plan 2026–2031','ACCESSIBILITY','Accessibility'].forEach(t=>{m.textContent=t; out.push(`  w "${t}" ${m.getBoundingClientRect().width.toFixed(1)}`)});
      m.style.fontFamily='CenturyGothicBold'; ['ACCESSIBILITY','Accessibility','Contact Us'].forEach(t=>{m.textContent=t; out.push(`  wb "${t}" ${m.getBoundingClientRect().width.toFixed(1)}`)});
      return out;
    });
    console.log('=== '+W+'\n'+r.join('\n')); await p.close();
  }
  await b.close();
})();
