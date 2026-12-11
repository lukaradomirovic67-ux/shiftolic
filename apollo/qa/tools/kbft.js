const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}}); await require('./fontroute.js')(p);
 await p.goto('https://apollo-corp-v2.webflow.io/?v='+Date.now(),{waitUntil:'networkidle'});
 await p.addStyleTag({content:'.w-webflow-badge{display:none!important}'});
 await p.focus('.ft-logo-link'); for(let i=0;i<3;i++) await p.keyboard.press('Tab');
 const st=await p.evaluate(()=>{const c=getComputedStyle(document.activeElement); return document.activeElement.textContent+' | '+c.outlineStyle+' '+c.outlineWidth+' '+c.outlineColor+' | '+c.boxShadow});
 console.log('immediately:',st);
 await p.screenshot({path:'/home/user/shiftolic/apollo/qa/staging/kb-footer-link.png', clip:{x:150,y:420,width:700,height:340}});
 await b.close(); })();
