import sys,json,numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('L'))<128
ys=np.where(a.any(1))[0];xs=np.where(a.any(0))[0]
print(json.dumps([int(xs[0]),int(ys[0]),int(xs[-1]),int(ys[-1])] if len(xs) else None))
