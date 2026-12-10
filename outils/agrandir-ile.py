#!/usr/bin/env python3
"""Agrandit une île du monde ouvert : toutes ses places (côte, reliefs, bâtiments, personnages, chemins, cachettes)
sont multipliées par un facteur ; la taille des bâtiments et des personnages ne change pas (c'est ce qui les espace).

Usage (Corentin, 10/12/2026 : l'île principale passe en 1,5) :
    python3 outils/agrandir-ile.py ile 1.5

À lancer UNE fois par île : relancer multiplie encore. Ensuite : npm test, npm run test:monde, puis ajuster à la
main ce que les tests signalent (un chemin qui n'arrive plus devant une porte, un personnage trop près d'un arbre).
Le tracé à la main du tour du Coureur (REGLES.monde.pnj.tour.circuits) n'est pas touché : l'agrandir aussi.
Pour l'instant seul « ile » est prévu (ses bâtiments sont dans src/monde/ile-principale.ts).
"""
import json, re, sys
R = __file__.rsplit('/outils/', 1)[0] + '/'
ile, F = sys.argv[1], float(sys.argv[2])
assert ile == 'ile', 'seule l’île principale est prévue pour l’instant'
N = r'(-?\d+(?:\.\d+)?)'
def f(v):
    r = round(float(v) * F, 1)
    return str(int(r)) if r == int(r) else str(r)
def lire(p): return open(R + p, encoding='utf-8').read()
def ecrire(p, s): open(R + p, 'w', encoding='utf-8').write(s)
paires = lambda s: re.sub(r'\[' + N + r', ' + N + r'\]', lambda m: f'[{f(m[1])}, {f(m[2])}]', s)

# 1. La côte et les reliefs (src/monde/terrains.ts) et la maquette (outils/maquette-iles/iles.json).
s = lire('src/monde/terrains.ts')
a, b = s.index('  ile: {'), s.index('  // L\'Île Montagne')
bloc = paires(s[a:b])
bloc = re.sub(r'x: ' + N + ', z: ' + N + ', rx: ' + N + ', rz: ' + N, lambda m: f'x: {f(m[1])}, z: {f(m[2])}, rx: {f(m[3])}, rz: {f(m[4])}', bloc)
ecrire('src/monde/terrains.ts', s[:a] + bloc + s[b:])
d = json.loads(lire('outils/maquette-iles/iles.json'))
num = lambda v: (lambda r: int(r) if r == int(r) else r)(round(v * F, 1))
for i in d['iles']:
    if i['id'] != ile: continue
    i['contour'] = [[num(x), num(z)] for x, z in i['contour']]
    i['reliefs'] = [[t, n, num(x), num(z), num(rx), num(rz)] for t, n, x, z, rx, rz in i['reliefs']]
    i['elements'] = [[t, n, num(x), num(z)] for t, n, x, z in i['elements']]
ecrire('outils/maquette-iles/iles.json', json.dumps(d, ensure_ascii=False, indent=1) + '\n')

# 2. Les bâtiments, les personnages, la place, le départ et les chemins (src/monde/ile-principale.ts).
s = lire('src/monde/ile-principale.ts')
a = s.index('export const BATIMENTS')
t = s[a:]
TXT = r"'(?:[^'\\]|\\.)*'"
t, n1 = re.subn(r"(maison\(" + TXT + ", " + TXT + r", (?:null|" + TXT + r"), )" + N + ", " + N + ",", lambda m: f'{m[1]}{f(m[2])}, {f(m[3])},', t)
t, n2 = re.subn(r"(perso\(" + TXT + ", " + TXT + ", )" + N + ", " + N + ",", lambda m: f'{m[1]}{f(m[2])}, {f(m[3])},', t)
t, n3 = re.subn(r'(export const PLACE = \{ x: )' + N + ', z: ' + N, lambda m: f'{m[1]}{f(m[2])}, z: {f(m[3])}', t)
t, n4 = re.subn(r'(export const DEPART: Position = \{ x: )' + N + ', z: ' + N, lambda m: f'{m[1]}{f(m[2])}, z: {f(m[3])}', t)
assert n3 == 1 and n4 == 1, (n3, n4)
c = t.index('export const CHEMINS')
t = t[:c] + paires(t[c:])
ecrire('src/monde/ile-principale.ts', s[:a] + t)

# 3. Les cachettes et les objets cachés posés sur cette île (src/moteur/config.ts).
s = lire('src/moteur/config.ts')
s, n5 = re.subn(r"(lieu: '" + ile + r"', x: )" + N + ', z: ' + N, lambda m: f'{m[1]}{f(m[2])}, z: {f(m[3])}', s)
ecrire('src/moteur/config.ts', s)
print(f'{ile} × {F} : {n1} bâtiments, {n2} personnages, {n5} cachettes et objets, côte, reliefs, chemins, place et départ.')
