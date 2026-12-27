"""The icon of Pocket AI: a jeans pocket of liquid glass, sewn with golden thread, with a chat bubble in it.
The glass is calculated: every point has a height & a slope, light bends by Snell's law, & red, green & blue bend a little differently."""
import numpy as np, cv2, math, sys
try: import cairo
except ImportError: import cairocffi as cairo
N=2048; rng=np.random.default_rng(27)
def paint(draw,n=N):
    s=cairo.ImageSurface(cairo.FORMAT_A8,n,n); c=cairo.Context(s); c.scale(n/1024,n/1024); c.set_source_rgba(1,1,1,1); draw(c); s.flush()
    return np.frombuffer(bytes(s.get_data()),np.uint8).reshape(n,s.get_stride())[:,:n].astype(np.float32)/255
blur=lambda a,s: cv2.resize(cv2.GaussianBlur(cv2.resize(a,None,fx=1/f,fy=1/f,interpolation=cv2.INTER_AREA),(0,0),s/f),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC) if (f:=(8 if s>=40 else 4 if s>=16 else 1))>1 else cv2.GaussianBlur(a,(0,0),s)
hexc=lambda h: np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def lin(a): return np.power(np.clip(a,0,1),2.2)
def mix(a,b,k): return a+(b-a)*(k[...,None] if np.ndim(k)==2 else k)
Y,X=np.mgrid[0:N,0:N].astype(np.float32)*(1024/N)
def pocket(c,g=0,k=1.0,cx=512,cy=560):
    """jeans pocket, g = grown outwards; corners rounded"""
    c.save(); c.translate(cx,cy); c.scale(k,k); w=292+g; top=-206-g; side=112; tip=300+g*1.08; r=46+g*.5
    c.move_to(-w+r,top); c.curve_to(-w*.4,top+20,w*.4,top+20,w-r,top); c.curve_to(w-6,top,w,top+6,w,top+r); c.line_to(w-6,side); c.curve_to(w-14,side+92,w*.52,tip-64,34,tip-8); c.curve_to(14,tip+2,-14,tip+2,-34,tip-8); c.curve_to(-w*.52,tip-64,-w+14,side+92,-w+6,side); c.line_to(-w,top+r); c.curve_to(-w,top+6,-w+6,top,-w+r,top); c.close_path(); c.restore()
def bubble(c,k=1.0,cx=512,cy=560,g=0):
    c.save(); c.translate(cx,cy); c.scale(k,k); x0,y0,x1,y1,r=-196-g,-402-g,196+g,-70+g,104+g*.6
    c.new_sub_path(); c.arc(x1-r,y0+r,r,-math.pi/2,0); c.arc(x1-r,y1-r,r,0,math.pi/2); c.line_to(18,y1); c.curve_to(-8,y1+44,-58,y1+72,-108,y1+78); c.curve_to(-84,y1+52,-76,y1+26,-78,y1); c.arc(x0+r,y1-r,r,math.pi/2,math.pi); c.arc(x0+r,y0+r,r,math.pi,1.5*math.pi); c.close_path(); c.restore()
def spark(c,x,y,R,q=.30):
    c.new_path(); P=[(math.cos(a)*(R if i%2==0 else R*q),math.sin(a)*(R if i%2==0 else R*q)) for i,a in ((i,i*math.pi/4-math.pi/2) for i in range(8))]
    c.move_to(x+P[0][0],y+P[0][1])
    for i in range(0,8,2):
        a,b=P[(i+1)%8],P[(i+2)%8]; c.curve_to(x+a[0]*.72,y+a[1]*.72,x+a[0]*.72,y+a[1]*.72,x+b[0],y+b[1])
    c.close_path()
def relief(mask,width,power=2.0):
    """height of a glass lens: steep & round at the edge, flat in the middle"""
    m=(mask>.5).astype(np.uint8); d=cv2.distanceTransform(m,cv2.DIST_L2,5)*(1024/N); t=np.clip(d/width,0,1); h=width*(1-(1-t)**power)**(1/power); return blur(h*(mask>.02),4),d
def slope(h):
    h=np.asarray(h,np.float32)
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*(N/1024); gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*(N/1024); return gx,gy
def env(nx,ny,nz):
    """the room around the icon: a white window above left, a warm lamp right, cool light from below"""
    rx,ry,rz=2*nz*nx,2*nz*ny,2*nz*nz-1; e=np.zeros(nx.shape+(3,),np.float32); up=-ry
    def lamp(dx,dy,dz,sharp,col,p): 
        L=math.sqrt(dx*dx+dy*dy+dz*dz); k=np.clip((rx*dx+ry*dy+rz*dz)/L,0,1)**sharp; e[...]+=k[...,None]*hexc(col)*p
    lamp(-.55,-.80,.42,26,'#ffffff',2.6); lamp(-.2,-.95,.2,7,'#cfe3ff',.75); lamp(.86,.30,.35,16,'#ffb36b',1.25); lamp(.55,.85,.25,12,'#ff6ad5',1.0); lamp(-.85,.42,.3,14,'#59e0ff',1.05); return e
def glass(under,mask,width,thick,tint,k_tint,power=2.0,ior=(1.40,1.50,1.62)):
    """looks through a glass body at the picture below it"""
    h,d=relief(mask,width,power); gx,gy=slope(h); L=np.sqrt(gx*gx+gy*gy+1); nx,ny,nz=-gx/L,-gy/L,1/L; out=np.empty_like(under)
    for i,n in enumerate(ior):
        eta=1/n; ci=nz; k=np.sqrt(np.clip(1-eta*eta*(1-ci*ci),0,1)); q=eta*ci-k; dx,dy,dz=q*nx,q*ny,-eta+q*nz; way=(h+thick)/np.maximum(-dz,.15); out[...,i]=cv2.remap(under[...,i],(X+dx*way)*(N/1024),(Y+dy*way)*(N/1024),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    F=.04+.96*(1-nz)**5; out=mix(out,out*tint,k_tint); out=out*(1-F[...,None]*.75)+env(nx,ny,nz)*(F*1.15+.10)[...,None]; return out,d,(nx,ny,nz)
def background():
    b=np.zeros((N,N,3),np.float32); t=np.clip((X*.42+Y*.95)/1330,0,1); stops=[(0,'#4f7dff'),(.34,'#5b3df0'),(.66,'#8a2be0'),(1,'#1a0f6b')]
    for (a,ca),(c,cc) in zip(stops,stops[1:]): k=np.clip((t-a)/(c-a),0,1); m=(t>=a)&((t<=c) if c==1 else (t<c)); b[m]=mix(lin(hexc(ca)),lin(hexc(cc)),k)[m]
    for x,y,r,col,p in ((170,120,300,'#27e0ff',.85),(900,150,330,'#ff4fa8',.95),(80,860,330,'#1677ff',.9),(930,840,330,'#ff8a2a',.98),(520,980,300,'#ff3d8b',.55),(560,70,210,'#c39bff',.6),(980,520,190,'#ffd34d',.55),(40,470,190,'#38f2c1',.5)):
        k=np.exp(-((X-x)**2+(Y-y)**2)/(2*(r*.62)**2))*p; b=mix(b,lin(hexc(col)),k)
    return b
def build(k=1.0,cy=560):
    cx=512; b=background()
    # drops of glass that float in the back
    for _ in range(26):
        for _t in range(60):
            x,y,r=float(rng.uniform(30,994)),float(rng.uniform(30,994)),int(rng.choice([10,14,20,30,44],p=[.3,.27,.22,.14,.07]))
            if abs(x-512)>330*k+r*.6 or y<120: break
        m=paint(lambda c:(c.arc(x,y,r,0,2*math.pi),c.fill())); s=blur(paint(lambda c:(c.arc(x+r*.12,y+r*.42,r,0,2*math.pi),c.fill())),r*.42); b=b*(1-.38*s[...,None]*(1-m[...,None])); g,_,_=glass(b,m,r*.98,r*1.4,lin(hexc('#ffffff')),0,2.0); b=mix(b,g*1.05,m)
    P=paint(lambda c:(pocket(c,0,k,cx,cy),c.fill())); B=paint(lambda c:(bubble(c,k,cx,cy),c.fill()))
    # shadow of everything on the ground
    sh=blur(paint(lambda c:(c.translate(10,34),pocket(c,6,k,cx,cy),c.fill())),30); b=b*(1-.62*sh[...,None]*lin(hexc('#cfd6ff'))); sh=blur(paint(lambda c:(c.translate(8,22),bubble(c,k,cx,cy,4),c.fill())),22); b=b*(1-.5*sh[...,None])
    # the bubble: bright pearl, slightly round, with a colour that runs over it
    h,_=relief(B,92*k,2.3); gx,gy=slope(h); L=np.sqrt(gx*gx+gy*gy+1); nx,ny,nz=-gx/L,-gy/L,1/L; v=np.clip((Y-(cy-402*k))/(420*k),0,1); u=np.clip((X-(cx-196*k))/(392*k),0,1)
    col=mix(lin(hexc('#ffffff')),lin(hexc('#cfe0ff')),v); col=mix(col,lin(hexc('#ffd9f0')),np.clip(u*1.2-.35,0,1)*v*.9); dif=np.clip(nx*-.42+ny*-.62+nz*.66,0,1); pearl=col*(.42+.72*dif)[...,None]+env(nx,ny,nz)*(.05+.5*(1-nz)**3)[...,None]
    # sparkle in the bubble
    S=lambda c:(spark(c,cx-22*k,cy-297*k,88*k,.30),c.fill()); Z=paint(S); hs,_=relief(Z,26*k,2.0); sx,sy=slope(hs); sl=np.sqrt(sx*sx+sy*sy+1); snx,sny,snz=-sx/sl,-sy/sl,1/sl; a=np.clip((X-(cx-100*k))/(160*k)*.6+(Y-(cy-380*k))/(166*k)*.4,0,1)
    sc=mix(lin(hexc('#2f7bff')),lin(hexc('#8a35f2')),np.clip(a*2,0,1)); sc=mix(sc,lin(hexc('#ff4f9a')),np.clip(a*2-1,0,1)); sd=np.clip(snx*-.42+sny*-.62+snz*.66,0,1); sc=sc*(.55+.75*sd)[...,None]+env(snx,sny,snz)*(.04+.4*(1-snz)**3)[...,None]
    zs=blur(paint(lambda c:(c.translate(3*k,9*k),S(c))),9*k); pearl=pearl*(1-.34*zs[...,None]*lin(hexc('#8d7bff'))); pearl=mix(pearl,sc,Z)
    z2=paint(lambda c:(spark(c,cx+112*k,cy-338*k,40*k,.30),c.fill(),spark(c,cx+118*k,cy-246*k,23*k,.30),c.fill())); pearl=mix(pearl,mix(lin(hexc('#ff9a3d')),lin(hexc('#ff4f9a')),v),z2); b=mix(b,pearl,B)
    # soft shadow of the pocket's lip on the bubble
    lip=blur(paint(lambda c:(c.translate(0,-10*k),pocket(c,0,k,cx,cy),c.fill())),13*k); b=b*(1-.40*(lip*B*(1-P))[...,None]*lin(hexc('#8d8bd6')))
    # the pocket: thick glass, blue like jeans, a little frosted
    under=b.copy(); fr=np.dstack([blur(under[...,i],7*k) for i in range(3)]); under=mix(under,fr,.72)
    deep=np.clip(cv2.distanceTransform((P>.5).astype(np.uint8),cv2.DIST_L2,5)*(1024/N)/(86*k),0,1); deep=deep*deep*(3-2*deep); g,d,(nx,ny,nz)=glass(under,P,82*k,96*k,lin(hexc('#3f78ff'))*1.4,.30+.38*deep); dv=np.clip((Y-(cy-206*k))/(506*k),0,1); g=mix(g,lin(hexc('#1f45dc')),(.10+(.24+.22*dv)*deep))
    weave=(np.sin((X+Y)*(2*math.pi/9.5))*.5+.5)*(np.sin((X-Y)*(2*math.pi/19))*.25+.75); g=g*(1+(.055*(weave-.5)*np.clip(d/60,0,1))[...,None])
    rim=np.exp(-((d-4.5)/3.6)**2); g+=rim[...,None]*(env(nx,ny,nz)*.50+.16); lipl=np.exp(-((d-11)/5)**2)*np.clip(-ny*1.6,0,1); g+=(lipl*.55)[...,None]; g+=np.exp(-((d-20)/16)**2)[...,None]*lin(hexc('#8fb6ff'))*.13
    glow=np.exp(-(((X-(cx-120*k))/(230*k))**2+((Y-(cy-120*k))/(110*k))**2)); g+=(glow*.13)[...,None]; b=mix(b,g,P)
    # sewn edge: every stitch is a small golden cord with its own shadow
    sf=cairo.ImageSurface(cairo.FORMAT_A8,8,8); c=cairo.Context(sf); pocket(c,-44,k,cx,cy); c.set_tolerance(.05); pts=[(p[1][0],p[1][1]) for p in c.copy_path_flat() if len(p[1])>=2]; pts.append(pts[0]); seg=np.array(pts); D=np.r_[0,np.cumsum(np.hypot(*np.diff(seg,axis=0).T))]; total=D[-1]; ns=int(round(total/(43*k))); step=total/ns; at=lambda s:(np.interp(s%total,D,seg[:,0]),np.interp(s%total,D,seg[:,1]))
    def stitches(c,w,dx=0,dy=0,second=False):
        c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_width(w)
        for i in range(ns):
            a=[at(i*step+q*step*.60) for q in np.linspace(0,1,7)]; c.move_to(a[0][0]+dx,a[0][1]+dy); [c.line_to(x+dx,y+dy) for x,y in a[1:]]; c.stroke()
    T=paint(lambda c:stitches(c,12.5*k)); ts=blur(paint(lambda c:stitches(c,15*k,3*k,8*k)),5*k); b=b*(1-(.55*ts*P*(1-T))[...,None]); ht,_=relief(T,6.6*k,2.0); tx,ty=slope(ht); tl=np.sqrt(tx*tx+ty*ty+1); tn=(-tx/tl,-ty/tl,1/tl); td=np.clip(tn[0]*-.42+tn[1]*-.62+tn[2]*.66,0,1); tw=.86+.14*np.sin((X*.8+Y)*(2*math.pi/6.2)); gold=mix(lin(hexc('#ffb43a')),lin(hexc('#fff1b8')),td**2)*(.50+.80*td)[...,None]*tw[...,None]; b=mix(b,gold,T); b+=blur(T,16*k)[...,None]*lin(hexc('#ffb347'))*.16
    # copper rivets at the upper corners
    for x0 in (-226,226):
        x,y,r=cx+x0*k,cy-140*k,27*k; m=paint(lambda c:(c.arc(x,y,r,0,2*math.pi),c.fill())); s=blur(paint(lambda c:(c.arc(x+3*k,y+10*k,r*1.06,0,2*math.pi),c.fill())),7*k); b=b*(1-(.6*s*(1-m))[...,None]); hh,_=relief(m,r*.62,2.0); q=np.hypot(X-x,Y-y); hh=hh-9*k*np.exp(-(q/(r*.42))**4); gx,gy=slope(blur(hh,3)); L=np.sqrt(gx*gx+gy*gy+1); n3=(-gx/L,-gy/L,1/L); dd=np.clip(n3[0]*-.42+n3[1]*-.62+n3[2]*.66,0,1); cu=mix(lin(hexc('#a8431a')),lin(hexc('#ffc48f')),dd**1.6)*(.45+.9*dd)[...,None]+env(*n3)*(.10+.6*(1-n3[2])**2)[...,None]; b=mix(b,cu,m)
    # light that floats: small sparks
    for x,y,r in ((186,236,22),(842,262,30),(806,716,18),(214,742,16),(884,560,12),(150,540,11)):
        x,y=cx+(x-512)*k,cy+(y-560)*k; m=paint(lambda c:(spark(c,x,y,r,.16),c.fill())); b=mix(b,np.ones(3,np.float32),m*.95); b+=blur(m,r*.55)[...,None]*lin(hexc('#ffffff'))*1.1
    hi=np.clip(b-.82,0,None); b+=np.dstack([blur(hi[...,i],20) for i in range(3)])*.55
    b=b/(1+np.clip(b-.86,0,None)*.75); return (np.power(np.clip(b,0,1),1/2.2)*255+.5).astype(np.uint8)
if __name__=='__main__':
    im=build(1.16,cy=574); cv2.imwrite('full.png',cv2.cvtColor(cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2BGR))
