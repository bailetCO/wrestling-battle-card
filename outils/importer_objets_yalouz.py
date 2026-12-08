#!/usr/bin/env python3
"""Découpe les 3 planches des objets Yalouz (lot outils/pieces-a-joindre/lots/yalouz-objets.json) en 30 icônes du jeu.

Mode d'emploi (08/12/2026) : la session de génération pousse les planches sur la branche generations-chrome
(generations/yalouz-objets/y1.png, y2.png, y3.png : niveaux I, II, III). Pour les mettre dans le jeu :

    git fetch origin generations-chrome
    python3 outils/importer_objets_yalouz.py

Chaque planche : 10 objets sur fond gris uni, 4 en haut, 4 au milieu, 2 en bas, toujours dans le même ordre
(maillots attaque, défense, contre, feinte ; écouteurs, casque, corde, poids ; serviette, chaussures).
Le fond gris devient transparent (seulement le gris relié au bord : le métal gris d'un objet reste), chaque objet
est centré dans une icône carrée de 128 px : public/ui/icones/objet-yalouz-<nom>[-2|-3].webp, comme Nemea et Noël.
Ne lit que des images générées (jamais de photo de personne réelle).
"""
import io
import subprocess
import sys

import numpy as np
from PIL import Image, ImageFilter

BRANCHE = 'origin/generations-chrome'
ORDRE = ['maillot-attaque', 'maillot-defense', 'maillot-contre', 'maillot-feinte', 'ecouteurs', 'casque', 'corde', 'poids', 'serviette', 'chaussures']
RANGEES = [4, 4, 2]
TAILLE = 128
SEUIL_OBJET = 34   # écart de couleur avec le fond à partir duquel un point appartient sûrement à un objet
SEUIL_BAS, SEUIL_HAUT = 10, 34  # bord doux : transparent en dessous, opaque au-dessus


def suites(vrai: np.ndarray, mini: int) -> list[tuple[int, int]]:
    """Les suites de « vrai » d'au moins `mini` cases : [(début, fin exclue)]."""
    r, debut = [], None
    for i, v in enumerate(list(vrai) + [False]):
        if v and debut is None:
            debut = i
        elif not v and debut is not None:
            if i - debut >= mini:
                r.append((debut, i))
            debut = None
    return r


def relie_au_bord(libre: np.ndarray) -> np.ndarray:
    """Les points « libres » qu'on peut rejoindre depuis le bord de l'image sans traverser un objet."""
    h, w = libre.shape
    vu = np.zeros((h, w), dtype=bool)
    pile = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    while pile:
        y, x = pile.pop()
        if y < 0 or x < 0 or y >= h or x >= w or vu[y, x] or not libre[y, x]:
            continue
        vu[y, x] = True
        pile += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return vu


def trous_de_fond(plat: np.ndarray, dehors: np.ndarray, mini: int = 250) -> np.ndarray:
    """Les grandes plages de gris du fond enfermées dans un objet (au moins `mini` points d'un seul tenant)."""
    h, w = plat.shape
    vu = dehors.copy()
    trous = np.zeros((h, w), dtype=bool)
    for y0 in range(h):
        for x0 in range(w):
            if vu[y0, x0] or not plat[y0, x0]:
                continue
            pile, zone = [(y0, x0)], []
            while pile:
                y, x = pile.pop()
                if y < 0 or x < 0 or y >= h or x >= w or vu[y, x] or not plat[y, x]:
                    continue
                vu[y, x] = True
                zone.append((y, x))
                pile += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
            if len(zone) >= mini:
                ys, xs = zip(*zone)
                trous[list(ys), list(xs)] = True
    return trous


def decouper(planche: Image.Image) -> list[Image.Image]:
    rgb = np.asarray(planche.convert('RGB')).astype(np.float32)
    h, w, _ = rgb.shape
    # Le fond, pour repérer les objets : le gris des bords de la planche.
    bord = np.concatenate([rgb[:12].reshape(-1, 3), rgb[-12:].reshape(-1, 3), rgb[:, :12].reshape(-1, 3), rgb[:, -12:].reshape(-1, 3)])
    ecart = np.sqrt(((rgb - np.median(bord, axis=0)) ** 2).sum(axis=2))
    plein = ecart > SEUIL_OBJET
    cases = []
    lignes = suites(plein.sum(axis=1) > 3, 40)
    assert len(lignes) == len(RANGEES), f'{len(lignes)} rangées trouvées au lieu de {len(RANGEES)}'
    for (y0, y1), n in zip(lignes, RANGEES):
        colonnes = suites(plein[y0:y1].sum(axis=0) > 2, 40)
        assert len(colonnes) == n, f'{len(colonnes)} objets trouvés dans une rangée au lieu de {n}'
        cases += [(x0, y0, x1, y1) for x0, x1 in colonnes]
    icones = []
    for x0, y0, x1, y1 in cases:
        m = 26  # marge : les halos des niveaux II et III débordent de l'objet
        x0, y0, x1, y1 = max(0, x0 - m), max(0, y0 - m), min(w, x1 + m), min(h, y1 + m)
        c = rgb[y0:y1, x0:x1]
        # Le gris n'est pas tout à fait le même partout sur la planche : on reprend le fond de la case elle-même.
        fond = np.median(c[ecart[y0:y1, x0:x1] < SEUIL_OBJET], axis=0)
        e = np.sqrt(((c - fond) ** 2).sum(axis=2))
        # Le fond relié au bord de la case (remplissage depuis les 4 coins) : lui seul devient transparent.
        dehors = relie_au_bord(e < SEUIL_OBJET)
        dehors |= trous_de_fond(e < SEUIL_BAS + 4, dehors)  # le fond vu à travers un objet (arceau du casque, boucle de la corde)
        alpha = np.where(dehors, np.clip((e - SEUIL_BAS) / (SEUIL_HAUT - SEUIL_BAS), 0, 1), 1.0)
        # Retirer le gris du fond dans les points à moitié transparents (sinon un liseré gris autour de l'objet).
        a = np.maximum(alpha, 0.05)[..., None]
        couleur = np.clip((c - (1 - a) * fond) / a, 0, 255)
        im = Image.fromarray(np.dstack([couleur, alpha * 255]).astype(np.uint8), 'RGBA')
        boite = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        im = im.crop(boite)
        cote = max(im.size)
        carre = Image.new('RGBA', (cote, cote), (0, 0, 0, 0))
        carre.paste(im, ((cote - im.width) // 2, (cote - im.height) // 2))
        marge = round(TAILLE * 0.04)
        petit = carre.resize((TAILLE - 2 * marge, TAILLE - 2 * marge), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1, percent=40))
        icone = Image.new('RGBA', (TAILLE, TAILLE), (0, 0, 0, 0))
        icone.paste(petit, (marge, marge))
        icones.append(icone)
    return icones


def main() -> None:
    for niveau in (1, 2, 3):
        brut = subprocess.run(['git', 'show', f'{BRANCHE}:generations/yalouz-objets/y{niveau}.png'], capture_output=True, check=True).stdout
        for nom, icone in zip(ORDRE, decouper(Image.open(io.BytesIO(brut)))):
            dest = f'public/ui/icones/objet-yalouz-{nom}{f"-{niveau}" if niveau > 1 else ""}.webp'
            icone.save(dest, quality=90, method=6)
            print(dest)


if __name__ == '__main__':
    sys.exit(main())
