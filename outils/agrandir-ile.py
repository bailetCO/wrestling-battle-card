#!/usr/bin/env python3
"""Agrandit une île du monde ouvert : toutes ses places (côte, reliefs, bâtiments, personnages, chemins, cachettes)
sont multipliées par un facteur ; la taille des bâtiments et des personnages ne change pas (c'est ce qui les espace).

Usage (Corentin, 10/12/2026 : l'île principale, puis les six autres îles, passent en 1,5) :
    python3 outils/agrandir-ile.py ile 1.5
    python3 outils/agrandir-ile.py montagne 1.5      (ou competition, sociale, sable, lutteurs, evenement)

À lancer UNE fois par île : relancer multiplie encore. Ensuite : npm test, npm run test:monde, puis ajuster à la
main ce que les tests signalent (un chemin qui n'arrive plus devant une porte, un personnage trop près d'un arbre).

Ce que l'outil multiplie :
- la côte et les reliefs de l'île (src/monde/terrains.ts) et sa maquette (outils/maquette-iles/iles.json, sans
  toucher à la mise en forme du fichier) ; la hauteur d'un sommet (`haut`) ne change pas ;
- île principale : bâtiments, personnages, PLACE, DEPART et CHEMINS de src/monde/ile-principale.ts ;
- autres îles (src/monde/lieux.ts) : les chemins (CHEMINS_<ÎLE>), les `maison(...)`, `perso(...)`, `panneau(...)`,
  le `depart`, la `place`, les cinq places des lutteurs de la semaine, les comptoirs de l'île d'événement
  (PLACE_STAND) et le retrait du chemin en anneau de l'Île Montagne ;
- dans src/moteur/config.ts : les `lieu: '<île>', x, z` (cachettes, objets cachés, étals) et le tracé à la main du
  tour du Coureur de l'île, s'il y en a un (REGLES.monde.pnj.tour.circuits). Pour l'île principale, ce tracé a été
  agrandi à la main : l'outil n'y touche pas.
Ce qu'il ne touche pas : les ponts (des lieux à part), les salles, et les repères du robot de l'aperçu
(outils/apercu-jeu/essai.mjs), à mettre à l'échelle à la main.
"""
import re, sys
R = __file__.rsplit('/outils/', 1)[0] + '/'
ile, F = sys.argv[1], float(sys.argv[2])
AUTRES = ('montagne', 'competition', 'sociale', 'sable', 'lutteurs', 'evenement')
assert ile == 'ile' or ile in AUTRES, 'île inconnue : ile, ' + ', '.join(AUTRES)
N = r'(-?\d+(?:\.\d+)?)'
TXT = r"'(?:[^'\\]|\\.)*'"
def f(v):
    r = round(float(v) * F, 1)
    return str(int(r)) if r == int(r) else str(r)
def lire(p): return open(R + p, encoding='utf-8').read()
def ecrire(p, s): open(R + p, 'w', encoding='utf-8').write(s)
paires = lambda s: re.sub(r'\[' + N + r', ' + N + r'\]', lambda m: f'[{f(m[1])}, {f(m[2])}]', s)
xz = lambda prefixe, s: re.subn('(' + prefixe + r'\{ x: )' + N + ', z: ' + N, lambda m: f'{m[1]}{f(m[2])}, z: {f(m[3])}', s)
def bloc(s, debut, fin):
    """Les bornes [a, b[ du morceau de `s` qui commence à `debut` et finit à `fin` (compris)."""
    a = s.index(debut)
    return a, s.index(fin, a) + len(fin)

# 1. La côte et les reliefs (src/monde/terrains.ts) et la maquette (outils/maquette-iles/iles.json).
s = lire('src/monde/terrains.ts')
a, b = bloc(s, f'\n  {ile}: {{', '\n  },\n')
t = paires(s[a:b])
t = re.sub(r'x: ' + N + ', z: ' + N + ', rx: ' + N + ', rz: ' + N, lambda m: f'x: {f(m[1])}, z: {f(m[2])}, rx: {f(m[3])}, rz: {f(m[4])}', t)
ecrire('src/monde/terrains.ts', s[:a] + t + s[b:])
# La maquette : on ne réécrit que les nombres de l'île, le reste du fichier garde sa mise en forme (pas d'espaces).
s = lire('outils/maquette-iles/iles.json')
a = s.index(f'{{"id": "{ile}"')
b = s.find('{"id": "', a + 1)
b = len(s) if b < 0 else b
t = s[a:b]
c = t.index('"contour"')
t = t[:c] + re.sub(r'\[' + N + ',' + N + r'\]', lambda m: f'[{f(m[1])},{f(m[2])}]', t[c:])
t = re.sub(r'(\["[^"]*","[^"]*",)' + N + ',' + N + ',' + N + ',' + N + r'\]', lambda m: f'{m[1]}{f(m[2])},{f(m[3])},{f(m[4])},{f(m[5])}]', t)
t = re.sub(r'(\["[^"]*","[^"]*",)' + N + ',' + N + r'\]', lambda m: f'{m[1]}{f(m[2])},{f(m[3])}]', t)
ecrire('outils/maquette-iles/iles.json', s[:a] + t + s[b:])

n1 = n2 = 0
if ile == 'ile':
    # 2. Les bâtiments, les personnages, la place, le départ et les chemins (src/monde/ile-principale.ts).
    s = lire('src/monde/ile-principale.ts')
    a = s.index('export const BATIMENTS')
    t = s[a:]
    t, n1 = re.subn(r"(maison\(" + TXT + ", " + TXT + r", (?:null|" + TXT + r"), )" + N + ", " + N + ",", lambda m: f'{m[1]}{f(m[2])}, {f(m[3])},', t)
    t, n2 = re.subn(r"(perso\(" + TXT + ", " + TXT + ", )" + N + ", " + N + ",", lambda m: f'{m[1]}{f(m[2])}, {f(m[3])},', t)
    t, n3 = xz(r'export const PLACE = ', t)
    t, n4 = xz(r'export const DEPART: Position = ', t)
    assert n3 == 1 and n4 == 1, (n3, n4)
    c = t.index('export const CHEMINS')
    t = t[:c] + paires(t[c:])
    ecrire('src/monde/ile-principale.ts', s[:a] + t)
else:
    # 2. Les chemins, les bâtiments, les personnages, les panneaux, le départ et la place (src/monde/lieux.ts).
    s = lire('src/monde/lieux.ts')
    if ile == 'montagne':
        # Le chemin en anneau est calculé : c'est son retrait de la côte qui grandit ; puis le bout de chemin du pont.
        s, n = re.subn(r'(circuitTerrain\(TERRAINS\.montagne, \d+, )' + N + r'\)', lambda m: f'{m[1]}{f(m[2])})', s)
        assert n == 1, n
        a, b = bloc(s, 'const CHEMINS_MONTAGNE', ';\n')
    else:
        a, b = bloc(s, f'const CHEMINS_{ile.upper()}', '\n];\n')
    s = s[:a] + paires(s[a:b]) + s[b:]
    if ile == 'evenement':  # les comptoirs des stands
        a, b = bloc(s, 'const PLACE_STAND', '\n};\n')
        t, n = xz(r"'evenement-stand-[a-z]+': ", s[a:b])
        assert n == 3, n
        s = s[:a] + t + s[b:]
    a, b = bloc(s, f"\n  {ile}: {{ id: '{ile}'", '\n  ] },\n')
    t = s[a:b]
    t, n1 = re.subn(r"(maison\(" + TXT + ", " + TXT + r", (?:null|" + TXT + r"), )" + N + ", " + N + ",", lambda m: f'{m[1]}{f(m[2])}, {f(m[3])},', t)
    t, n2 = re.subn(r"(perso\(" + TXT + ", " + TXT + ", )" + N + ", " + N + ",", lambda m: f'{m[1]}{f(m[2])}, {f(m[3])},', t)
    t, n = re.subn(r"(panneau\(" + TXT + ", " + TXT + ", )" + N + ", " + N + ",", lambda m: f'{m[1]}{f(m[2])}, {f(m[3])},', t)
    n1 += n
    t, n = xz('depart: ', t)
    assert n == 1, n
    t, _ = xz('place: ', t)
    if ile == 'lutteurs':  # les cinq places des lutteurs de la semaine
        t, n = re.subn(r'\(\[(\[.*?\])\] as const\)', lambda m: '([' + paires(m[1]) + '] as const)', t)
        assert n == 1, n
        n2 += 5
    ecrire('src/monde/lieux.ts', s[:a] + t + s[b:])

# 3. Les cachettes, les objets cachés et les étals posés sur cette île, et le tour du Coureur tracé à la main
#    (src/moteur/config.ts).
s = lire('src/moteur/config.ts')
s, n5 = re.subn(r"(lieu: '" + ile + r"', x: )" + N + ', z: ' + N, lambda m: f'{m[1]}{f(m[2])}, z: {f(m[3])}', s)
tour = ''
if ile != 'ile':
    a = s.index('circuits: {')
    b = s.index('\n    //', s.index('\n          ile: [', a))  # la fin des tracés (la ligne suivante de même niveau)
    m = re.search(r'\n          ' + ile + r': \[.*?\]\],', s[a:b], re.S)
    if m:
        s = s[:a + m.start()] + paires(m[0]) + s[a + m.end():]
        tour = ', tour du Coureur'
ecrire('src/moteur/config.ts', s)
print(f'{ile} × {F} : {n1} bâtiments et objets, {n2} personnages, {n5} cachettes, objets cachés et étals{tour}, côte, reliefs, chemins, départ.')
