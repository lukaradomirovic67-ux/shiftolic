const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch();
 for(const W of [1440,1000,768,600,481,375]){ const p=await b.newPage({viewport:{width:W,height:900}}); await require('./fontroute.js')(p);
  await p.goto('https://apollo-corp-v2.webflow.io/?v='+Date.now(),{waitUntil:'networkidle'});
  const r=await p.evaluate(()=>[...document.querySelectorAll('.ft-a11y li a')].map(a=>{const rs=[...a.getClientRects()]; return a.textContent.replace(/⁠/g,'')+' ['+rs.length+' lines: '+rs.map(x=>x.width.toFixed(0)).join('/')+']'}).join(' | '));
  console.log(W, r); await p.close(); }
 await b.close(); })();
