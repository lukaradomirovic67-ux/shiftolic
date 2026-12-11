const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch();
  for(const W of (process.argv[2]||'600').split(',').map(Number)){
    const r={};
    for(const [k,u] of [['o','https://www.apollocorp.com/'],['s','https://apollo-corp-v2.webflow.io/?v='+Date.now()]]){
      const p=await b.newPage({viewport:{width:W,height:900}}); await require('./fontroute.js')(p);
      await p.goto(u,{waitUntil:'networkidle',timeout:60000}).catch(()=>{}); await p.waitForTimeout(700);
      r[k]=await p.evaluate(()=>{ const out=[]; const els=[...document.querySelectorAll('body > header, body > div, body > section, body > main > section, main > div, body > footer, header, section, footer')];
        const seen=new Set(); els.forEach(e=>{ if(seen.has(e))return; seen.add(e); const rc=e.getBoundingClientRect(); if(rc.height<1)return; out.push(`${e.tagName.toLowerCase()}${e.id?'#'+e.id:''}.${(e.className||'').toString().split(' ').slice(0,2).join('.')} y${(rc.top+scrollY).toFixed(1)} h${rc.height.toFixed(1)}`)}); return out; });
      await p.close();
    }
    console.log('=== '+W); console.log('ORIG\n '+r.o.join('\n ')); console.log('STG\n '+r.s.join('\n '));
  }
  await b.close();
})();
