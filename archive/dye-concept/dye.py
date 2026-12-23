import bpy,sys,math,time,os,numpy as np
from mathutils import Vector
from scipy import ndimage as nd
import cloth as K
a=sys.argv[1:];RX,SPP=int(a[0]),int(a[1]);FR=[int(f) for f in a[2].split(',')] if ',' in a[2] or '-' not in a[2] else list(range(int(a[2].split('-')[0]),int(a[2].split('-')[1])));OUT=a[3];GEO=int(a[4]) if len(a)>4 else 150
FPS=24;os.makedirs(OUT,exist_ok=True)
D={k:v for k,v in np.load('cloth.npz').items()};ppu=int(D['ppu']);HH,WW=D['X'].shape;X,Y=D['X'],D['Y']
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def new(name,me,mat=None):
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o
# ---------- moves
LIN=dict(natural=(.70,.61,.47),weld=(.66,.38,.045),madder=(.33,.034,.026),indigo=(.020,.043,.135))
MV=[dict(t=.55,p=(.12,1.08),R=(0,),c='weld',T=.62,D=1.05,b=0),dict(t=1.72,p=(-.30,.78),R=(0,1),c='madder',T=.78,D=1.9,b=1),dict(t=2.98,p=(.38,1.32),R=(0,1,2),c='indigo',T=1.10,D=3.2,b=2)]
FL=.42;BX=[-1.42,0,1.42];BY=-2.76;BR=.60
base0=np.zeros((HH,WW,3),np.float32)
for r,c in enumerate(('natural','weld','madder','indigo')): base0[D['reg']==r]=LIN[c]
base0=np.log(np.clip(base0*D['ptone'][...,None]*np.exp(.05*D['mott'])[...,None],.004,.93))
low=K.noise((HH,WW),ppu*.5,201,3);hi=K.noise((HH,WW),ppu*.07,202,2)
for k,m in enumerate(MV):
    d=np.hypot(X-m['p'][0],Y-m['p'][1]);d=d*(1+.10*low)+.030*hi+.026*D['off']*np.clip(d/.3,.3,1)*np.exp(.35*hi)
    mask=np.isin(D['reg'],m['R']);out=(nd.distance_transform_edt(~mask)/ppu).astype(np.float32)
    dp=.8*D['pdelay']*np.clip((d-.35)/.6,0,1)
    m['ta']=(m['t']+m['T']*np.power(np.clip(d,0,None)/m['D'],1.25)+dp+out*6).astype(np.float32)
    m['ok']=np.clip(1-out/(.018+.012*np.clip(D['off'],-1,2)),0,1).astype(np.float32)
    # droplets thrown off the splash land ahead of the front
    rr=np.random.default_rng(40+k);m['sp']=[]
    for i in range(13):
        an=rr.uniform(0,6.283);rad=rr.uniform(.35,1.0)*(.55 if k==0 else .95);fl=rr.uniform(.20,.34);s=rr.uniform(.022,.050)
        q=(m['p'][0]+rad*math.cos(an),m['p'][1]+rad*math.sin(an));m['sp'].append((q,fl,s,rr.uniform(.45,.9)))
        dd=np.hypot(X-q[0],Y-q[1])+.012*hi+.018*D['off'];hit=dd<s*2.6
        m['ta'][hit&mask]=np.minimum(m['ta'][hit&mask],(m['t']+fl+dd[hit&mask]*2.0))
    col=np.array(LIN[m['c']],np.float32);m['log']=np.log(np.clip(col*D['ptone'][...,None]*np.exp((.13 if k<2 else .17)*D['mott'])[...,None],.004,.93)).astype(np.float32)
fibre=np.exp(.05*D['fine'])
seam=1-.30*np.exp(-D['dist']/.035)
def maps(t):
    L=base0.copy();wet=np.zeros((HH,WW),np.float32);tint=np.zeros((HH,WW),np.float32)
    for m in MV:
        if t<m['t']: continue
        s=t-m['ta'];front=np.clip(s/.05+.5,0,1)*m['ok']
        c=(1-np.exp(-np.clip(s,0,None)/(1.25*D['tau'])))*m['ok'];c=np.where(s>0,.16+.84*c,0)*np.clip(s/.035,0,1)*m['ok']
        L+= (m['log']-L)*c[...,None];lead=np.clip((s+.055)/.045,0,1)*m['ok']
        wet=np.maximum(wet*(1-front),lead*np.exp(-np.clip(s-.25,0,None)/1.15));tint=np.maximum(tint,c)
    C=np.exp(L*(1+.10*wet[...,None]));C*=(D['tone']*fibre*seam*(1-.30*wet))[...,None]
    fl=D['fleck']*.16*(1-.55*tint);C+=fl[...,None]*np.array((.55,.60,.72),np.float32)
    return np.clip(C,0,1),wet
def image(name,w,h):
    im=bpy.data.images.new(name,w,h,alpha=False,float_buffer=True);im.colorspace_settings.name='Linear Rec.709';return im
def put(im,rgb):
    b=np.ones((rgb.shape[0],rgb.shape[1],4),np.float32);b[...,:3]=rgb;im.pixels.foreach_set(b.ravel());im.update()
# ---------- node helpers
def mat(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;return m,n,n.nodes['Principled BSDF'] if 'Principled BSDF' in n.nodes else n.nodes.new('ShaderNodeBsdfPrincipled')
def N(nt,t,**k):
    n=nt.nodes.new(t)
    for q,v in k.items(): setattr(n,q,v)
    return n
def planar(nt):
    g=N(nt,'ShaderNodeNewGeometry');mp=N(nt,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/K.W,1/K.H,1);mp.inputs['Location'].default_value=(.5,.5,0);nt.links.new(g.outputs['Position'],mp.inputs['Vector']);return mp.outputs['Vector']
def tex(nt,im,vec,interp='Cubic'):
    n=N(nt,'ShaderNodeTexImage',image=im,interpolation=interp,extension='EXTEND');nt.links.new(vec,n.inputs['Vector']);return n
def math_(nt,op,a,b,c=None):
    n=N(nt,'ShaderNodeMath',operation=op)
    for i,v in enumerate((a,b,c)):
        if v is None: continue
        if hasattr(v,'links') or not isinstance(v,(int,float)): nt.links.new(v,n.inputs[i])
        else: n.inputs[i].default_value=v
    return n.outputs[0]
USE={'col':[],'wet':[]}
def swap(kind,rgb):
    im=image(kind,rgb.shape[1],rgb.shape[0]);put(im,rgb);old=USE[kind][0].image
    for n in USE[kind]: n.image=im
    if old: bpy.data.images.remove(old)
imC,imW,imH=image('col',WW,HH),image('wet',WW//2,HH//2),image('fine',WW,HH)
f=np.clip(.5+.13*D['fine'],0,1);put(imH,np.repeat(f[...,None],3,2))
def cloth_mat(name,pale=0.):
    m,nt,b=mat(name);v=planar(nt);c=tex(nt,imC,v);w=tex(nt,imW,v,'Linear');USE['col'].append(c);USE['wet'].append(w);sp=N(nt,'ShaderNodeSeparateColor');nt.links.new(w.outputs['Color'],sp.inputs[0]);W_=sp.outputs[0]
    if pale:
        mx=N(nt,'ShaderNodeMix',data_type='RGBA');mx.inputs[0].default_value=1-pale;mx.inputs[6].default_value=(.70,.64,.54,1);nt.links.new(c.outputs['Color'],mx.inputs[7]);nt.links.new(mx.outputs[2],b.inputs['Base Color'])
    else:
        nt.links.new(c.outputs['Color'],b.inputs['Base Color']);bp=N(nt,'ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.006;h=tex(nt,imH,v);nt.links.new(h.outputs['Color'],bp.inputs['Height']);nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    nt.links.new(math_(nt,'MULTIPLY_ADD',W_,-.50,.88),b.inputs['Roughness']);nt.links.new(math_(nt,'MULTIPLY_ADD',W_,-.22,.24),b.inputs['Sheen Weight']);b.inputs['Sheen Roughness'].default_value=.45
    nt.links.new(math_(nt,'MULTIPLY',W_,.35),b.inputs['Coat Weight']);b.inputs['Coat Roughness'].default_value=.22;b.inputs['Specular IOR Level'].default_value=.35
    return m
MC=cloth_mat('cloth');MT=cloth_mat('thread',.55);MF=cloth_mat('fuzz',.10)
# ---------- cloth mesh with the yarns as real geometry
gh,gw=int(K.H*GEO),int(K.W*GEO);gy=(np.arange(gh)+.5)/gh*HH-.5;gx=(np.arange(gw)+.5)/gw*WW-.5
Z=(D['puff']+nd.gaussian_filter(D['weave'],.45)*1.25)
zz=nd.map_coordinates(Z,np.meshgrid(gy,gx,indexing='ij'),order=1).astype(np.float32)
co=np.empty((gh*gw,3),np.float32);co[:,0]=np.tile((np.arange(gw)+.5)/gw*K.W+K.X0,gh);co[:,1]=np.repeat((np.arange(gh)+.5)/gh*K.H+K.Y0,gw);co[:,2]=zz.ravel()
i=np.arange(gh*gw).reshape(gh,gw);q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
def mesh(name,co,faces,smooth=True):
    faces=np.asarray(faces,np.int32);me=bpy.data.meshes.new(name);me.vertices.add(len(co));me.vertices.foreach_set('co',np.asarray(co,np.float32).ravel());k=faces.shape[1];me.loops.add(faces.size);me.loops.foreach_set('vertex_index',faces.ravel());me.polygons.add(len(faces));me.polygons.foreach_set('loop_start',np.arange(0,faces.size,k,dtype=np.int32));me.polygons.foreach_set('use_smooth',np.full(len(faces),smooth));me.update(calc_edges=True);return me
new('cloth',mesh('cloth',co,q),MC);del co,q,i
def sampZ(x,y):
    r=nd.map_coordinates(D['puff'],[(np.atleast_1d(np.asarray(y,float))-K.Y0)*ppu-.5,(np.atleast_1d(np.asarray(x,float))-K.X0)*ppu-.5],order=1,mode='nearest');return r if np.ndim(x) else float(r[0])
# ---------- hand stitches, a running stitch inside every piece
V=[];F=[];rs=np.random.default_rng(3);nv=0
for poly,r,fb in K.pieces():
    p=np.array(poly,float);n=len(p);c=p.mean(0);ins=.125;lines=[]
    for k in range(n):
        A,B=p[k],p[(k+1)%n];d=(B-A)/np.linalg.norm(B-A);nn=np.array([-d[1],d[0]]);nn=nn if (c-A)@nn>0 else -nn;lines.append((A+nn*ins,d))
    cor=[]
    for k in range(n):
        (P1,d1),(P2,d2)=lines[k-1],lines[k];s=np.linalg.solve(np.array([d1,-d2]).T,P2-P1);cor.append(P1+d1*s[0])
    for k in range(n):
        A,B=cor[k],cor[(k+1)%n];Ln=np.linalg.norm(B-A);m_=max(2,int(round(Ln/.158)));d=(B-A)/Ln
        for j in range(m_):
            s0=(j+.5)/m_*Ln;ln=.100+rs.normal()*.008;cc=A+d*s0+np.array([-d[1],d[0]])*rs.normal()*.006;an=rs.normal()*.06;dd=np.array([d[0]*math.cos(an)-d[1]*math.sin(an),d[0]*math.sin(an)+d[1]*math.cos(an)])
            if abs(cc[0])>3.1 or abs(cc[1])>5.6: continue
            u=np.linspace(-1,1,9);ctr=cc+np.outer(u*ln/2,dd);z=sampZ(ctr[:,0],ctr[:,1]);z=np.full(9,z.mean())*.5+z*.5+.020*(1-np.abs(u)**4)-.012*np.abs(u)**6+.006
            sd=np.array([-dd[1],dd[0]])
            for q_ in range(9):
                rad=.0135*(1+.10*math.sin(q_*2.4))*(1 if 0<q_<8 else .5)
                for e in range(8):
                    th=e/8*2*math.pi;V.append((ctr[q_,0]+sd[0]*rad*math.cos(th),ctr[q_,1]+sd[1]*rad*math.cos(th),z[q_]+rad*.85*math.sin(th)))
            for q_ in range(8):
                for e in range(8): F.append((nv+q_*8+e,nv+q_*8+(e+1)%8,nv+(q_+1)*8+(e+1)%8,nv+(q_+1)*8+e))
            nv+=72
new('stitches',mesh('st',V,F),MT)
# ---------- loose fibres: the fuzz you only get on real cloth
nf,sg=9000,6;rf=np.random.default_rng(9);hx,hy=rf.uniform(-3.1,3.1,nf),rf.uniform(-5.5,5.5,nf);an=rf.uniform(0,6.283,nf);ln=rf.gamma(2.2,.020,nf);cv=rf.normal(0,1.6,nf);lift=rf.uniform(.004,.030,nf)
u=np.linspace(0,1,sg);A=an[:,None]+cv[:,None]*u;stp=ln[:,None]/sg;px=hx[:,None]+np.cumsum(np.cos(A)*stp,1);py=hy[:,None]+np.cumsum(np.sin(A)*stp,1);pz=nd.map_coordinates(Z,[(py-K.Y0)*ppu,(px-K.X0)*ppu],order=1,mode='nearest')+np.sin(u*2.9)*lift[:,None]+.001
hc=bpy.data.hair_curves.new('fuzz');hc.add_curves([sg]*nf);hc.attributes['position'].data.foreach_set('vector',np.stack([px,py,pz],-1).astype(np.float32).ravel())
ra=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT');ra.data.foreach_set('value',np.full(nf*sg,.0009,np.float32));hc.materials.append(MF);S.collection.objects.link(bpy.data.objects.new('fuzz',hc))
# ---------- bowls and liquid
def liquid(name,c,deep=.55):
    m,nt,b=mat(name);b.inputs['Base Color'].default_value=(*[v*deep for v in c],1);b.inputs['Roughness'].default_value=.03;b.inputs['IOR'].default_value=1.36;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.015;b.inputs['Specular IOR Level'].default_value=.6;return m
LQ=[liquid(m['c'],LIN[m['c']],(.80,.75,.60)[i]) for i,m in enumerate(MV)]
mg,nt,b=mat('glaze');b.inputs['Base Color'].default_value=(.80,.77,.71,1);b.inputs['Roughness'].default_value=.18;b.inputs['Coat Weight'].default_value=.7;b.inputs['Coat Roughness'].default_value=.06
no=N(nt,'ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.2;no.inputs['Detail'].default_value=5;bp=N(nt,'ShaderNodeBump');bp.inputs['Strength'].default_value=.10;bp.inputs['Distance'].default_value=.05;nt.links.new(no.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
prof=[(.30,.02),(.33,.0),(.36,.02),(.37,.06),(.47,.14),(.555,.27),(.590,.40),(.603,.455),(.602,.475),(.590,.485),(.574,.480),(.562,.45),(.530,.33),(.45,.20),(.30,.12),(.0,.10)]
def spin(prof,n=96):
    v=[];f=[];k=len(prof)
    for i in range(n):
        th=i/n*2*math.pi;w=1+.010*math.sin(2*th+.6)+.005*math.sin(5*th)
        for r,z in prof: v.append((r*w*math.cos(th),r*w*math.sin(th),z))
    for i in range(n):
        for j in range(k-1): f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    return v,f
v,f_=spin(prof);nr,na=40,80;LR=.562;RP=[]
for i,x in enumerate(BX):
    z0=float(sampZ(x,BY))+.0;o=new('bowl%d'%i,mesh('bowl',v,f_),mg);o.location=(x,BY,z0);o.rotation_euler=(0,0,i*1.9)
    rr_=np.linspace(0,1,nr)*LR;th=np.arange(na)/na*2*np.pi;R_,T_=np.meshgrid(rr_,th,indexing='ij');vv=np.stack([R_*np.cos(T_),R_*np.sin(T_),0*R_],-1).reshape(-1,3);ff=[(p*na+q_,(p+1)*na+q_,(p+1)*na+(q_+1)%na,p*na+(q_+1)%na) for p in range(nr-1) for q_ in range(na)]
    me=mesh('liq',vv,ff);lo=new('liq%d'%i,me,LQ[i]);lo.location=(x,BY,z0+.405);RP.append((me,R_,T_,vv.copy()))
def ripple(i,t):
    me,R_,T_,vv=RP[i];tl=t-(MV[i]['t']-FL);z=np.zeros_like(R_)
    if tl>-.16:
        s=np.clip(tl+.16,0,None);pre=.10*np.exp(-(R_/.13)**2)*np.exp(-((tl+.02)/.07)**2);g=np.clip(tl,0,None)
        z=pre-.055*np.exp(-(R_/.15)**2)*np.exp(-((tl-.09)/.06)**2)
        if tl>0: z=z+.030*np.exp(-g*2.1)*np.cos(22*R_-24*g)*np.exp(-((R_-g*1.5).clip(0)/.10)**2)*np.clip(g/.05,0,1)
    z=z+.0022*np.sin(9*R_*np.cos(T_)+t*2.1+i)+.0018*np.sin(11*R_*np.sin(T_)-t*1.7)
    w=vv.copy();w[:,2]=z.ravel()+.012*np.exp(-(LR-R_.ravel())/.018);me.vertices.foreach_set('co',w.astype(np.float32).ravel());me.update()
# ---------- flying blob, droplets, soaking puddle
import bmesh
def ico(sub):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);me=bpy.data.meshes.new('i');bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));return me
BL=[];DR=[];PU=[]
for k,m in enumerate(MV):
    me=ico(4);o=new('blob%d'%k,me,LQ[k]);c0=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',c0);BL.append((o,me,c0.reshape(-1,3)))
    DR.append([new('d%d_%d'%(k,i),ico(2),LQ[k]) for i in range(13+5)])
    pr,pa=36,96;rr_=np.linspace(0,1,pr);th=np.arange(pa)/pa*2*np.pi;R_,T_=np.meshgrid(rr_,th,indexing='ij');ff=[(p*pa+q_,(p+1)*pa+q_,(p+1)*pa+(q_+1)%pa,p*pa+(q_+1)%pa) for p in range(pr-1) for q_ in range(pa)]
    me=mesh('pud',np.zeros((pr*pa,3)),ff);PU.append((new('pud%d'%k,me,LQ[k]),me,R_,T_))
SZ=[.150,.172,.200]
def path(k,s):
    m=MV[k];p0=np.array([BX[k],BY,.50]);p1=np.array([*m['p'],float(sampZ(*m['p']))+.05]);h=1.75+.15*k;return p0+(p1-p0)*s+np.array([0,0,4*h*s*(1-s)])
def hide(o,h): o.hide_render=h
def fluid(t):
    for k,m in enumerate(MV):
        o,me,c0=BL[k];s=(t-(m['t']-FL))/FL;hide(o,not(-.02<s<1.03))
        if not o.hide_render:
            s=max(0,min(1.0,s));p=path(k,s);vel=path(k,min(1,s+.02))-path(k,max(0,s-.02));vd=Vector(vel).normalized();st=1+.55*(1-s)**2+.10*math.sin(s*9);r=SZ[k]
            c=c0.copy();tail=np.clip(-c[:,2],0,1);c[:,:2]*=(1-.42*tail**1.5*(1-s*.75))[:,None]/math.sqrt(st);c[:,2]*=st;c[:,2]-=.75*tail**3*(1-s)
            wob=1+.045*np.sin(3*np.arctan2(c0[:,1],c0[:,0])+t*40)*np.sin(c0[:,2]*3+t*31);me.vertices.foreach_set('co',(c*wob[:,None]*r).astype(np.float32).ravel());me.update();o.location=p;o.rotation_euler=vd.to_track_quat('Z','Y').to_euler()
        for i,d in enumerate(DR[k]):
            if i<13:
                q_,fl,sz,hh=m['sp'][i];u_=(t-m['t'])/fl;hide(d,not(0<u_<1))
                if 0<u_<1:
                    d.location=(m['p'][0]+(q_[0]-m['p'][0])*u_,m['p'][1]+(q_[1]-m['p'][1])*u_,.12+4*hh*.62*u_*(1-u_));d.scale=(sz*.85,)*3
            else:
                j=i-13;s2=(t-.028*(j+1.2)-(m['t']-FL))/FL;hide(d,not(0.02<s2<.97));
                if 0<s2<1: p=path(k,s2);jit=np.random.default_rng(k*9+j).normal(0,.045,3);d.location=p+jit*(1+s2);d.scale=((.058-.008*j),)*3
        o,me,R_,T_=PU[k];s=t-m['t'];hide(o,not(0<=s<.62))
        if 0<=s<.62:
            r=SZ[k];Rm=r*(1.0+2.0*(1-math.exp(-s/.055)))*(1+.10*s);w=1+.07*np.sin(3*T_+k)+.05*np.sin(5*T_+2*k)+.03*np.sin(9*T_);cr=math.exp(-s/.07);hgt=.17*math.exp(-s/.19)+.012
            prof_=hgt*np.sqrt(np.clip(1-R_**2,0,1))*(1-.75*cr)+ .20*cr*np.exp(-((R_-.90)/.07)**2)*(1+.5*np.sin(11*T_+k)*(1-cr*.4))
            px_=m['p'][0]+R_*Rm*w*np.cos(T_);py_=m['p'][1]+R_*Rm*w*np.sin(T_);gz=sampZ(px_,py_);flat=gz*.72+gz.mean()*.28
            zz_=flat+prof_-.004-.22*max(0,s-.12)-.06*(R_>.985);me.vertices.foreach_set('co',np.stack([px_,py_,zz_],-1).astype(np.float32).ravel());me.update()
# ---------- light and camera
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(.62,.74,1,1);bg.inputs[1].default_value=.36
def area(name,loc,to,sx,sy,e,c):
    l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=new(name,l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
for k in (-1,1): area('win%d'%k,(-8.2,4.8+k*1.55,5.0),(0,0,0),2.7,4.2,820,(1,.90,.76))
for px in (-1,1):
    for py in (-1,1): area('pane%d%d'%(px,py),(-1.1+px*.62,-1.0+py*.85,14.6),(-1.1+px*.62,-1.0+py*.85,0),1.05,1.45,34,(1,.96,.90))
area('fill',(7,-5,7),(0,0,0),6,6,130,(.72,.84,1))
cam=bpy.data.cameras.new('c');co_=new('cam',cam);S.camera=co_;cam.sensor_fit='HORIZONTAL';cam.sensor_width=24;cam.dof.use_dof=True;cam.dof.aperture_fstop=2.2
def camera(t):
    e=t/5;e=e*e*(3-2*e);tgt=Vector((0,.30+.10*e,0));loc=Vector((.10-.2*e,-3.3+.25*e,12.9-.5*e));co_.location=loc;co_.rotation_euler=(tgt-loc).to_track_quat('-Z','Y').to_euler();cam.lens=69;cam.dof.focus_distance=(Vector((0,1.0,0))-loc).length
S.render.engine='CYCLES';c=S.cycles;c.samples=SPP;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.max_bounces=5;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=2;c.sample_clamp_indirect=4;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.caustics_reflective=False;c.caustics_refractive=False
S.render.threads_mode='FIXED';S.render.threads=2;c.denoising_quality='BALANCED';c.denoising_prefilter='FAST';S.render.use_persistent_data=True;S.render.resolution_x=RX;S.render.resolution_y=RX*16//9;S.view_settings.view_transform='Khronos PBR Neutral';S.view_settings.exposure=.0;S.render.image_settings.file_format='PNG'
for fr in FR:
    t0=time.time();t=fr/FPS;C,w=maps(t);swap('col',C);ww=w[::2,::2];swap('wet',np.repeat(ww[...,None],3,2));t1=time.time()
    for i in range(3): ripple(i,t)
    fluid(t);camera(t);S.render.filepath=f'{OUT}/{fr:04d}.png';bpy.ops.render.render(write_still=True);print('FRAME',fr,'maps %.1f render %.1f'%(t1-t0,time.time()-t1),flush=True)
