# python3 -I sheet.py <name> <out.png> [widths] : before/after stacked per width, text area crop zoomed
import sys
from PIL import Image, ImageDraw
D='/tmp/claude-0/s/709840334991/scratchpad/ban/'
n=sys.argv[1]; out=sys.argv[2]; ws=(sys.argv[3] if len(sys.argv)>3 else '1440,768,375').split(',')
x0=float(sys.argv[4]) if len(sys.argv)>4 else 0.40; x1=float(sys.argv[5]) if len(sys.argv)>5 else 0.95
rows=[]
for w in ws:
    a=Image.open(f'{D}before/{n}-{w}.png').convert('RGB'); b=Image.open(f'{D}after/{n}-{w}.png').convert('RGB')
    W,H=a.size; box=(int(W*x0),0,int(W*x1),H)
    a=a.crop(box); b=b.crop(box); z=max(1,min(4,1100//a.size[0]))
    a=a.resize((a.size[0]*z,a.size[1]*z),Image.NEAREST); b=b.resize((b.size[0]*z,b.size[1]*z),Image.NEAREST)
    rows.append((w,a,b))
Wm=max(r[1].size[0] for r in rows); Ht=sum(r[1].size[1]*2+40 for r in rows)
S=Image.new('RGB',(Wm,Ht),'white'); d=ImageDraw.Draw(S); y=0
for w,a,b in rows:
    d.text((4,y+2),f'{w}px  BEFORE (image text)',fill='red'); S.paste(a,(0,y+14)); y+=14+a.size[1]
    d.text((4,y+2),f'{w}px  AFTER (real text)',fill='green'); S.paste(b,(0,y+14)); y+=26+b.size[1]
S.save(out)
