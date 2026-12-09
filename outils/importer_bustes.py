#!/usr/bin/env python3
"""Découpe le buste détouré d'une fiche personnage générée (4 vues sur fond clair uni : face, trois quarts, profil, dos).

Mode d'emploi (09/12/2026) : la session de génération pousse les fiches sur la branche generations-chrome.

    git fetch origin generations-chrome
    python3 outils/importer_bustes.py            # tous les bustes de la liste BUSTES
    python3 outils/importer_bustes.py commentateur

Le buste est pris dans la vue de face (le quart gauche de la fiche), le fond clair est retiré en partant des bords
(le blanc d'un vêtement entouré par le personnage reste). Sortie : un carré transparent en webp. Ne lit que des images
générées (jamais de photo de personne réelle).
"""
import io
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter

BRANCHE = 'origin/generations-chrome'
RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TAILLE = 384
CADRE = 0.8  # part de la largeur du personnage gardée : la tête et le torse
# nom → (fiche sur la branche de génération, image du jeu)
BUSTES = {
    'lutteur-sport': ('generations/monde-avatars/aventurier-sport.png', 'public/ui/joueur-lutteur-sport.webp'),
    'lutteur-beach': ('generations/monde-avatars/aventurier-beach.png', 'public/ui/joueur-lutteur-beach.webp'),
    'lutteuse-sport': ('generations/monde-avatars/aventuriere-sport.png', 'public/ui/joueur-lutteuse-sport.webp'),
    'lutteuse-beach': ('generations/monde-avatars/aventuriere-beach.png', 'public/ui/joueur-lutteuse-beach.webp'),
    'commentateur': ('generations/monde-createurs/commentateur.png', 'public/createurs/commentateur/visage.webp'),
    'rival': ('generations/monde-createurs/rival.png', 'public/createurs/rival/visage.webp'),
    'arbitre-club': ('generations/monde-createurs/arbitre-club.png', 'public/createurs/arbitre-club/visage.webp'),
}
MARQUE = (255, 0, 255)


def buste(fiche):
    l, h = fiche.size
    face = fiche.crop((0, 0, l // 4, h)).convert('RGB')
    # Le fond : rempli depuis les bords, avec une tolérance (le fond n'est pas parfaitement uni).
    plein = face.copy()
    for x in range(0, face.width, 6):
        for y in (0, face.height - 1):
            if plein.getpixel((x, y)) != MARQUE:
                ImageDraw.floodfill(plein, (x, y), MARQUE, thresh=22)
    for y in range(0, face.height, 6):
        for x in (0, face.width - 1):
            if plein.getpixel((x, y)) != MARQUE:
                ImageDraw.floodfill(plein, (x, y), MARQUE, thresh=22)
    masque = Image.new('L', face.size, 255)
    masque.putdata([0 if p == MARQUE else 255 for p in plein.get_flattened_data()])
    # Le personnage : la plus large suite de colonnes occupées (un bras de la vue voisine peut dépasser sur le bord).
    occupees = [masque.crop((x, 0, x + 1, face.height)).getbbox() is not None for x in range(face.width)]
    suites, debut = [], None
    for x, o in enumerate(occupees + [False]):
        if o and debut is None: debut = x
        if not o and debut is not None: suites.append((debut, x)); debut = None
    gauche, droite = max(suites, key=lambda s: s[1] - s[0])
    ImageDraw.Draw(masque).rectangle((0, 0, gauche - 1, face.height), fill=0)
    ImageDraw.Draw(masque).rectangle((droite, 0, face.width, face.height), fill=0)
    masque = masque.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    haut = masque.point(lambda v: 255 if v > 40 else 0).getbbox()[1]
    cote = int((droite - gauche) * CADRE)  # un carré centré sur le personnage, à partir du haut de sa tête
    centre = (gauche + droite) // 2
    marge = int(cote * 0.04)
    zone = (centre - cote // 2, haut - marge, centre + cote // 2, haut - marge + cote)
    face.putalpha(masque)
    return face.crop(zone).resize((TAILLE, TAILLE), Image.LANCZOS)


def main(noms):
    for nom in noms or BUSTES:
        source, sortie = BUSTES[nom]
        r = subprocess.run(['git', 'show', f'{BRANCHE}:{source}'], capture_output=True, cwd=RACINE)
        if r.returncode:
            print(f'{nom} : fiche absente ({source})')
            continue
        chemin = os.path.join(RACINE, sortie)
        os.makedirs(os.path.dirname(chemin), exist_ok=True)
        buste(Image.open(io.BytesIO(r.stdout))).save(chemin, 'WEBP', quality=88)
        print(f'{nom} → {sortie}')


if __name__ == '__main__':
    main(sys.argv[1:])
