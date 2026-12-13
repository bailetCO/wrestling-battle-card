"""Découpe les deux planches des logos d'action (lot actions-icones) en icônes détourées.

Usage : python3 outils/importer_actions.py PLANCHE_1 PLANCHE_2
(generations/actions-icones/planche-1.png et planche-2.png, branche generations-chrome : grilles 4 × 4, fond bleu nuit.)
Chaque case devient public/ui/icones/action-<nom>.webp (192 px, fond transparent). Les 23 premières portent
l'identifiant de leur action (ACTIONS de src/moteur/config.ts) ; les autres : etoile, speciale, les 4 familles
(famille-attaque…) et les stats (force, recuperation, endurance, cout).
"""
import sys
from importer_icones_monde import importer

P1 = ['attaque_base', 'simple_jambe', 'double_jambe', 'ceinture_arriere', 'bras_roule', 'grande_projection', 'german_suplex', 'defense',
      'parade', 'esquive', 'sprawl', 'contre', 'relance', 'feinte', 'matraquage', 'etoile']
P2 = ['bras_tire', 'sortie_zone', 'cravate', 'tour_hanche', 'changement_niveau', 'tricotage', 'fuite', 'speciale',
      'famille-attaque', 'famille-defense', 'famille-contre', 'famille-feinte', 'force', 'recuperation', 'endurance', 'cout']

if __name__ == '__main__':
    importer(sys.argv[1], P1, 'action-')
    importer(sys.argv[2], P2, 'action-')
