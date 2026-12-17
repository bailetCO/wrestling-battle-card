# Découpe l'aperçu pour la publication en artifact (17/12/2026) : une page ne peut pas dépasser 23 Mo, et index.html
# en pèse plus de 26 à cause des modèles 3D intégrés (data:model/gltf-binary). Le jeu lit ces modèles comme du texte
# (atob), il faut donc les garder sous la même forme : ils partent dans modeles.js (window.__glb), chargé avant le jeu,
# et chaque modèle est remplacé dans index.html par `${window.__glb.mXXXX}`. Rien ne change dans le dépôt.
# Usage : python3 -I outils/apercu-jeu/decouper.py <copie de outils/apercu-jeu/dist>   (modifie la copie sur place)
import hashlib, json, os, re, sys

d = sys.argv[1]
page = os.path.join(d, 'index.html')
s = open(page, encoding='utf-8').read()
table, hors = {}, 0


def remplacer(m):
    global hors
    if m.group(1) != '`':  # seul un gabarit `…` accepte ${…}
        hors += 1
        return m.group(0)
    cle = 'm' + hashlib.sha1(m.group(2).encode()).hexdigest()[:12]
    table[cle] = m.group(2)
    return '`${window.__glb.' + cle + '}`'


s = re.sub(r'([`"\'])(data:model/gltf-binary;base64,[A-Za-z0-9+/=]+)\1', remplacer, s)
if hors:
    sys.exit(f'{hors} modèle(s) hors gabarit : découpe impossible sans changer le code')
open(os.path.join(d, 'modeles.js'), 'w').write('window.__glb=' + json.dumps(table) + ';\n')
s = s.replace('<script type="module" crossorigin>', '<script src="./modeles.js"></script>\n<script type="module" crossorigin>', 1)
open(page, 'w', encoding='utf-8').write(s)
print(f'index.html : {len(s) / 1e6:.1f} Mo ; modeles.js : {os.path.getsize(os.path.join(d, "modeles.js")) / 1e6:.1f} Mo ({len(table)} modèles)')
