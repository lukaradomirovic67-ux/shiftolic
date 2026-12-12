import json,sys,re
from PIL import Image
import numpy as np
def lin(c):
    c=np.asarray(c,float)/255.0
    return np.where(c<=0.03928,c/12.92,((c+0.055)/1.055)**2.4)
def L(a): return 0.2126*lin(a[...,0])+0.7152*lin(a[...,1])+0.0722*lin(a[...,2])
def dilate(m,r):
    o=m.copy()
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            o|=np.roll(np.roll(m,dy,0),dx,1)
    return o
data=json.load(open(sys.argv[1])); agg={}
for d in data:
    A=np.asarray(Image.open(d['fa']).convert('RGB')).astype(int); B=np.asarray(Image.open(d['fb']).convert('RGB')).astype(int)
    for r in d['rects']:
        x0,y0=max(0,int(r['x'])),max(0,int(r['y'])); x1,y1=min(A.shape[1],int(r['x']+r['w'])+1),min(A.shape[0],int(r['y']+r['h'])+1)
        if x1<=x0+1 or y1<=y0+1: continue
        a=A[y0:y1,x0:x1]; bb=B[y0:y1,x0:x1]
        glyph=np.abs(a-bb).sum(-1)>30
        if glyph.sum()<5: continue
        ring=dilate(glyph,3)
        bg=L(bb[ring].astype(float))
        rgb=[float(v) for v in re.findall(r'[\d.]+',r['color'])[:3]]
        lt=float(L(np.array([rgb]))[0])
        fs=float(r['fs'][:-2]); bold=int(r['fw'])>=700
        need=3.0 if (fs>=24 or (bold and fs>=18.66)) else 4.5
        cr=(np.maximum(bg,lt)+0.05)/(np.minimum(bg,lt)+0.05)
        worst=np.percentile(cr,1); med=np.median(cr)
        k=(d['label'],d['idx'],r['txt']); cur=agg.get(k)
        if not cur or worst<cur['worst']: agg[k]={'worst':worst,'med':med,'need':need,'color':r['color'],'fs':r['fs']}
fails=0
for k,v in agg.items():
    ok=v['worst']>=v['need']; fails+= not ok
    if not ok or '-v' in sys.argv: print(f"{'OK ' if ok else 'FAIL'} {k[0]}#{k[1]} '{k[2]}' {v['color']} {v['fs']} worst {v['worst']:.2f} median {v['med']:.2f} need {v['need']}")
print('checked',len(agg),'fail',fails)
