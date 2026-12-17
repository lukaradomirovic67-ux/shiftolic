# python3 -I cmpb.py <name> [widths] : before/ vs after/ hero screenshots, % pixels with max channel diff > 20
import sys, numpy as np
from PIL import Image
D='/tmp/claude-0/s/709840334991/scratchpad/ban/'
n=sys.argv[1]; ws=(sys.argv[2] if len(sys.argv)>2 else '1920,1440,1280,991,768,600,375').split(',')
for w in ws:
    a=np.asarray(Image.open(f'{D}before/{n}-{w}.png').convert('RGB')).astype(int)
    b=np.asarray(Image.open(f'{D}after/{n}-{w}.png').convert('RGB')).astype(int)
    if a.shape!=b.shape: print(n,w,'SIZE',a.shape,b.shape); continue
    d=np.abs(a-b).max(2)
    print(f'{n:22s} {w:>5s}  >20: {100*(d>20).mean():6.3f}%  >60: {100*(d>60).mean():6.3f}%  mean {d.mean():.2f}')
