#!/usr/bin/env python3
"""Importe les planches d'expressions des personnages du monde (lot outils/pieces-a-joindre/lots/monde-expressions.json).

Mode d'emploi (09/12/2026) : la session de génération pousse chaque planche sur la branche generations-chrome
(generations/monde-expressions/<nom>-expressions.png : une grille de 6 cases, 3 colonnes × 2 lignes). Pour les mettre
dans le jeu :

    git fetch origin generations-chrome
    python3 outils/importer_expressions.py            # toutes les planches arrivées
    python3 outils/importer_expressions.py resul tony # seulement celles-ci

Chaque planche est découpée en 6 portraits carrés, détourés (fond retiré, personnage sur du transparent) : public/createurs/<nom>/expressions/<humeur>.webp. Le script affiche
la liste des personnages importés : elle doit être la même que EXPRESSIONS_MONDE (src/moteur/monde.ts), un test le
vérifie. La deuxième planche (<nom>-expressions-2.png : explique, malicieux, fier, encourage, fatigué, pensif) est
importée de la même façon ; ses personnages se déclarent dans EXPRESSIONS_SUITE. Ne lit que des images générées (jamais de photo de personne réelle).
"""
import io
import os
import subprocess
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

BRANCHE = 'origin/generations-chrome'
DOSSIER = 'generations/monde-expressions'
# L'ordre des cases de la planche : ligne du haut, puis ligne du bas, de gauche à droite.
HUMEURS = ['neutre', 'content', 'surpris', 'defi', 'decu', 'rire']
# La deuxième planche (<nom>-expressions-2.png), même grille : les six expressions ajoutées.
HUMEURS_2 = ['explique', 'malicieux', 'fier', 'encourage', 'fatigue', 'pensif']
TAILLE = 384
RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


def planches(fin='-expressions.png'):
    noms = subprocess.run(['git', 'ls-tree', '-r', '--name-only', BRANCHE, DOSSIER], capture_output=True, text=True, check=True, cwd=RACINE).stdout.split()
    return sorted(os.path.basename(n)[:-len(fin)] for n in noms if n.endswith(fin))


FOND = (4, 30, 78)  # le bleu nuit uni des planches (#041E4E)
MARQUE = (255, 0, 255)


def detourer(case):
    """Retire le fond uni d'une case : le personnage reste seul, sur du transparent (dialogues en bulle, 09/12/2026).

    On part des bords de la case et on efface tout ce qui a la couleur du fond et qui se touche : les contours encrés
    du personnage arrêtent l'effacement, ses vêtements bleus ne sont donc pas troués."""
    rgb = case.convert('RGB')
    l, h = rgb.size
    plein = rgb.copy()
    proche = lambda c: sum(abs(a - b) for a, b in zip(c, FOND)) < 70
    bords = [(x, y) for x in range(0, l, 8) for y in (0, 1)] + [(x, y) for y in range(0, h * 3 // 4, 8) for x in (0, l - 1)]
    for xy in bords:
        if plein.getpixel(xy) != MARQUE and proche(plein.getpixel(xy)):
            ImageDraw.floodfill(plein, xy, MARQUE, thresh=38)
    r_, g_, b_ = plein.split()
    fond = ImageChops.multiply(ImageChops.multiply(r_.point(lambda v: 255 if v == 255 else 0), g_.point(lambda v: 255 if v == 0 else 0)), b_.point(lambda v: 255 if v == 255 else 0))
    alpha = ImageChops.invert(fond).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.9))
    sortie = rgb.convert('RGBA')
    sortie.putalpha(alpha)
    return sortie


def importer(nom, fin='-expressions.png', humeurs=HUMEURS):
    brut = subprocess.run(['git', 'show', f'{BRANCHE}:{DOSSIER}/{nom}{fin}'], capture_output=True, check=True, cwd=RACINE).stdout
    im = Image.open(io.BytesIO(brut)).convert('RGB')
    l, h = im.size
    assert abs(l / h - 1.5) < 0.02, f'{nom} : la planche n\'est pas une grille 3 × 2 ({l} × {h})'
    sortie = f'{RACINE}/public/createurs/{nom}/expressions'
    os.makedirs(sortie, exist_ok=True)
    for i, humeur in enumerate(humeurs):
        cx, cy = i % 3, i // 3
        case = im.crop((round(cx * l / 3), round(cy * h / 2), round((cx + 1) * l / 3), round((cy + 1) * h / 2)))
        detourer(case).resize((TAILLE, TAILLE), Image.LANCZOS).save(f'{sortie}/{humeur}.webp', 'WEBP', quality=86, method=6)


if __name__ == '__main__':
    dispo = planches()
    voulus = sys.argv[1:] or dispo
    # Sans nom donné : seulement les planches pas encore dans le jeu (retraiter tout est long). Avec des noms : celles-là.
    deja = lambda nom, humeur: os.path.isfile(f'{RACINE}/public/createurs/{nom}/expressions/{humeur}.webp')
    for nom in voulus:
        assert nom in dispo, f'pas de planche pour {nom} sur {BRANCHE}'
        if sys.argv[1:] or not deja(nom, HUMEURS[-1]):
            importer(nom)
    print('importés :', ', '.join(voulus))
    # Les deuxièmes planches arrivées, pour les mêmes personnages : à déclarer dans EXPRESSIONS_SUITE.
    suite = [n for n in planches('-expressions-2.png') if n in voulus]
    for nom in suite:
        if sys.argv[1:] or not deja(nom, HUMEURS_2[-1]):
            importer(nom, '-expressions-2.png', HUMEURS_2)
    print('deuxième planche (EXPRESSIONS_SUITE) :', ', '.join(suite) or 'aucune pour l\'instant')
