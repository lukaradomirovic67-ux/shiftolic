# score.py <name> <mask.png> '<boxes json>' -> mean |alpha_orig - alpha_render| inside padded boxes (lower = better)
import sys,json,numpy as np,cv2
W='/home/user/shiftolic/apollo/build/webp/'
name,mp,boxes=sys.argv[1],sys.argv[2],json.loads(sys.argv[3])
o=cv2.imread(W+name+'.webp',cv2.IMREAD_GRAYSCALE).astype(float)
bg=cv2.imread(f'/tmp/claude-0/s/709840334991/scratchpad/ban/b/{name}-bg.png',cv2.IMREAD_GRAYSCALE).astype(float)
r=cv2.imread(mp,cv2.IMREAD_GRAYSCALE).astype(float)
reg=np.zeros(o.shape,bool)
for x0,y0,x1,y1 in boxes: reg[y0-6:y1+7,x0-6:x1+7]=True
lt=cv2.erode(o,np.ones((9,21),np.uint8))
den=bg-lt
ao=np.where(den>30,np.clip((bg-o)/np.maximum(den,1),0,1),0)
ar=1-r/255
print(float(np.abs(ao-ar)[reg].mean()))
