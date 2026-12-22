// After the staging publish Webflow recomputed image `sizes`. Check that no image now loads a file smaller than it is shown.
const { chromium } = require('playwright');
const S='https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io', L='https://www.nues.agency';
const paths=['/','/about','/our-work','/lets-talk','/services/growth','/services','/pricing','/careers','/resources'];
(async()=>{ const b=await chromium.launch(); const out=[];
for (const [vw,vh,dpr,mob] of [[1440,900,2,false],[390,844,3,true]]) for (const host of [L,S]) {
  const c=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:dpr,isMobile:mob}); await c.route(/google/,r=>r.abort());
  let low=0,total=0,bytes=0; const ex=[];
  for (const p of paths) { const pg=await c.newPage(); await pg.goto(host+p,{waitUntil:'networkidle'});
    await pg.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}});
    await pg.waitForTimeout(800);
    const r=await pg.evaluate((dpr)=>[...document.images].filter(i=>i.srcset&&i.complete&&i.naturalWidth&&i.getBoundingClientRect().width>40).map(i=>({src:i.currentSrc.split('/').pop().slice(0,50),shown:Math.round(i.getBoundingClientRect().width*dpr),file:+((/-p-(\d+)/.exec(i.currentSrc)||[])[1]||0)})),dpr);
    for (const x of r){ total++; if (x.file && x.file < x.shown*0.8) { low++; if (ex.length<4) ex.push(p+' '+x.src+' file '+x.file+' < shown '+x.shown); } }
    await pg.close(); }
  out.push(`${host===L?'LIVE   ':'STAGING'} ${vw}x${vh}@${dpr}: images ${total}, resized file narrower than 80% of shown px: ${low}` + (ex.length?'\n   '+ex.join('\n   '):''));
  await c.close(); }
console.log(out.join('\n')); await b.close();})();
