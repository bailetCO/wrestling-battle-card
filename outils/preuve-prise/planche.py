"""Assemble les photos de planche.mjs : une ligne par version, une colonne par instant, le nom à gauche.
   python3 outils/preuve-prise/planche.py <dossier> <prise> [largeur d'une photo, 240 par défaut]"""
import sys, glob, os, re
from PIL import Image, ImageDraw
dossier, prise = sys.argv[1], sys.argv[2]
L = int(sys.argv[3]) if len(sys.argv) > 3 else 240
lignes = []
for v in ['reussie', 'ecrasee', 'contree', 'bloquee']:
    fichiers = glob.glob(os.path.join(dossier, f'{prise}-{v}-*.png'))
    fichiers.sort(key=lambda f: float(re.search(r'-([\d.]+)\.png$', f).group(1)))
    if fichiers: lignes.append((v, fichiers))
if not lignes: sys.exit('aucune photo')
im0 = Image.open(lignes[0][1][0]); H = round(im0.height * L / im0.width); G = 90
W = Image.new('RGB', (G + L * max(len(f) for _, f in lignes), H * len(lignes)), (6, 17, 39))
d = ImageDraw.Draw(W)
for i, (v, fichiers) in enumerate(lignes):
    d.text((8, i * H + H // 2), v, fill=(246, 210, 122))
    for j, f in enumerate(fichiers):
        W.paste(Image.open(f).convert('RGB').resize((L, H)), (G + j * L, i * H))
        d.text((G + j * L + 6, i * H + 6), re.search(r'-([\d.]+)\.png$', f).group(1) + ' s', fill=(255, 255, 255))
W.save(os.path.join(dossier, f'planche-{prise}.png')); print(os.path.join(dossier, f'planche-{prise}.png'))
