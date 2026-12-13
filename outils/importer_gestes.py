"""Découpe la planche des boutons de gestes du monde ouvert (lot gestes-boutons) en icônes détourées.

Usage : python3 outils/importer_gestes.py PLANCHE
(generations/gestes-boutons/planche-1.png, branche generations-chrome : grille 2 × 2, fond bleu nuit.)
Chaque case devient public/ui/icones/geste-<nom>.webp (192 px, fond transparent) : les trois gestes du bouton
d'action (REGLES.monde.action.proposees) et « surprise » (un geste qui n'a pas encore son illustration).
Les boutons les lisent dans src/page/pictos-geste.ts.
"""
import sys
from importer_icones_monde import importer

NOMS = ['arrache-tete', 'hanche', 'bras-volee', 'surprise']

if __name__ == '__main__':
    importer(sys.argv[1], NOMS, 'geste-', 2)
