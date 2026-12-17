# colorfit.py <cfg.json> <mask.png> <rects.json> -> writes colors/gradients into cfg
import sys,json,math,numpy as np,cv2
W='/home/user/shiftolic/apollo/build/webp/'
cfg=json.load(open(sys.argv[1])); n=cfg['name']
o=cv2.cvtColor(cv2.imread(W+n+'.webp'),cv2.COLOR_BGR2RGB).astype(float)
bg=cv2.cvtColor(cv2.imread(f'/tmp/claude-0/s/709840334991/scratchpad/ban/b/{n}-bg.png'),cv2.COLOR_BGR2RGB).astype(float)
mk=cv2.imread(sys.argv[2],cv2.IMREAD_GRAYSCALE).astype(float)
rects=json.load(open(sys.argv[3]))
Lo=o.mean(2); Lb=bg.mean(2)
for bk,(rx,ry,rw,rh) in zip(cfg['blocks'],rects):
    reg=np.zeros(Lo.shape,bool)
    for x0,y0,x1,y1 in bk['targets']: reg[y0-3:y1+4,x0-3:x1+4]=True
    core=reg&(mk<40)&(Lb-Lo>40)
    yy,xx=np.nonzero(core); px=o[core]
    if bk['role']=='head':
        A=np.c_[np.ones(len(xx)),xx,yy]
        coef=[np.linalg.lstsq(A,px[:,k],rcond=None)[0] for k in range(3)]
        bx=sum(c[1] for c in coef); by=sum(c[2] for c in coef)
        th=math.degrees(math.atan2(bx,-by)); t=math.radians(th)
        d=(math.sin(t),-math.cos(t)); ln=abs(rw*math.sin(t))+abs(rh*math.cos(t)); cx,cy=rx+rw/2,ry+rh/2
        def col(v):
            X=cx+(v-0.5)*ln*d[0]; Y=cy+(v-0.5)*ln*d[1]
            return [int(max(0,min(255,round(c[0]+c[1]*X+c[2]*Y)))) for c in coef]
        c0,c1=col(0),col(1)
        bk['gradient']='linear-gradient(%.1fdeg,rgb(%d,%d,%d),rgb(%d,%d,%d))'%(th,*c0,*c1); bk['grad']=[round(th,1),c0,c1]; bk.pop('color',None)
    else:
        m=np.median(px,0); bk['color']='rgb(%d,%d,%d)'%tuple(int(round(v)) for v in m); bk.pop('gradient',None)
    print(n,bk['role'],bk.get('gradient',bk.get('color')),'core px',int(core.sum()))
json.dump(cfg,open(sys.argv[1],'w'),indent=1)
