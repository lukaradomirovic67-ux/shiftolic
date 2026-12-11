const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const log = (...a) => console.log(...a);
  const info = (p) => p.evaluate(() => { const e=document.activeElement; const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
    return `${e.tagName}.${e.className} "${(e.innerText||'').trim().slice(0,22)}" exp=${e.getAttribute('aria-expanded')} outline=${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} vis=${r.width>0&&cs.visibility!=='hidden'} opacity=${cs.opacity}`; });
  // Desktop
  let p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await require('./fontroute.js')(p);
  await p.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'networkidle' });
  log('lang=', await p.evaluate(()=>document.documentElement.lang));
  log('stray <link> in li:', await p.evaluate(()=>document.querySelectorAll('li link').length));
  for (let i=0;i<10;i++){ await p.keyboard.press('Tab'); await p.waitForTimeout(350); log('D tab', i+1, await info(p)); }
  await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  log('after Enter on sub-toggle:', await info(p), 'submenu visible=', await p.evaluate(()=>getComputedStyle(document.getElementById('sub-products')).display));
  await p.keyboard.press('Tab'); log('tab into submenu:', await info(p));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  log('after Esc:', await info(p), 'submenu=', await p.evaluate(()=>getComputedStyle(document.getElementById('sub-products')).display));
  await p.keyboard.press('Enter'); for(let i=0;i<10;i++) await p.keyboard.press('Tab');
  log('tab out of submenu:', await info(p), 'submenu=', await p.evaluate(()=>getComputedStyle(document.getElementById('sub-products')).display), 'li.is-open count', await p.evaluate(()=>document.querySelectorAll('.is-open').length));
  // skip link
  await p.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'networkidle' });
  await p.keyboard.press('Tab'); const r = await p.evaluate(()=>{const e=document.activeElement.getBoundingClientRect();return [document.activeElement.className, e.x, e.y, e.width, e.height]}); log('skip link focused at', JSON.stringify(r));
  await p.screenshot({path:'/home/user/shiftolic/apollo/qa/staging/kb-skip.png', clip:{x:0,y:0,width:500,height:100}});
  // focus ring screenshot on Products toggle
  for (let i=0;i<9;i++) await p.keyboard.press('Tab');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  await p.screenshot({path:'/home/user/shiftolic/apollo/qa/staging/kb-products.png', clip:{x:500,y:0,width:500,height:460}});
  await p.close();
  // Mobile
  p = await b.newPage({ viewport: { width: 375, height: 812 } }); await require('./fontroute.js')(p);
  await p.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'networkidle' });
  for (let i=0;i<3;i++){ await p.keyboard.press('Tab'); log('M tab', i+1, await info(p)); }
  await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  log('menu open?', await p.evaluate(()=>document.querySelector('.main-nav').classList.contains('is-open')), await info(p));
  for (let i=0;i<3;i++){ await p.keyboard.press('Tab'); log('M tab', i+1, await info(p)); }
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); log('sub opened:', await info(p));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); log('Esc 1:', await info(p), 'menu open', await p.evaluate(()=>document.querySelector('.main-nav').classList.contains('is-open')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(500); log('Esc 2:', await info(p), 'menu open', await p.evaluate(()=>document.querySelector('.main-nav').classList.contains('is-open')));
  await p.keyboard.press('Tab'); log('tab after close (should skip hidden menu):', await info(p));
  await b.close();
})();
