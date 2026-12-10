"""Pose l'habillage des boutons du monde ouvert (lots monde-boutons-icones et monde-habillage-barres).

Usage : python3 outils/importer_boutons_monde.py PLANCHE_ICONES PLANCHE_BANDEAUX
- PLANCHE_ICONES (generations/monde-carte/boutons-icones.png, branche generations-chrome) : 16 icônes en grille
  4 × 4 sur fond bleu nuit. Chaque case devient public/ui/icones/bouton-<nom>.webp (192 px, fond transparent).
- PLANCHE_BANDEAUX (generations/monde-carte/habillage-barres.png) : 4 bandeaux vides empilés sur fond magenta
  (barre du bas, cartouche, bouton, bulle). Chacun devient public/ui/monde/<nom>.webp, fond transparent.
Les images sont branchées dans src/page/style.css (.monde-dock) et src/page/ecrans/monde.ts.
"""
import os
import sys
from PIL import Image, ImageFilter
from importer_icones_monde import importer

ICONES = ['menus', 'sac', 'quetes', 'plan', 'fermer', 'passer', 'courir', 'soleil',
          'lune', 'pieces', 'coffre', 'etal', 'gourde', 'strap', 'parler', 'alerte']
BANDEAUX = ['barre-bas', 'cartouche', 'bouton', 'bulle']


def bandeaux(chemin):
    im = Image.open(chemin).convert('RGB')
    w, h = im.size
    px = im.load()
    magenta = lambda c: c[0] > 170 and c[2] > 170 and c[1] < 110
    # Les lignes qui ne sont que du magenta séparent les bandeaux.
    pleines = [all(magenta(px[x, y]) for x in range(0, w, 4)) for y in range(h)]
    tranches, debut = [], None
    for y in range(h + 1):
        vide = y == h or pleines[y]
        if not vide and debut is None: debut = y
        if vide and debut is not None:
            if y - debut > 40: tranches.append((debut, y))
            debut = None
    assert len(tranches) == len(BANDEAUX), f'{len(tranches)} bandeaux trouvés au lieu de {len(BANDEAUX)}'
    os.makedirs('public/ui/monde', exist_ok=True)
    for nom, (y0, y1) in zip(BANDEAUX, tranches):
        case = im.crop((0, y0, w, y1)).convert('RGBA')
        cp = case.load()
        masque = Image.new('L', case.size, 255)
        mp = masque.load()
        for y in range(case.height):
            for x in range(case.width):
                r, g, b, _ = cp[x, y]
                # Plus un point est magenta (rouge et bleu forts, vert faible), plus il est transparent.
                m = max(0, min(r, b) - g)
                if m > 60:
                    mp[x, y] = max(0, 255 - (m - 60) * 4)
                    cp[x, y] = (min(r, 20), min(g, 14), min(b, 30), 255)  # le liseré restant tire vers le contour sombre
        masque = masque.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
        case.putalpha(masque)
        case = case.crop(masque.point(lambda a: 255 if a > 40 else 0).getbbox())
        case.save(f'public/ui/monde/{nom}.webp', quality=90)
        print('ok', nom, case.size)


if __name__ == '__main__':
    importer(sys.argv[1], ICONES, 'bouton-')
    bandeaux(sys.argv[2])
