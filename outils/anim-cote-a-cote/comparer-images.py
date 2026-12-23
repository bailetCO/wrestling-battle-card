"""WBC-ANIM : compare image par image deux passages de filmer.mjs (FIXE=1 PNG=1). Si deux versions du jeu montrent la même chose, aucun
pixel ne diffère. Un passage témoin (la même version filmée deux fois) dit d'abord si la mesure est stable.
   python3 outils/anim-cote-a-cote/comparer-images.py <dossier 1> <dossier 2>"""
import glob, os, sys
from PIL import Image, ImageChops
a, b = sys.argv[1:3]
n = differentes = 0
pire = (0, 0, '')
for f in sorted(glob.glob(os.path.join(a, 'images', '*.*'))):
    g = os.path.join(b, 'images', os.path.basename(f))
    if not os.path.exists(g): continue
    n += 1
    d = ImageChops.difference(Image.open(f).convert('RGB'), Image.open(g).convert('RGB'))
    if not d.getbbox(): continue
    differentes += 1
    r, v, bl = d.split()
    h = ImageChops.lighter(ImageChops.lighter(r, v), bl).histogram()
    pire = max(pire, (sum(h[1:]), max(i for i, x in enumerate(h) if x), os.path.basename(f)))
print(f'Images comparées : {n} ; différentes : {differentes}' + (f' ; la pire : {pire[2]}, {pire[0]} pixels, écart au plus {pire[1]} sur 255' if differentes else ''))
sys.exit(1 if differentes or not n else 0)
