const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const W of (process.argv[2]||'1000,800,767,600,481,479').split(',').map(Number)) {
    const p = await b.newPage({ viewport: { width: W, height: 900 } }); await require('./fontroute.js')(p);
    await p.goto('https://www.apollocorp.com/', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
    await p.waitForTimeout(600);
    const r = await p.evaluate(()=>{
      const f=document.querySelector('footer#main'), top=f.getBoundingClientRect().top+scrollY;
      const R=(el)=>{const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); return `x${r.x.toFixed(1)} y+${(r.y+scrollY-top).toFixed(1)} ${r.width.toFixed(1)}x${r.height.toFixed(1)} fl:${cs.float} m:${cs.margin} p:${cs.padding}`;};
      const out=[`footer ${R(f)} h:${getComputedStyle(f).height} ov:${getComputedStyle(f).overflow}`];
      const cont=f.querySelector('.container'); out.push('container '+R(cont));
      const c3=f.querySelector('.container>.row>.col-md-3'), c9=f.querySelector('.container>.row>.col-md-9');
      out.push('logoCol '+R(c3)); out.push('logo '+R(c3.querySelector('img')));
      out.push('col9 '+R(c9)); out.push('ftrow '+R(c9.querySelector('.row')));
      c9.querySelectorAll('.col-md-3').forEach((c,i)=>out.push(`col${i} `+R(c)));
      out.push('hr '+R(f.querySelector('.fw-sep')));
      out.push('legal '+R(f.querySelector('.legal')));
      out.push('sub '+R(f.querySelector('.ft-sub-links')));
      out.push('subli0 '+R(f.querySelector('.ft-sub-links li')));
      out.push('ul.ft-links '+R(c9.querySelector('ul.ft-links')));
      return out;
    });
    console.log('=== '+W+'\n'+r.join('\n')); await p.close();
  }
  await b.close();
})();
