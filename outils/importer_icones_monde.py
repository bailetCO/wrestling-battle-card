"""Découpe la planche des 16 icônes du monde ouvert (lot monde-icones) en icônes détourées.

Usage : python3 outils/importer_icones_monde.py CHEMIN_DE_LA_PLANCHE
La planche (generations/monde-icones/planche.png, branche generations-chrome) est une grille 4 × 4 sur fond bleu nuit.
Chaque case devient public/ui/icones/monde-<nom>.webp (192 px, fond transparent, icône centrée), comme les autres
icônes du jeu. Le fond est retiré en partant des bords de la case : l'intérieur de l'icône n'est pas touché.
Ensuite : brancher les noms dans REGLES.monde.fenetres.icones (src/moteur/config.ts).
"""
import sys
from collections import deque
from PIL import Image, ImageFilter

NOMS = ['panneau', 'lettres', 'navette', 'pont', 'carte', 'calendrier', 'casier', 'tenue',
        'enclume', 'ecole', 'miroir', 'photo', 'carnet', 'journal', 'micro', 'sifflet']
TAILLE, MARGE, TOLERANCE = 192, 8, 46


def detourer(case):
    im = case.convert('RGB')
    w, h = im.size
    px = im.load()
    fond = px[3, 3]
    proche = lambda c: sum(abs(c[i] - fond[i]) for i in range(3)) <= TOLERANCE
    vu = [[False] * w for _ in range(h)]
    file = deque()
    for x in range(w):
        for y in (0, h - 1): file.append((x, y))
    for y in range(h):
        for x in (0, w - 1): file.append((x, y))
    while file:
        x, y = file.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or vu[y][x] or not proche(px[x, y]): continue
        vu[y][x] = True
        file.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    # Les petits morceaux isolés (un bout de l'icône voisine qui dépasse dans la case) sont retirés : on ne garde
    # que les morceaux qui font au moins 5 % du plus grand.
    num = [[0] * w for _ in range(h)]
    aires = {}
    for y0 in range(h):
        for x0 in range(w):
            if vu[y0][x0] or num[y0][x0]: continue
            n = len(aires) + 1
            aires[n] = 0
            pile = [(x0, y0)]
            while pile:
                x, y = pile.pop()
                if x < 0 or y < 0 or x >= w or y >= h or vu[y][x] or num[y][x]: continue
                num[y][x] = n
                aires[n] += 1
                pile.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    seuil = max(aires.values()) * 0.05
    masque = Image.new('L', (w, h), 255)
    mp = masque.load()
    for y in range(h):
        for x in range(w):
            if vu[y][x] or aires[num[y][x]] < seuil: mp[x, y] = 0
    masque = masque.filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert('RGBA')
    out.putalpha(masque)
    return out


def importer(chemin, noms=NOMS, prefixe='monde-', cote=4):
    """`cote` : le nombre de cases par ligne et par colonne de la planche (4 × 4 par défaut)."""
    planche = Image.open(chemin).convert('RGB')
    cw, ch = planche.width // cote, planche.height // cote
    for i, nom in enumerate(noms):
        c, l = i % cote, i // cote
        ico = detourer(planche.crop((c * cw, l * ch, (c + 1) * cw, (l + 1) * ch)))
        boite = ico.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
        assert boite, f'case vide : {nom}'
        ico = ico.crop(boite)
        k = (TAILLE - 2 * MARGE) / max(ico.size)
        ico = ico.resize((max(1, round(ico.width * k)), max(1, round(ico.height * k))), Image.LANCZOS)
        fin = Image.new('RGBA', (TAILLE, TAILLE), (0, 0, 0, 0))
        fin.paste(ico, ((TAILLE - ico.width) // 2, (TAILLE - ico.height) // 2), ico)
        fin.save(f'public/ui/icones/{prefixe}{nom}.webp', quality=92)
        print('ok', nom, boite)


if __name__ == '__main__':
    importer(sys.argv[1])
