#!/usr/bin/env python3
"""Importe les images « Marwan et Johnny » (lot outils/pieces-a-joindre/lots/nemea-scenes.json) dans le jeu.

Mode d'emploi (06/12/2026) : quand Corentin valide une nouvelle génération sur la page « Pièces à joindre »,
la session de génération la pousse sur la branche generations-chrome. Pour la mettre dans le jeu :

    git fetch origin generations-chrome
    python3 outils/importer_nemea.py            # toutes les images
    python3 outils/importer_nemea.py fonds      # seulement celles dont le chemin contient « fonds »

Les fichiers du jeu gardent le même nom : rien d'autre à changer dans le code. Ne lit que des images générées
(jamais de photo de personne réelle).
"""
import io
import subprocess
import sys

from PIL import Image

BRANCHE = 'origin/generations-chrome'
HUMEURS = ['neutre', 'content', 'malin', 'vainqueur', 'surpris', 'encourageant', 'decu']

# source (branche des générations) -> (fichier du jeu, largeur, hauteur)
IMAGES = {}
for qui in ('marwan', 'johnny'):
    for h in HUMEURS:
        IMAGES[f'generations/nemea-{qui}/expressions/{h}.png'] = (f'public/personnages/{qui}/expressions/{h}.webp', 512, 512)
for nom in ('marwan', 'johnny', 'duo', 'trio-cocoach'):
    IMAGES[f'generations/nemea-annonces/{nom}.png'] = (f'public/ui/evenements/nemea-{nom}.webp', 960, 640)
for nom in ('marwan-1', 'marwan-2', 'johnny-1', 'johnny-2', 'duo-arene', 'duo-stand', 'trio-cocoach'):
    IMAGES[f'generations/nemea-fonds/{nom}.png'] = (f'public/ui/chargement/nemea-{nom}.webp', 941, 1672)


def recadrer(im: Image.Image, l: int, h: int) -> Image.Image:
    """Recadre au centre aux proportions voulues, puis réduit."""
    r = l / h
    w, hh = im.size
    if w / hh > r:
        nw = round(hh * r)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, hh))
    elif w / hh < r:
        nh = round(w / r)
        im = im.crop((0, (hh - nh) // 2, w, (hh - nh) // 2 + nh))
    return im.resize((l, h), Image.LANCZOS)


def main(filtre: str = '') -> None:
    import os
    for src, (dest, l, h) in IMAGES.items():
        if filtre not in src:
            continue
        brut = subprocess.run(['git', 'show', f'{BRANCHE}:{src}'], capture_output=True, check=True).stdout
        im = recadrer(Image.open(io.BytesIO(brut)).convert('RGB'), l, h)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        im.save(dest, quality=84, method=6)
        print(f'{src} -> {dest}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '')
