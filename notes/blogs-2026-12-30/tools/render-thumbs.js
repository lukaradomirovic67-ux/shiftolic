const { chromium } = require('playwright');
const path = require('path');
(async()=>{
  const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
  const scenes = (process.argv[2]||'a,b').split(',');
  const dpr = +(process.argv[3]||1);
  for (const s of scenes) {
    const p = await b.newPage({viewport:{width:1920,height:1080}, deviceScaleFactor:dpr});
    const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    await p.goto('file://' + path.join(__dirname, 'thumbs.html') + '?scene=' + s);
    await p.waitForFunction(()=>window.done,{timeout:120000}).catch(e=>errs.push('timeout'));
    await p.waitForTimeout(300);
    await p.screenshot({path: path.join(process.cwd(), `thumb-${s}.png`)});
    console.log(s, errs.filter(e=>!/agent-proxy/.test(e)).join(' | ')||'ok');
    await p.close();
  }
  await b.close();
})();
