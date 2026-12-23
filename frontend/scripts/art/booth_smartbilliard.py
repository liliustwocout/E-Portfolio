"""Put the real standees, catalogue, photos and app screen into the blank panels of the painted booth.

python scripts/art/booth_smartbilliard.py   (reads raw-assets, writes public/media/img/P5)
"""
import numpy as np, pymupdf
from PIL import Image, ImageDraw, ImageFilter
D='G:/Project/Portfolio/raw-assets/05-du-an/smartbilliard/'; G='G:/Project/Portfolio/raw-assets/gen/SB/'
S=2
def page(f,i=0,h=1600):
    p=pymupdf.open(D+f)[i]; m=h/p.rect.height
    x=p.get_pixmap(matrix=pymupdf.Matrix(m,m),alpha=False); return Image.frombytes('RGB',(x.width,x.height),x.samples)
def cover(im,r,keep='mid'):
    # 'all' squeezes the whole sheet in, 'left' and 'top' keep that edge and trim the other
    w,h=im.size
    if keep=='all': return im
    if keep=='left': return im.crop((0,0,min(w,round(h*r)),h))
    if keep=='top': return im.crop((0,0,w,min(h,round(w/r))))
    if w/h>r: n=round(h*r); return im.crop(((w-n)//2,0,(w-n)//2+n,h))
    n=round(w/r); return im.crop((0,(h-n)//2,w,(h-n)//2+n))
def coeffs(dst,w,h):
    A=[];B=[]
    for (x,y),(u,v) in zip(dst,[(0,0),(w,0),(w,h),(0,h)]):
        A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; B+=[u,v]
    return np.linalg.solve(np.array(A,float),np.array(B,float))
base=Image.open(G+'booth.jpg').convert('RGB'); W,H=base.size
big=base.resize((W*S,H*S),Image.LANCZOS)
a=np.asarray(big).astype(float)
# how magenta a pixel is: 1 inside a blank panel, 0 elsewhere, soft on the edges
mag=np.clip((np.minimum(a[...,0],a[...,2])-a[...,1]-25)/150,0,1)
# (corners tl,tr,br,bl in painting pixels, picture, darken)
photo=lambda n:Image.open(D+n).convert('RGB')
P=[
 ([(72,144),(288,161),(288,588),(72,609)],page('Standee_SmartBilliard_80x180cm.pdf'),.97,'all'),
 ([(1055,161),(1272,144),(1272,609),(1055,588)],page('Standee_KinhDoanh_80x180cm.pdf'),.97,'all'),
 ([(541,335),(804,335),(804,498),(541,498)],photo('owner-dashboard.png'),1,'left'),
 ([(235,488),(347,478),(355,554),(243,568)],photo('su-kien-gian-hang.jpg'),1,'mid'),
 ([(1011,478),(1123,488),(1115,568),(1003,554)],photo('su-kien-tham-do.jpg'),1,'mid'),
 ([(766,516),(859,520),(857,638),(762,634)],page('SmartBilliard_Catalogue_A4.pdf'),1,'top'),
]
out=a.copy()
for q,im,k,keep in P:
    q=[(x*S,y*S) for x,y in q]
    w=(np.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])+np.hypot(q[2][0]-q[3][0],q[2][1]-q[3][1]))/2
    h=((q[3][1]-q[0][1])+(q[2][1]-q[1][1]))/2
    im=cover(im,w/h,keep); f=min(1,2*w/im.width); im=im.resize((max(1,round(im.width*f)),max(1,round(im.height*f))),Image.LANCZOS)
    im=im.resize((round(w),round(h)),Image.LANCZOS)
    t=np.asarray(im.transform(big.size,Image.PERSPECTIVE,coeffs(q,*im.size),Image.BICUBIC)).astype(float)*k*np.array([1,.985,.95])
    z=Image.new('L',big.size,0); ImageDraw.Draw(z).polygon(q,fill=255,outline=255); zone=np.asarray(z.filter(ImageFilter.MaxFilter(9)))>0
    al=(mag*zone)[...,None]
    # remove the magenta spill from the edge pixels, then lay the picture under them
    edge=np.minimum(a[...,0],a[...,2]); spill=np.clip(edge-a[...,1],0,None)[...,None]*np.array([1,0,1])
    clean=np.clip(a-spill,0,255)
    out=np.where(zone[...,None],clean*(1-al)+t*al,out)
r=Image.fromarray(out.clip(0,255).astype('uint8')); r.save(G+'booth-final.png')
x=np.asarray(r).astype(int); 
# files for the site
O='G:/Project/Portfolio/frontend/public/media/img/P5/'; import os; os.makedirs(O,exist_ok=True)
def web(im,name,w,q=82):
    im=im.convert('RGB'); w=min(w,im.width); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    f=f'{O}smartbilliard-{name}-{w}.webp'; im.save(f,quality=q,method=6); print(os.path.basename(f),im.size,os.path.getsize(f)//1024,'KB')
web(r,'booth',2000,84)
web(photo('su-kien-gian-hang.jpg'),'event-booth',1600); web(photo('su-kien-tham-do.jpg'),'event-stage',1600)
for f,n in [('owner-dashboard','dashboard'),('owner-reports','reports')]: web(photo(f+'.png'),n,1600)
for f,n in [('cust-home','app-home'),('cust-spin','app-spin'),('cust-rank','app-rank')]: web(photo(f+'.png'),n,640)
web(page('Standee_SmartBilliard_80x180cm.pdf',h=2700),'standee-product',1200); web(page('Standee_KinhDoanh_80x180cm.pdf',h=2700),'standee-business',1200)
# pages 7 and 8 carry a phone number and an email address, so they stay out
for i in range(6): web(page('SmartBilliard_Catalogue_A4.pdf',i,1700),f'catalogue-{i+1}',1100)
print('magenta left',((np.minimum(x[...,0],x[...,2])-x[...,1])>70).sum(),r.size)
r.save(G+'_chk.jpg',quality=88)
