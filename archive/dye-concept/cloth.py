"""Bake a quilted cloth: yarn-level height maps, piece/region ids, and per-yarn wicking offsets."""
import numpy as np
from scipy import ndimage as nd
W,H=6.4,11.4; X0,Y0=-W/2,-H/2
rng=np.random.default_rng(5)
def noise(shape,cell,seed,octaves=1):
    out=np.zeros(shape,np.float32);amp=1
    for o in range(octaves):
        r=np.random.default_rng(seed+o*17);c=cell/2**o
        g=r.standard_normal((int(shape[0]/c)+4,int(shape[1]/c)+4)).astype(np.float32)
        yy=np.arange(shape[0])/c+1;xx=np.arange(shape[1])/c+1
        z=nd.zoom(g,1,order=1)
        a=nd.map_coordinates(z,np.meshgrid(yy,xx,indexing='ij'),order=3 if shape[0]*shape[1]<3e7 else 1,mode='reflect').astype(np.float32)
        out+=amp*a;amp*=.5
    return out/out.std()
CY=1.0
def pieces():
    P=[]
    for y in range(-6,6):
        for x in range(-4,4):
            yp=y-CY;cx,cy=x+.5,yp+.5
            q=[(x,y),(x+1,y),(x+1,y+1),(x,y+1)]
            m=max(abs(cx),abs(cy))
            def split(rin,rout,fin,fout):
                # diagonal perpendicular to the direction of the centre
                if cx*cy>0: t1,t2=[q[0],q[1],q[3]],[q[1],q[2],q[3]]
                else: t1,t2=[q[0],q[1],q[2]],[q[0],q[2],q[3]]
                c=lambda t:abs(sum(p[0] for p in t)/3)+abs(sum(p[1] for p in t)/3-CY)
                a,b=(t1,t2) if c(t1)<c(t2) else (t2,t1)
                P.append((a,rin,fin));P.append((b,rout,fout))
            if m<1: split(0,1,'canvas','linen')
            elif m<2:
                if abs(cx)>1 and abs(cy)>1: split(2,3,'cotton','denim')
                else: P.append((q,2,'cotton' if (x+y)%2 else 'linen'))
            else:
                k=(int(cx-.5)+int(cy-.5))
                if (x+y)%2==0: split(3,3,'denim','cotton')
                else: P.append((q,3,'canvas' if k%3==0 else 'denim'))
    return P
def bake(ppu):
    h,w=int(round(H*ppu)),int(round(W*ppu));sh=(h,w)
    y=(np.arange(h)+.5)/ppu+Y0;x=(np.arange(w)+.5)/ppu+X0
    X,Y=np.meshgrid(x.astype(np.float32),y.astype(np.float32))
    P=pieces();pid=np.full(sh,-1,np.int16)
    for i,(poly,r,f) in enumerate(P):
        xs=[p[0] for p in poly];ys=[p[1] for p in poly]
        a=max(0,int((min(ys)-Y0)*ppu)-1);b=min(h,int((max(ys)-Y0)*ppu)+2);c=max(0,int((min(xs)-X0)*ppu)-1);d=min(w,int((max(xs)-X0)*ppu)+2)
        if a>=b or c>=d: continue
        sx,sy=X[a:b,c:d],Y[a:b,c:d];ins=np.ones(sx.shape,bool);n=len(poly)
        for k in range(n):
            (ax,ay),(bx,by)=poly[k],poly[(k+1)%n];ins&=((bx-ax)*(sy-ay)-(by-ay)*(sx-ax))>=-1e-6
        pid[a:b,c:d][ins]=i
    if (pid<0).any():
        ii=nd.distance_transform_edt(pid<0,return_distances=False,return_indices=True);pid=pid[tuple(ii)]
    edge=np.zeros(sh,bool);edge[:-1]|=pid[:-1]!=pid[1:];edge[:,:-1]|=pid[:,:-1]!=pid[:,1:]
    dist,ind=nd.distance_transform_edt(~edge,return_indices=True);dist=(dist/ppu).astype(np.float32)
    # wrinkles that run away from the seam: sample noise at the nearest seam point
    pn=noise(sh,ppu*.13,91,2);puck=pn[ind[0],ind[1]];puck=nd.gaussian_filter(puck,ppu*.012)
    puff=.135*(1-np.exp(-dist/.17))+.026*puck*np.exp(-dist/.17)*np.clip(dist/.05,0,1)-.030*np.exp(-((dist-.125)/.032)**2)
    puff+=.022*noise(sh,ppu*1.1,33)+.007*noise(sh,ppu*.3,44)
    wob1,wob2=noise(sh,ppu*.35,3)*.006,noise(sh,ppu*.35,4)*.006
    slubw=noise(sh,ppu*.12,8);fib=noise(sh,2.0,71)
    Hh=np.zeros(sh,np.float32);Fi=np.zeros(sh,np.float32);Off=np.zeros(sh,np.float32);Tone=np.ones(sh,np.float32);Fleck=np.zeros(sh,np.float32)
    reg=np.zeros(sh,np.int8);tau=np.zeros(sh,np.float32)
    spec=dict(canvas=(17,.021,0),linen=(23,.014,1),cotton=(31,.0095,0),denim=(25,.013,2))
    for i,(poly,r,f) in enumerate(P):
        m=pid==i
        if not m.any(): continue
        ys,xs=np.where(m);a,b,c,d=ys.min(),ys.max()+1,xs.min(),xs.max()+1;mm=m[a:b,c:d]
        n,amp,kind=spec[f];rr=np.random.default_rng(1000+i)
        u,v=X[a:b,c:d]+wob1[a:b,c:d],Y[a:b,c:d]+wob2[a:b,c:d]
        if rr.random()<.5: u,v=v,u
        if len(poly)==3 and r in(1,2): u,v=(u+v)*.7071,(v-u)*.7071
        U=(u+20)*n;V=(v+20)*n;I=np.floor(U).astype(int);J=np.floor(V).astype(int);fu=U-I-.5;fv=V-J-.5
        N=40*n+50;yw=rr.standard_normal(N)*.09;yf=rr.standard_normal(N)*.09
        sl=slubw[a:b,c:d]*(.13 if kind==1 else .045)
        wu=np.clip(.98+yw[I]+sl,.72,1.25);wv=np.clip(.98+yf[J]+sl,.72,1.25)
        pw=np.sqrt(np.clip(1-(2*fu/wu)**2,0,1));pf=np.sqrt(np.clip(1-(2*fv/wv)**2,0,1))
        if kind==2:
            k=np.sin(2*np.pi*(U-V*.98)/3.0);hw=.62*pw+.38*k;hf=.45*pf-.42*k-.12
        else:
            k=np.sin(np.pi*V+np.pi*I);k2=-np.sin(np.pi*U+np.pi*J);hw=.6*pw+.4*k;hf=.6*pf+.4*k2
        top=hw>hf;hh=np.where(top,hw,hf)
        ply=np.where(top,np.sin(2*np.pi*(V*1.35+fu*1.1)),np.sin(2*np.pi*(U*1.35+fv*1.1)))
        ow,of=rr.standard_normal(N),rr.standard_normal(N)
        seg=lambda q,L:np.floor(q/L).astype(int)
        off=np.where(top,ow[I],of[J])
        Hh[a:b,c:d][mm]=(hh*amp*(.75 if kind==1 else .7))[mm]
        Fi[a:b,c:d][mm]=(.35*ply+.5*fib[a:b,c:d])[mm]
        Off[a:b,c:d][mm]=off[mm]
        t=1+np.where(top,yw[I],yf[J])*.75
        Tone[a:b,c:d][mm]=(t*(.52+.48*np.clip((hh+.35)/1.3,0,1)))[mm]
        if kind==2: Fleck[a:b,c:d][mm]=np.clip((~top)*pf,0,1)[mm]
        reg[a:b,c:d][mm]=r;tau[a:b,c:d][mm]=dict(canvas=.20,linen=.15,cotton=.12,denim=.17)[f]
    rrp=np.random.default_rng(77);ptone=rrp.uniform(.80,1.22,len(P));
    ptone=np.array([{'canvas':1.12,'linen':1.25,'cotton':.95,'denim':.80}[P[i][2]]*rrp.uniform(.92,1.08) for i in range(len(P))])
    pdelay=rrp.uniform(0,.10,len(P))
    mott=noise(sh,ppu*.42,55,3)
    return dict(ppu=ppu,X=X,Y=Y,pid=pid,reg=reg,dist=dist,puff=puff.astype(np.float32),weave=Hh,fine=Fi,off=Off,tone=Tone,fleck=Fleck,tau=tau,ptone=ptone[pid].astype(np.float32),pdelay=pdelay[pid].astype(np.float32),mott=mott)
if __name__=='__main__':
    import time;t=time.time();d=bake(320);print(d['X'].shape,time.time()-t);np.savez('cloth.npz',**d);print(time.time()-t,[(k,float(v.min()),float(v.max())) for k,v in d.items() if hasattr(v,'min') and v.ndim])
