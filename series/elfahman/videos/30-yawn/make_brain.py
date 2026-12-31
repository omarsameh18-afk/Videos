"""brain.png (generated, 1152x2048) -> in_hot.jpg, in_cool.jpg (same picture, cooled), brain3d.png (cut out). 0 credits. python3 make_brain.py <brain.png> <mouth.png>"""
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]); H,w=im.shape[:2]; k=w/432
P=np.array([(214,138),(180,140),(140,149),(100,168),(72,193),(50,223),(33,260),(23,300),(20,340),(28,372),(50,389),(78,393),(100,386),(120,378),(150,391),(178,391),(200,384),(214,362),(230,384),(258,396),(284,391),(305,380),(328,378),(350,389),(372,391),(395,376),(408,345),(405,308),(397,265),(380,225),(350,190),(320,166),(280,148),(240,139)])*k
A=np.zeros((H,w),np.uint8); cv2.fillPoly(A,[P.astype(np.int32)],255,cv2.LINE_AA); A=cv2.GaussianBlur(A,(0,0),3).astype(float)/255
f=im.astype(float); b,g,r=f[...,0],f[...,1],f[...,2]
cool=np.stack([np.clip(r*.98+b*.25,0,255),np.clip(g*.75+r*.42,0,255),np.clip(b*.42+g*.25,0,255)],-1)
br=np.stack([np.clip(np.maximum(b,r*.64)*1.02+8,0,255),g*1.0,r*.95],-1); out=cool*(1-A[...,None])+br*A[...,None]
z=lambda x:cv2.resize(x,(1080,1920),interpolation=cv2.INTER_AREA)
cv2.imwrite('code/in_hot.jpg',z(im),[1,92]); cv2.imwrite('code/in_cool.jpg',z(out.astype(np.uint8)),[1,92]); cv2.imwrite('code/in_mouth.jpg',z(cv2.imread(sys.argv[2])),[1,92])
ys,xs=np.where(A>.5); y0,y1,x0,x1=ys.min()-8,ys.max()+8,xs.min()-8,xs.max()+8
c=np.dstack([br.astype(np.uint8),(A*255).astype(np.uint8)])[y0:y1,x0:x1]; cv2.imwrite('code/brain3d.png',cv2.resize(c,(760,int(760*c.shape[0]/c.shape[1])),interpolation=cv2.INTER_AREA)); print(c.shape)
