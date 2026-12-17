# text-free background for a banner config: inpaint only text pixels inside the (padded) target boxes
import cv2, numpy as np, sys, json
W='/home/user/shiftolic/apollo/build/webp/'
cfg=json.load(open(sys.argv[1])); name=cfg['name']; pad=int(sys.argv[2]) if len(sys.argv)>2 else 5
img=cv2.imread(W+name+'.webp'); B,G,R=[img[...,c].astype(int) for c in range(3)]
L=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY).astype(int)
neutral=(np.abs(B-R)<14)&(np.abs(G-R)<14)
blue=(B-R>25)&(L<215)&(B>G)
cand=(L<175)|((L<236)&neutral)|blue
m=np.zeros(L.shape,np.uint8)
for bl in cfg['blocks']:
    for x0,y0,x1,y1 in bl['targets']:
        m[y0-pad:y1+pad+1,x0-pad:x1+pad+1]=cand[y0-pad:y1+pad+1,x0-pad:x1+pad+1]*255
m=cv2.dilate(m,np.ones((3,3),np.uint8),2)
res=cv2.inpaint(img,m,5,cv2.INPAINT_TELEA)
cv2.imwrite(f'b/{name}-bg.png',res); cv2.imwrite(f'b/{name}-mask.png',m)
print(name,'mask px',int((m>0).sum()))
