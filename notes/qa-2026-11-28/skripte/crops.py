import json, sys
from PIL import Image, ImageDraw
d=json.load(open('qa-full.json'))['out']
def shot(p): return Image.open('shots/'+((p.replace('/','_') or '_home')[:60])+'.png')
def crop(p, prefix, idx=0):
    ss=[s for s in d[p]['p390']['sections'] if s['sel'].startswith(prefix)]
    s=ss[idx]; im=shot(p); return im.crop((0,s['top'],390,min(im.height,s['top']+s['h']))), s
def sheet(items, out, scale=0.5):
    ims=[]
    for p,prefix,*idx in items:
        c,s=crop(p,prefix,idx[0] if idx else 0); c=c.resize((int(390*scale),int(c.height*scale))); ims.append((c,f"{p[:22]} {s['sel'].split('.')[1][:22]} {s['h']}px"))
    W=sum(c.width+20 for c,_ in ims)+20; H=max(c.height for c,_ in ims)+40
    S=Image.new('RGB',(W,H),(235,235,230)); dr=ImageDraw.Draw(S); x=20
    for c,t in ims: S.paste(c,(x,30)); dr.text((x,8),t,fill=(0,0,0)); x+=c.width+20
    S.save(out); print(out,S.size)
sheet([('/services','section.svc-section-dark.nr-on'),('/our-work','section.ow-numbers'),('/services/design-development','section.section_trusted'),('/careers','section.section_careers-values')],'v1.png',0.4)
sheet([('/our-work/trak-pro','section.cs-body'),('/our-work/ballerine','section.cs-body'),('/about','section.section_team'),('/pricing','header.pr-hero'),('/pricing','section.pr-section.is-light')],'v2.png',0.35)
sheet([('/','div.padding-global.is-wide'),('/','section.section_home-crew'),('/','section.section_home-ways'),('/about','section.about-story'),('/about','section.about-photos'),('/about','header.about-hero'),('/lets-talk','section.lt-hero')],'v3.png',0.4)
sheet([('/blog','section.ins-list'),('/blog/aeo-vs-seo-in-2026-whats-the-difference-and-why-it-matters','section.bp-main'),('/resources','section.res-notes'),('/careers','section.section_careers-benefits')],'v4.png',0.35)
