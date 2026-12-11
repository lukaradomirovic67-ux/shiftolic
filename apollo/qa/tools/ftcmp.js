const { chromium } = require('playwright');
const ORIG='https://www.apollocorp.com/', STG='https://apollo-corp-v2.webflow.io/';
async function grab(p, which){
  return p.evaluate((which)=>{
    const O = which==='o';
    const f=document.querySelector(O?'footer#main':'footer.site-footer'); if(!f) return {err:'no footer'};
    const ft=f.getBoundingClientRect().top+scrollY;
    const R=(el)=>{ if(!el) return null; const r=el.getBoundingClientRect(); return [r.x, r.y+scrollY-ft, r.width, r.height].map(v=>+v.toFixed(1)); };
    const S=(el)=>{ if(!el) return null; const c=getComputedStyle(el); let ff=c.fontFamily.split(',')[0].replace(/"/g,''), fw=c.fontWeight; if(ff==='CenturyGothicBold'){ff='Century Gothic';fw='700';} if(ff==='CenturyGothic')ff='Century Gothic'; return `${ff}|${c.fontSize}|${c.lineHeight}|${fw}|${c.color}`; };
    const out={};
    out.footer=R(f); out.footerTop=+ft.toFixed(1); out.docH=document.documentElement.scrollHeight;
    out.logo=R(f.querySelector(O?'.logo-footer':'.ft-logo'));
    const cols=[...f.querySelectorAll(O?'.col-md-9 .col-md-3':'.ft-col')];
    cols.forEach((c,i)=>{ out['col'+i]=R(c);
      const items=O?[...c.querySelectorAll('li')]:[c.querySelector('h2'),...c.querySelectorAll('li')];
      items.forEach((it,j)=>{ out[`c${i}i${j}`]=R(it); out[`c${i}i${j}s`]=S(it); const a=it.querySelector('a'); if(a){out[`c${i}a${j}`]=R(a); out[`c${i}a${j}s`]=S(a);} });
    });
    out.hr=R(f.querySelector('.fw-sep')); out.hrbg=getComputedStyle(f.querySelector('.fw-sep')).backgroundColor;
    out.legal=R(f.querySelector(O?'.legal':'.ft-legal')); out.legals=S(f.querySelector(O?'.legal':'.ft-legal'));
    out.sub=R(f.querySelector(O?'.ft-sub-links':'.ft-sub-links'));
    [...f.querySelectorAll('.ft-sub-links li')].forEach((li,k)=>{ out['s'+k]=R(li); const a=li.querySelector('a'); out['sa'+k]=R(a); out['sa'+k+'s']=S(a); const af=getComputedStyle(li,'::after'); out['s'+k+'after']=(af.display==='none'||af.content==='""'||af.content==='none')?'none':af.content+' ml'+af.marginLeft; });
    out.icon=R(f.querySelector(O?'.fa':'.ft-icon'));
    if(!O){ const a=f.querySelector('.ft-a11y'); out.a11y=R(a); [...a.querySelectorAll('h2,li')].forEach((x,j)=>out['ax'+j]=R(x)); }
    return out;
  }, which);
}
(async()=>{
  const b=await chromium.launch();
  const widths=(process.argv[2]||'1440,1280,1000,768,767,600,481,479,375').split(',').map(Number);
  for(const W of widths){
    const res={};
    for(const [k,u] of [['o',ORIG],['s',STG]]){
      const p=await b.newPage({viewport:{width:W,height:900}}); await require('./fontroute.js')(p);
      await p.goto(u+(k==='s'?'?v='+Date.now():''),{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
      await p.waitForTimeout(700);
      res[k]=await grab(p,k); await p.close();
    }
    const o=res.o,s=res.s; const diffs=[];
    for(const key of Object.keys(o)){ const a=o[key], c=s[key];
      if(Array.isArray(a)&&Array.isArray(c)){ const d=a.map((v,i)=>+(c[i]-v).toFixed(1)); if(d.some(v=>Math.abs(v)>0.05)) diffs.push(`${key}: o${JSON.stringify(a)} s${JSON.stringify(c)} d${JSON.stringify(d)}`);} 
      else if(JSON.stringify(a)!==JSON.stringify(c)) diffs.push(`${key}: o=${JSON.stringify(a)} s=${JSON.stringify(c)}`);
    }
    for(const key of Object.keys(s)) if(!(key in o) && !/^a(11y|x)/.test(key)) diffs.push(`extra ${key}: ${JSON.stringify(s[key])}`);
    console.log(`=== ${W}  footer o${JSON.stringify(o.footer)} s${JSON.stringify(s.footer)} a11y ${JSON.stringify(s.a11y)}`);
    console.log(diffs.length?diffs.join('\n'):'  ALL MATCH');
  }
  await b.close();
})();
