const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'load' });
  const seq=[];
  for (let i=0;i<32;i++){ await p.keyboard.press('Tab'); seq.push(await p.evaluate(()=>{const a=document.activeElement; return a.tagName+(a.className?'.'+String(a.className).split(' ')[0]:'')+'['+(a.getAttribute('aria-label')||a.textContent.trim().slice(0,16))+']';})); }
  console.log(seq.join('\n'));
  // skip link activation: lands on main
  await p.goto('https://apollo-corp-v2.webflow.io/', { waitUntil: 'load' });
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  console.log('after skip Enter:', await p.evaluate(()=>document.activeElement.tagName+'#'+document.activeElement.id+' hash='+location.hash));
  await p.keyboard.press('Tab');
  console.log('next Tab:', await p.evaluate(()=>document.activeElement.getAttribute('aria-label')));
  // dot 1 via keyboard
  for(let i=0;i<3;i++) await p.keyboard.press('Tab');
  await p.keyboard.press('Tab');
  console.log('focus', await p.evaluate(()=>document.activeElement.getAttribute('aria-label')));
  await p.keyboard.press('Enter'); await p.waitForTimeout(1000);
  console.log('after Enter on dot2: active slide', await p.evaluate(()=>[...document.querySelectorAll('.hero-slide')].findIndex(s=>s.classList.contains('is-active'))+1));
  await b.close();
})();
