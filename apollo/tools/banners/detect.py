# detect text line ink boxes per banner region; writes det-<name>.png crops with boxes
import sys, json, numpy as np
from PIL import Image, ImageDraw
W='/home/user/shiftolic/apollo/build/webp/'
REG={ 'hpb-01':(960,120,1700,250),'hpb-02':(870,80,1800,250),'hpb-03':(810,80,1840,250),'about-01':(860,112,1860,300),
 'services-01':(925,70,1640,230),'distribution-01':(825,70,1760,250),'mission-01':(860,50,1660,280),'animal':(360,100,960,300),
 'green':(800,70,1620,260),'au-banner-01':(860,50,1860,350),'privacy-01':(880,80,1530,195),'careers-01':(800,70,1530,200)}
out={}
for n,(x0,y0,x1,y1) in REG.items():
    im=Image.open(W+n+'.webp').convert('RGB'); a=np.asarray(im).astype(int)
    R,G,B=a[...,0],a[...,1],a[...,2]; L=(0.299*R+0.587*G+0.114*B)
    neutral=(abs(B-R)<16)&(abs(G-R)<16)
    blue=(B-R>25)&(L<170)
    m=((L<150)|(neutral&(L<190))|blue)
    sub=m[y0:y1,x0:x1]
    rows=sub.sum(1)>1
    lines=[];inl=False
    for i,v in enumerate(rows):
        if v and not inl: s=i; inl=True
        if not v and inl: lines.append((s,i-1)); inl=False
    if inl: lines.append((s,len(rows)-1))
    boxes=[]
    for s,e in lines:
        if e-s<4: continue
        cols=np.where(sub[s:e+1].sum(0)>0)[0]
        boxes.append([int(x0+cols[0]),int(y0+s),int(x0+cols[-1]),int(y0+e)])
    out[n]=boxes
    c=im.crop((x0-10,y0-10,x1+10,y1+10)).copy(); d=ImageDraw.Draw(c)
    for b in boxes: d.rectangle([b[0]-x0+10,b[1]-y0+10,b[2]-x0+10,b[3]-y0+10],outline=(255,0,0))
    c.save(f'det-{n}.png')
    print(n, boxes)
json.dump(out,open('det.json','w'),indent=0)
