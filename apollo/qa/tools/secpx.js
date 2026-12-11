// node secpx.js origSel stgSel widths prefix
const { chromium } = require('playwright'); const { execSync } = require('child_process');
const [,, os, ss, ws, pre, xcss] = process.argv;
(async()=>{
  const b = await chromium.launch();
  for (const W of ws.split(',').map(Number)) {
    const f={};
    for (const [k,url,sel] of [['o','https://www.apollocorp.com/',os],['s','https://apollo-corp-v2.webflow.io/',ss]]) {
      const p = await b.newPage({ viewport: { width: W, height: 900 } }); await require('./fontroute.js')(p);
      await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
      await p.addStyleTag({content:'.js-fade{opacity:1!important;transform:none!important}.w-webflow-badge{display:none!important}'+(xcss||'')});
      const el=p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500); await p.mouse.move(1,1);
      f[k]=`/home/user/shiftolic/apollo/qa/${k==='o'?'original':'staging'}/${pre}-${W}.png`; await el.screenshot({ path: f[k] }); await p.close();
    }
    console.log(W, execSync(`python3 -W ignore -c "
from PIL import Image, ImageChops
a=Image.open('${f.o}').convert('RGB'); b=Image.open('${f.s}').convert('RGB'); best=None
for dy in (-1,0,1):
  h=min(a.size[1],b.size[1])-2; w=min(a.size[0],b.size[0])
  aa=a.crop((0,1,w,1+h)); bb=b.crop((0,1+dy,w,1+dy+h)); m=ImageChops.difference(aa,bb).convert('L').point(lambda v:255 if v>40 else 0)
  n=sum(1 for v in m.getdata() if v); best=min(best or (n,dy,m.getbbox()),(n,dy,m.getbbox()))
print('sizes',a.size,b.size,'best diff px>40',best)
"`).toString().trim());
  }
  await b.close();
})();
