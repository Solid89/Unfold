"""Four tileable paper stocks plus the uncoloured back. 2048 px = 4 board squares."""
import numpy as np
from scipy import ndimage as nd
N=2048;U=N/4
def pn(cell,seed,ax=1.,ay=1.):   # periodic noise by filtering in frequency space
    r=np.random.default_rng(seed).standard_normal((N,N));fy=np.fft.fftfreq(N)[:,None]*cell*ay;fx=np.fft.fftfreq(N)[None]*cell*ax
    o=np.fft.ifft2(np.fft.fft2(r)*np.exp(-9*(fx**2+fy**2))).real;return (o/o.std()).astype(np.float32)
def fibres(n,ln,wd,seed,curl=1.2):
    r=np.random.default_rng(seed);im=np.zeros((N,N),np.float32);st=int(ln)
    x,y,a=r.uniform(0,N,n),r.uniform(0,N,n),r.uniform(0,6.283,n);k=r.normal(0,curl/ln,n);L=r.gamma(3,ln/3,n);w=r.uniform(.4,1,n)
    for i in range(int(L.max())):
        on=i<L;xi,yi=x[on],y[on];np.maximum.at(im,((yi).astype(int)%N,(xi).astype(int)%N),w[on]);x+=np.cos(a);y+=np.sin(a);a+=k+r.normal(0,.02,n)
        if i>4*ln: break
    return nd.gaussian_filter(im,wd,mode='wrap')*wd*2.2
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);base=dict(fine=pn(5,1),mid=pn(16,2),cloud=pn(260,3),micro=pn(2.6,4))
fs=fibres(9000,70,.8,5);fl=fibres(700,260,1.5,6,1.6)
def cotton(): h=.55*pn(20,11)+.35*pn(9,12)+.12*base['micro'];return h,.030*base['cloud']+.025*base['fine']+.06*fs
def laid():
    p=N/104;l=np.sin(2*np.pi*xx/p+.35*pn(90,21));ch=np.exp(-((((yy+N/16)%(N/8))-N/16)/3.2)**2);h=.62*l-.75*ch+.25*pn(12,22)+.12*base['micro'];return h,.030*base['cloud']+.022*l+.05*ch+.05*fs
def linen():
    p=N/128;w1=1+.25*pn(40,31,.2,3);w2=1+.25*pn(40,32,3,.2);a=np.sin(2*np.pi*xx/p+.5*pn(120,33));b=np.sin(2*np.pi*yy/p+.5*pn(120,34));h=np.maximum(a*w1,b*w2)*.8+.15*pn(7,35);return h,.028*base['cloud']+.035*np.maximum(a,b)+.03*base['fine']
def washi(): h=.35*pn(26,41)+1.9*fl+.8*fs+.14*base['micro'];return h,.040*base['cloud']+.16*fl+.09*fs
def back(): h=.4*pn(18,51)+.9*fs+.2*base['micro'];sp=nd.gaussian_filter((np.random.default_rng(52).random((N,N))>.99985).astype(np.float32),1.5,mode='wrap')*9;return h,.022*base['cloud']+.05*fs-.30*np.clip(sp,0,1)
def cloth():
    p=N/176;I=np.floor(xx/p).astype(int);J=np.floor(yy/p).astype(int);r=np.random.default_rng(61);yw,yf=r.normal(0,.12,176),r.normal(0,.12,176);sl=.16*pn(60,62)
    fu,fv=xx/p-I-.5,yy/p-J-.5;pw=np.sqrt(np.clip(1-(2*fu/(1+yw[I]+sl))**2,0,1));pf=np.sqrt(np.clip(1-(2*fv/(1+yf[J]+sl))**2,0,1));k=np.sin(np.pi*yy/p+np.pi*I);k2=-np.sin(np.pi*xx/p+np.pi*J);a,b=.6*pw+.4*k,.6*pf+.4*k2;t=a>b;h=np.where(t,a,b)
    return h*2-1,.35*np.where(t,yw[I],yf[J])+.24*(h-.6)+.03*base['cloud']
if __name__=='__main__':
    from PIL import Image
    out={}
    for n,f in dict(cotton=cotton,laid=laid,linen=linen,washi=washi,back=back,cloth=cloth).items():
        h,t=f();out[n+'_h']=np.clip(.5+h/6,0,1).astype(np.float32);out[n+'_t']=t.astype(np.float32)
    np.savez('paper.npz',**out)
    s=[np.clip(.5+(out[k+'_h']-.5)*1.5+out[k+'_t'],0,1)[:420,:420] for k in('cotton','laid','linen','washi','back','cloth')];Image.fromarray((np.hstack(s)*255).astype(np.uint8)).save('paper.png')
