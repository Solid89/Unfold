import bpy,sys,math,time,os,numpy as np
from mathutils import Vector
a=sys.argv[1:];RX,SPP=int(a[0]),int(a[1]);FR=list(range(*[int(v) for v in a[2].split('-')])) if '-' in a[2] else [int(f) for f in a[2].split(',')];OUT=a[3];TH=int(a[4]) if len(a)>4 else 4
FPS=30;os.makedirs(OUT,exist_ok=True);R=np.random.default_rng(12);T=np.load('paper.npz')
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def link(name,d):
    o=bpy.data.objects.new(name,d);S.collection.objects.link(o);return o
# ---------- materials
def img(name,rgb):
    h,w=rgb.shape[:2];im=bpy.data.images.new(name,w,h,alpha=False,float_buffer=True);im.colorspace_settings.name='Linear Rec.709';b=np.ones((h,w,4),np.float32);b[...,:3]=rgb if rgb.ndim==3 else rgb[...,None];im.pixels.foreach_set(b.ravel());im.update();return im
IMG={}
def stock(name,tx,c,bump=.5,dist=.010,rough=.78,trans=.14,scale=1.0,back=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;L=nt.links;n=lambda t,**k:(lambda q:[setattr(q,x,y) for x,y in k.items()] and q or q)(nt.nodes.new(t))
    b=nt.nodes['Principled BSDF'] if 'Principled BSDF' in nt.nodes else n('ShaderNodeBsdfPrincipled');out=next((q for q in nt.nodes if q.type=='OUTPUT_MATERIAL'),None) or n('ShaderNodeOutputMaterial')
    uv=n('ShaderNodeUVMap',uv_map='uv');mp=n('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,scale,1);L.new(uv.outputs[0],mp.inputs[0])
    ci=n('ShaderNodeTexImage',image=img(name+'c',np.clip(np.array(c,np.float32)*(1+1.25*T[tx+'_t'][...,None]),.002,.92)));hi=n('ShaderNodeTexImage',image=img(name+'h',T[tx+'_h']))
    for q in(ci,hi): L.new(mp.outputs[0],q.inputs[0])
    cc,hh=ci.outputs[0],hi.outputs[0]
    if back:
        geo=n('ShaderNodeNewGeometry');b1,b2=[n('ShaderNodeTexImage',image=IMG[q]) for q in('bkc','bkh')]
        for q in(b1,b2): L.new(mp.outputs[0],q.inputs[0])
        def mixc(x,y):
            m2=n('ShaderNodeMix',data_type='RGBA');L.new(geo.outputs['Backfacing'],m2.inputs[0]);L.new(x,m2.inputs[6]);L.new(y,m2.inputs[7]);return m2.outputs[2]
        cc,hh=mixc(cc,b1.outputs[0]),mixc(hh,b2.outputs[0])
    IMG[name+'c'],IMG[name+'h']=ci.image,hi.image
    bp=n('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=dist*6;L.new(hh,bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal']);L.new(cc,b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=.28
    if trans:
        tr=n('ShaderNodeBsdfTranslucent');L.new(cc,tr.inputs[0]);mx=n('ShaderNodeMixShader');mx.inputs[0].default_value=trans;L.new(b.outputs[0],mx.inputs[1]);L.new(tr.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],out.inputs[0])
    else: L.new(b.outputs[0],out.inputs[0])
    return m
COL=[('cotton',(.80,.70,.54)),('laid',(.66,.125,.075)),('linen',(.74,.40,.055)),('washi',(.022,.150,.165))]
MB=stock('bk','back',(.84,.79,.70),.35,.005);MF=[stock('p%d'%i,t,c,(.32,.38,.42,.42)[i],(.006,.0045,.0045,.006)[i],trans=(.14,.12,.12,.08)[i],back=True) for i,(t,c) in enumerate(COL)]
MC=stock('cloth','cloth',(.47,.43,.37),.75,.008,.92,0,.5)
def mesh(name,co,faces,uv,mats,thick=.011):
    faces=np.asarray(faces,np.int32);k=faces.shape[1];me=bpy.data.meshes.new(name);me.vertices.add(len(co));me.vertices.foreach_set('co',np.asarray(co,np.float32).ravel());me.loops.add(faces.size);me.loops.foreach_set('vertex_index',faces.ravel());me.polygons.add(len(faces));me.polygons.foreach_set('loop_start',np.arange(0,faces.size,k,dtype=np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(faces),bool))
    u=me.uv_layers.new(name='uv');u.data.foreach_set('uv',np.asarray(uv,np.float32)[faces.ravel()].ravel());me.update(calc_edges=True);o=link(name,me)
    for m in mats: me.materials.append(m)
    return o
def setco(o,co): o.data.vertices.foreach_set('co',co.astype(np.float32).ravel());o.data.update()
# ---------- the board: squares cut on alternating diagonals, so every flap mirrors its neighbour exactly
TR=[]
for y in range(-3,3):
    for x in range(-3,3):
        q=[(x,y),(x+1,y),(x+1,y+1),(x,y+1)]
        TR+= [[q[0],q[1],q[3]],[q[1],q[2],q[3]]] if (x+y)%2==0 else [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
TR=[np.array(t,float) for t in TR];CT=np.array([t.mean(0) for t in TR])
key=lambda t:{frozenset((tuple(t[i]),tuple(t[(i+1)%3]))) for i in range(3)};KS=[key(t) for t in TR]
AD=[[(j,sorted(KS[i]&KS[j],key=str)[0]) for j in range(72) if j!=i and KS[i]&KS[j]] for i in range(72)]
def region(c):
    x,y=c;ax,ay=abs(x),abs(y)
    if ax+ay<1: return 0
    if max(ax,ay)<1: return 1
    if max(ax,ay)<2:
        lo,hi=min(ax,ay),max(ax,ay);return 1 if lo<1 and hi-lo<1 else 2
    return 3
REG=np.array([region(c) for c in CT])
SUB=9;BA=np.array([(i/SUB,j/SUB,1-(i+j)/SUB) for i in range(SUB+1) for j in range(SUB+1-i)]);ix={(i,j):n for n,(i,j) in enumerate((i,j) for i in range(SUB+1) for j in range(SUB+1-i))}
TF=[(ix[i,j],ix[i+1,j],ix[i,j+1]) for i in range(SUB) for j in range(SUB-i)]+[(ix[i+1,j],ix[i+1,j+1],ix[i,j+1]) for i in range(SUB) for j in range(SUB-1-i)]
def tile(i,col,layer,flat=False):
    t=TR[i];c=CT[i];q=c+(t-c)*.9985;p=BA@q;lift=R.uniform(-.001,.021,3)*(.6 if flat else 1);z=(BA**2.2)@lift+layer*.022
    an=R.integers(4)*math.pi/2+R.normal(0,.03) if not flat else 0;off=R.uniform(0,1,2) if not flat else np.zeros(2);uv=(p@np.array([[math.cos(an),-math.sin(an)],[math.sin(an),math.cos(an)]]))/4+off
    f=np.array(TF);v1,v2=p[f[0,1]]-p[f[0,0]],p[f[0,2]]-p[f[0,0]]
    if v1[0]*v2[1]-v1[1]*v2[0]<0: f=f[:,::-1]
    pt=np.column_stack([p,z]);return mesh('t%d_%d'%(i,layer),pt,f,uv,[MF[col],MB]),pt
base=[tile(i,int(REG[i]),0,REG[i]==3) for i in range(72)]
card=mesh('card',[(-2.98,-2.98,-.016),(2.98,-2.98,-.016),(2.98,2.98,-.016),(-2.98,2.98,-.016)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],[MF[3],MB],.004)
# ---------- moves
SX=[-2.10,-.70,.70,2.10];SY=-4.22
near=lambda p,rs:min((i for i in range(72) if REG[i] in rs),key=lambda i:np.hypot(*(CT[i]-p)))
MV=[dict(c=1,go=.12,land=.52,dur=.27,rs=(0,),at=(.3,.3)),dict(c=2,go=.98,land=1.36,dur=.25,rs=(0,1),at=(-.3,.35)),dict(c=3,go=2.05,land=2.42,dur=.225,rs=(0,1,2),at=(.35,-.3))]
for k,m in enumerate(MV):
    s0=near(np.array(m['at']),m['rs']);info={s0:dict(par=None,ts=m['land'],vis=m['go'],sib=0)};q=[s0]
    for i in q:
        ch=[(j,e) for j,e in AD[i] if REG[j] in m['rs'] and j not in info];R.shuffle(ch) if len(ch)>1 else None
        for n,(j,e) in enumerate([c for c in ch]):
            j=int(j)
            if j in info: continue
            pt=info[i];ts=(pt['ts']+(m['dur']*.50 if pt['par'] is not None else .015)+R.uniform(0,.035)+.03*n)
            info[j]=dict(par=i,edge=[np.array(v,float) for v in e],ts=ts,vis=pt['ts'] if pt['par'] is not None else m['go'],sib=n);q.append(j)
    m['s0'],m['info']=s0,info;m['obj']={i:tile(i,m['c'],k+1,m['c']==3) for i in info};m['end']=max(v['ts'] for v in info.values())+m['dur']
    print('move',k,'tiles',len(info),'done at %.2f'%m['end'])
def hinge(P,A,B,inside,th,curl,Ln,clear):
    e=(B-A)/np.linalg.norm(B-A);n=np.array([-e[1],e[0]]);n=n if (inside-A)@n>0 else -n;d=P[:,:2]-A;al=d@e;s=d@n;z=P[:,2];kp=curl/Ln
    if abs(kp)<1e-4: X,Y=s*math.cos(th),s*math.sin(th);ph=np.full(len(s),th)
    else: ph=th+kp*s;X=(np.sin(ph)-math.sin(th))/kp;Y=(math.cos(th)-np.cos(ph))/kp
    X=X-z*np.sin(ph);Y=Y+z*np.cos(ph)+clear*(1-math.cos(th))/2;return np.column_stack([A+np.outer(al,e)+np.outer(X,n),Y])
def deform(m,i,P,t,depth=0):
    f=m['info'][i]
    if f['par'] is None:
        u=(t-m['go'])/(m['land']-m['go'])
        if u>=1: 
            w=t-m['land'];return P+np.array([0,0,.05*math.exp(-w/.05)*abs(math.sin(w*30))])
        u=max(0,u);e=u*u*(3-2*u);st=np.array([SX[m['c']],SY]);c=CT[i];ps=st+(c-st)*e;hgt=.20*(1-e)+2.1*4*u*(1-u)*.62
        Q=P.copy();Q[:,:2]-=c;an=2*math.pi*(1-(1-(1-u)**1.6));v=(c-st)/np.linalg.norm(c-st);ax=np.array([-v[1],v[0],0.]);ax/=np.linalg.norm(ax)
        ca,sa=math.cos(an),math.sin(an);Q=Q*ca+np.cross(ax,Q)*sa+np.outer(Q@ax,ax)*(1-ca);sp=(1-e)*1.9;cs,sn=math.cos(sp),math.sin(sp);Q=np.column_stack([Q[:,0]*cs-Q[:,1]*sn,Q[:,0]*sn+Q[:,1]*cs,Q[:,2]]);return Q+np.array([ps[0],ps[1],hgt])
    u=(t-f['ts'])/m['dur'];A,B=f['edge'];Ln=1.0 if np.linalg.norm(B-A)<1.2 else .7071;cl=.024+.014*f['sib']
    if u<=0: th,cu=math.pi*.992,0.
    elif u<1: E=.35*u+.65*u*u*(1.6-.6*u);th=math.pi*.992*(1-E);cu=1.0*math.sin(math.pi*u)**1.2*(1-.35*u)
    else: w=(u-1)*m['dur'];th=.15*math.exp(-w/.055)*abs(math.sin(w*26));cu=-.10*math.exp(-w/.09)*math.sin(w*30)
    Q=hinge(P,A,B,CT[i],th,cu,Ln,cl);g=m['info'][f['par']]
    if depth<3 and t<g['ts']+m['dur']+.30: Q=deform(m,f['par'],Q,t,depth+1)
    return Q
# ---------- the finished sheet folds itself into a flower
n=300;g=np.linspace(-3,3,n+1);GX,GY=np.meshgrid(g,g);sx,sy=GX.ravel(),GY.ravel();sz=np.full(sx.shape,.046)
def crease(d,w=.016): return np.exp(-(d/w)**2)
per=lambda v,p:np.abs((v+p/2)%p-p/2)
sz-=.0045*np.maximum.reduce([crease(per(sx,1)),crease(per(sy,1)),crease(per(sx+sy-1,2)/1.414),crease(per(sx-sy-1,2)/1.414)])
k=np.arange((n+1)**2).reshape(n+1,n+1);SF=np.stack([k[:-1,:-1],k[:-1,1:],k[1:,1:],k[1:,:-1]],-1).reshape(-1,4);SP=np.column_stack([sx,sy,sz]);sheet=mesh('sheet',SP,SF,np.column_stack([sx,sy])/4,[MF[3],MB],.012)
def curve(th,w,curl,Ln):
    s=np.linspace(0,Ln*1.02,500);h=np.clip(s/w,0,1);ph=th*(h*h*(3-2*h))+curl*s/Ln;d=s[1]-s[0];return s,np.concatenate([[0],np.cumsum((np.cos(ph[1:])+np.cos(ph[:-1]))/2*d)]),np.concatenate([[0],np.cumsum((np.sin(ph[1:])+np.sin(ph[:-1]))/2*d)]),ph
def fold(P,base,nv,off,th,w,curl,Ln,rig=None):
    s=P[:,:2]@nv-off;on=s>0 if rig is None else (s>0)|rig
    if not on.any(): return P
    S_,X_,Y_,F_=curve(th,w,curl,Ln);so=s[on];X=np.interp(so,S_,X_);Y=np.interp(so,S_,Y_);ph=np.interp(so,S_,F_);z=P[on,2]-base;Q=P.copy()
    if rig is not None:
        g_=rig[on]&(so<w);c0=float(np.interp(w,S_,X_)),float(np.interp(w,S_,Y_));X[g_]=c0[0]+(so[g_]-w)*math.cos(th);Y[g_]=c0[1]+(so[g_]-w)*math.sin(th);ph[g_]=th
    dx=X-z*np.sin(ph)-so;Q[on,:2]+=np.outer(dx,nv);Q[on,2]=base+Y+z*np.cos(ph);return Q
ease=lambda u:(lambda v:v*v*v*(v*(6*v-15)+10))(min(1,max(0,u)))
T0=max(m['end'] for m in MV)+.17;CS=[(1,1),(-1,-1),(-1,1),(1,-1)]
def folded(t):
    P=SP.copy();Lf=3/math.sqrt(2);q2=.80
    for j,(cx,cy) in enumerate(CS):
        nv=np.array([cx,cy])/math.sqrt(2);mk=(sx*cx+sy*cy)>3-1e-9;Q=P[mk];rig=(Q[:,:2]@nv-Lf)>q2;u1=(t-T0-.06*j)/.44;u2=(t-T0-.56-.045*j)/.36
        if u2>0: Q=fold(Q,.046,nv,Lf+q2,-ease(u2)*math.pi*1.004,.085,.60*math.sin(math.pi*min(1,u2)),Lf-q2)
        if u1>0: Q=fold(Q,.046,nv,Lf,ease(u1)*math.pi*1.004,.115,-.80*math.sin(math.pi*min(1,u1)),Lf+.02,rig if u2>0 else None)
        P[mk]=Q
    return P
print('sheet folds from %.2f, still by %.2f'%(T0,T0+.56+.135+.36))
# ---------- stacks of paper to choose from, and the cloth underneath
for c,x in enumerate(SX):
    for j in range(12):
        m_=12;u=np.linspace(-.5,.5,m_+1);A,B=np.meshgrid(u,u);z=.0150*j+(.13 if j==11 else .020)*np.clip((A+B)*(1 if c%2 else 1),0,1)**3*1.0;an=R.normal(0,.045)+(.06 if c==1 else -.03);h=1.12;X=A*h*math.cos(an)-B*h*math.sin(an)+x+R.normal(0,.010);Y=A*h*math.sin(an)+B*h*math.cos(an)+SY+R.normal(0,.010);k=np.arange((m_+1)**2).reshape(m_+1,m_+1);f=np.stack([k[:-1,:-1],k[:-1,1:],k[1:,1:],k[1:,:-1]],-1).reshape(-1,4)
        mesh('st',np.column_stack([X.ravel(),Y.ravel(),z.ravel()+.0]),f,np.column_stack([A.ravel(),B.ravel()])*h/4+R.uniform(0,1,2),[MF[c],MB])
m_=140;u=np.linspace(-9,9,m_+1);A,B=np.meshgrid(u,u);z=-.035+.020*np.sin(A*.9+.6*np.sin(B*.7))*np.sin(B*.55+1);z=np.where((abs(A)<4)&(B>-5.4)&(B<4),-.035,z);k=np.arange((m_+1)**2).reshape(m_+1,m_+1);mesh('ground',np.column_stack([A.ravel(),B.ravel(),z.ravel()]),np.stack([k[:-1,:-1],k[:-1,1:],k[1:,1:],k[1:,:-1]],-1).reshape(-1,4),np.column_stack([A.ravel(),B.ravel()])/4,[MC],0)
# ---------- light and camera
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(.66,.77,1,1);bg.inputs[1].default_value=.55
def area(name,loc,to,x,y,e,c):
    l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size=x;l.size_y=y;l.energy=e;l.color=c;o=link(name,l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area('win',(-10.5,7.0,8.0),(0,-.3,0),2.6,3.8,3700,(1,.90,.77));area('fill',(7,-5,7),(0,0,0),6,6,140,(.74,.85,1))
cam=bpy.data.cameras.new('c');co=link('cam',cam);S.camera=co;cam.sensor_fit='HORIZONTAL';cam.sensor_width=24;cam.dof.use_dof=True;cam.dof.aperture_fstop=2.0
def camera(t):
    e=t/5;e=e*e*(3-2*e);tg=Vector((0,-.80+.12*e,0));loc=Vector((-.15+.3*e,-5.7+.4*e,14.0-.6*e));co.location=loc;co.rotation_euler=(tg-loc).to_track_quat('-Z','Y').to_euler();cam.lens=50.5;cam.dof.focus_distance=(Vector((0,0,.1))-loc).length
S.render.engine='CYCLES';c=S.cycles;c.samples=SPP;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.denoising_quality='BALANCED';c.denoising_prefilter='FAST';c.max_bounces=5;c.diffuse_bounces=3;c.glossy_bounces=2;c.transmission_bounces=3;c.sample_clamp_indirect=4;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.caustics_reflective=c.caustics_refractive=False
S.render.threads_mode='FIXED';S.render.threads=TH;S.render.use_persistent_data=True;S.render.resolution_x=RX;S.render.resolution_y=RX*4//3;S.view_settings.view_transform='Khronos PBR Neutral';S.render.image_settings.file_format='PNG'
top={}
def pose(t):
    fin=t>=T0
    for o,_ in base: o.hide_render=fin
    card.hide_render=fin;sheet.hide_render=not fin
    if fin: setco(sheet,folded(t))
    lv=ease((t-T0+.16)/.15)
    if 0<lv and not fin:
        for i,(o,P) in enumerate(base):
            if REG[i]==3: Q=P.copy();Q[:,2]+=(.046-Q[:,2])*lv;setco(o,Q)
    for k,m in enumerate(MV):
        for i,(o,P) in m['obj'].items():
            f=m['info'][i];o.hide_render=fin or t<f['vis']
            if o.hide_render: continue
            if t<f['ts']+m['dur']+.8 or not top.get((k,i)): Q=deform(m,i,P,t);Q[:,2]+=(.046-Q[:,2])*(lv if k==2 else 0);setco(o,Q);top[k,i]=t>f['ts']+m['dur']+.8
            if t>f['ts']+m['dur']+.05:   # what is underneath can go
                base[i][0].hide_render=True
                for kk in range(k):
                    if i in MV[kk]['obj']: MV[kk]['obj'][i][0].hide_render=True
for fr in FR:
    t0=time.time();t=fr/FPS;pose(t)
    for k in range(len(MV)-1,-1,-1):
        for i in MV[k]['obj']:
            if t>MV[k]['info'][i]['ts']+MV[k]['dur']+.05:
                for kk in range(k):
                    if i in MV[kk]['obj']: MV[kk]['obj'][i][0].hide_render=True
    camera(t);S.render.filepath=f'{OUT}/{fr:04d}.png';bpy.ops.render.render(write_still=True);print('FRAME',fr,'%.1f'%(time.time()-t0),flush=True)
