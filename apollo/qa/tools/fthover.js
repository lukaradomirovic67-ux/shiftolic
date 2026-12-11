const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch();
  const res={};
  for(const [k,u,sel] of [['o','https://www.apollocorp.com/',{l:'.col-md-9 .ft-links a',s:'.ft-sub-links a'}],['s','https://apollo-corp-v2.webflow.io/?v='+Date.now(),{l:'.ft-col .ft-link',s:'.ft-sub-links a'}]]){
    const p=await b.newPage({viewport:{width:1440,height:900}}); await require('./fontroute.js')(p);
    await p.goto(u,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
    const out=[];
    const links=p.locator(sel.l); const subs=p.locator(sel.s);
    for(const [loc,i] of [[links,0],[links,8],[subs,0],[subs,3],[subs,4]]){
      const el=loc.nth(i); await el.scrollIntoViewIfNeeded();
      const before=await el.evaluate(e=>getComputedStyle(e).color);
      await el.hover(); await p.waitForTimeout(120); const mid=await el.evaluate(e=>getComputedStyle(e).color);
      await p.waitForTimeout(500); const after=await el.evaluate(e=>getComputedStyle(e).color+' '+getComputedStyle(e).transitionDuration);
      out.push(`${(await el.innerText()).slice(0,20).padEnd(20)} ${before} -> 120ms ${mid} -> ${after}`);
      await p.mouse.move(1,1); await p.waitForTimeout(400);
    }
    res[k]=out; await p.close();
  }
  console.log('ORIG\n'+res.o.join('\n')+'\nSTG\n'+res.s.join('\n'));
  // keyboard: tab through footer on staging
  const p=await b.newPage({viewport:{width:1440,height:900}}); await require('./fontroute.js')(p);
  await p.goto('https://apollo-corp-v2.webflow.io/?v='+Date.now(),{waitUntil:'networkidle'});
  await p.addStyleTag({content:'.w-webflow-badge{display:none!important}'});
  await p.focus('.ft-logo-link'); const seq=[];
  for(let i=0;i<30;i++){ const d=await p.evaluate(()=>{const a=document.activeElement; const c=getComputedStyle(a); return `${a.tagName} ${(a.innerText||a.getAttribute('aria-label')||a.querySelector('img')?.alt||'').replace(/\n/g,' ').slice(0,40)} | ${a.getAttribute('href')} ${a.target||''} | outline ${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`}); seq.push(d); if(i===3){ await p.screenshot({path:'/home/user/shiftolic/apollo/qa/staging/kb-footer-link.png', clip:{x:150,y:0,width:700,height:900}}); } if(i===28){ await p.locator('.is-linkedin').screenshot({path:'/tmp/claude-0/s/709840334991/scratchpad/kb-li.png'}); } await p.keyboard.press('Tab'); }
  console.log(seq.join('\n'));
  await b.close();
})();
