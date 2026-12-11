import json
from PIL import Image, ImageDraw
S=json.load(open('boudins.json')); K=250; W=330; H=290
o=Image.new('RGB',(W*len(S),H*2),'white'); d=ImageDraw.Draw(o)
for i,s in enumerate(S):
    for r,cle in enumerate(('brut','solide')):
        ox=i*W+80; oy=r*H+H-30
        d.line([(i*W,oy),(i*W+W,oy)],fill='#888'); d.text((i*W+6,r*H+4),f"t={s['t']} {cle} {s['d'] if r else ''}",fill='black')
        for q,coul in ((1,('#c33','#e99')),(0,('#24a','#8ae'))):
            # le côté loin de la caméra (x < 0) en clair, dessiné d'abord
            for b in sorted(s[cle][q], key=lambda b:(b['a'][0]+b['b'][0])):
                c=coul[1] if (b['a'][0]+b['b'][0])<-0.02 else coul[0]
                a=(ox+b['a'][2]*K, oy-b['a'][1]*K); e=(ox+b['b'][2]*K, oy-b['b'][1]*K); w=int(b['r']*2*K)
                d.line([a,e],fill=c,width=w)
                for pt in (a,e): d.ellipse([pt[0]-w/2,pt[1]-w/2,pt[0]+w/2,pt[1]+w/2],fill=c)
o.save('profil.png')
