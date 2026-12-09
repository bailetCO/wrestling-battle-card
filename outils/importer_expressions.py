#!/usr/bin/env python3
"""Importe les planches d'expressions des personnages du monde (lot outils/pieces-a-joindre/lots/monde-expressions.json).

Mode d'emploi (09/12/2026) : la session de génération pousse chaque planche sur la branche generations-chrome
(generations/monde-expressions/<nom>-expressions.png : une grille de 6 cases, 3 colonnes × 2 lignes). Pour les mettre
dans le jeu :

    git fetch origin generations-chrome
    python3 outils/importer_expressions.py            # toutes les planches arrivées
    python3 outils/importer_expressions.py resul tony # seulement celles-ci

Chaque planche est découpée en 6 portraits carrés : public/createurs/<nom>/expressions/<humeur>.webp. Le script affiche
la liste des personnages importés : elle doit être la même que EXPRESSIONS_MONDE (src/moteur/monde.ts), un test le
vérifie. Ne lit que des images générées (jamais de photo de personne réelle).
"""
import io
import os
import subprocess
import sys

from PIL import Image

BRANCHE = 'origin/generations-chrome'
DOSSIER = 'generations/monde-expressions'
# L'ordre des cases de la planche : ligne du haut, puis ligne du bas, de gauche à droite.
HUMEURS = ['neutre', 'content', 'surpris', 'defi', 'decu', 'rire']
TAILLE = 384
RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


def planches():
    noms = subprocess.run(['git', 'ls-tree', '-r', '--name-only', BRANCHE, DOSSIER], capture_output=True, text=True, check=True, cwd=RACINE).stdout.split()
    return sorted(os.path.basename(n)[:-len('-expressions.png')] for n in noms if n.endswith('-expressions.png'))


def importer(nom):
    brut = subprocess.run(['git', 'show', f'{BRANCHE}:{DOSSIER}/{nom}-expressions.png'], capture_output=True, check=True, cwd=RACINE).stdout
    im = Image.open(io.BytesIO(brut)).convert('RGB')
    l, h = im.size
    assert abs(l / h - 1.5) < 0.02, f'{nom} : la planche n\'est pas une grille 3 × 2 ({l} × {h})'
    sortie = f'{RACINE}/public/createurs/{nom}/expressions'
    os.makedirs(sortie, exist_ok=True)
    for i, humeur in enumerate(HUMEURS):
        cx, cy = i % 3, i // 3
        case = im.crop((round(cx * l / 3), round(cy * h / 2), round((cx + 1) * l / 3), round((cy + 1) * h / 2)))
        case.resize((TAILLE, TAILLE), Image.LANCZOS).save(f'{sortie}/{humeur}.webp', 'WEBP', quality=84, method=6)


if __name__ == '__main__':
    dispo = planches()
    voulus = sys.argv[1:] or dispo
    for nom in voulus:
        assert nom in dispo, f'pas de planche pour {nom} sur {BRANCHE}'
        importer(nom)
    print('importés :', ', '.join(voulus))
