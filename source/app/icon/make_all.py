"""all sizes of the icon, & the pictures that iPhones show for the moment while the app starts"""
import cv2,numpy as np,json,os
from make_icon import build
full=cv2.cvtColor(build(1.16,cy=574),cv2.COLOR_RGB2BGR); mask=cv2.cvtColor(build(.92,cy=556),cv2.COLOR_RGB2BGR); S=lambda im,n: cv2.resize(im,(n,n),interpolation=cv2.INTER_AREA); W=lambda f,im: cv2.imwrite(f,im,[cv2.IMWRITE_PNG_COMPRESSION,9])
W('full.png',S(full,1024)); [W(f'icon-{n}.png',S(full,n)) for n in(180,192,512)]; W('icon-mask-512.png',S(mask,512))
def rounded(n):
    q=n*4; r=int(q*.225); m=np.zeros((q,q),np.uint8); cv2.rectangle(m,(r,0),(q-r,q),255,-1); cv2.rectangle(m,(0,r),(q,q-r),255,-1); [cv2.circle(m,c,r,255,-1) for c in((r,r),(q-r,r),(r,q-r),(q-r,q-r))]; return S(full,n).astype(np.float32),cv2.resize(m,(n,n),interpolation=cv2.INTER_AREA).astype(np.float32)[...,None]/255
out=[]; ic,m=rounded(336)
for w,h in((393,852),(402,874),(430,932),(440,956),(420,912),(390,844),(375,812)):
    for dark in(0,1):
        a=np.full((h*3,w*3,3),0 if dark else 255,np.float32); x,y=(w*3-336)//2,int(h*3*.44)-168
        if not dark: sh=np.zeros((h*3,w*3),np.float32); sh[y+14:y+350,x:x+336]=m[...,0]; sh=cv2.GaussianBlur(sh,(0,0),20); a-=sh[...,None]*46
        a[y:y+336,x:x+336]=ic*m+a[y:y+336,x:x+336]*(1-m); f=f"start-{w}x{h}{'-dark' if dark else ''}.png"; W(f,(a+.5).astype(np.uint8)); out.append({'f':f,'m':f"(device-width:{w}px) and (device-height:{h}px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait) and (prefers-color-scheme:{'dark' if dark else 'light'})"})
json.dump(out,open('splash.json','w'),indent=1)
