import sys,glob
from PIL import Image
d,c=sys.argv[1],int(sys.argv[2]);f=sorted(glob.glob(d+'/0*.png'));f=f if len(sys.argv)<4 else [x for x in f if int(x[-8:-4])%int(sys.argv[3])==0];a=[Image.open(x) for x in f];w,h=a[0].size
if len(sys.argv)>4: k=float(sys.argv[4]);a=[x.resize((int(w*k),int(h*k)),Image.LANCZOS) for x in a];w,h=a[0].size
r=-(-len(a)//c);o=Image.new('RGB',(w*c,h*r));[o.paste(x,(i%c*w,i//c*h)) for i,x in enumerate(a)];o.save(d+'/s.png');print(len(a))
