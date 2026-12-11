# Trois rangées : la pose écrite de profil, la pose après les corps solides de profil, puis vue de dessus.
import json
from PIL import Image, ImageDraw
S=json.load(open('boudins.json')); K=250; W=330; H=290
o=Image.new('RGB',(W*len(S),H*3),'white'); d=ImageDraw.Draw(o)
def trait(a,e,w,c):
    d.line([a,e],fill=c,width=w)
    for pt in (a,e): d.ellipse([pt[0]-w/2,pt[1]-w/2,pt[0]+w/2,pt[1]+w/2],fill=c)
for i,s in enumerate(S):
    for r,(cle,vue) in enumerate((('brut','profil'),('solide','profil'),('solide','dessus'))):
        ox=i*W+80; oy=r*H+H-30 if vue=='profil' else r*H+H//2
        if vue=='profil': d.line([(i*W,oy),(i*W+W,oy)],fill='#888')
        d.text((i*W+6,r*H+4),f"t={s['t']} {cle} {vue} {s['d'] if r else ''}",fill='black')
        tous=[(b,q) for q in (1,0) for b in s[cle][q]]
        cle_tri=(lambda t:(t[0]['a'][0]+t[0]['b'][0])) if vue=='profil' else (lambda t:(t[0]['a'][1]+t[0]['b'][1]))
        for b,q in sorted(tous,key=cle_tri):
            coul=('#24a','#8ae') if q==0 else ('#c33','#e99')
            if vue=='profil':
                c=coul[1] if (b['a'][0]+b['b'][0])<-0.02 else coul[0]
                a=(ox+b['a'][2]*K, oy-b['a'][1]*K); e=(ox+b['b'][2]*K, oy-b['b'][1]*K)
            else:
                c=coul[0]; a=(ox+b['a'][2]*K, oy-b['a'][0]*K); e=(ox+b['b'][2]*K, oy-b['b'][0]*K)
            trait(a,e,int(b['r']*2*K),c)
o.save('profil.png')
