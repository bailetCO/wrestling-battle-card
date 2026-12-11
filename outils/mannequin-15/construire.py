#!/usr/bin/env python3
"""Fabrique le mannequin neutre à 15 pièces (Corentin, 11/12/2026) : un personnage provisoire, articulé comme le
gabarit annoncé à la discussion locale (fil n° 244), en attendant ses vrais modèles.

  python3 outils/mannequin-15/construire.py        (depuis la racine du dépôt)

Écrit src/monde/modeles/mannequin-bleu.glb (le joueur) et mannequin-rouge.glb (Malik). Aucune dépendance.
Pièces (nœuds rigides, pivot sur l'articulation, rotations à zéro au repos, plier = tourner autour de X) :
  Hips > Body > Head, LeftArm > LeftForeArm > LeftHand, RightArm > RightForeArm > RightHand
  Hips > LeftLeg > LeftShin > LeftFoot, RightLeg > RightShin > RightFoot
Mesures du gabarit : hanche-genou 0.42, genou-cheville 0.40, épaule-coude 0.28, coude-poignet 0.25, écart des hanches
0.18, écart des épaules 0.36, taille-cou 0.48 ; 1.70 de haut, pieds à l'origine, face vers +Z, gauche vers +X.
"""
import json, math, struct, sys

N = 10  # côtés d'un tube

def ellipsoide(c, r, n=N, m=6):
    P, I = [], []
    for i in range(m + 1):
        a = math.pi * i / m
        for k in range(n):
            b = 2 * math.pi * k / n
            d = (math.sin(a) * math.cos(b), math.cos(a), math.sin(a) * math.sin(b))
            P.append((c[0] + r[0] * d[0], c[1] + r[1] * d[1], c[2] + r[2] * d[2], d[0] / r[0], d[1] / r[1], d[2] / r[2]))
    for i in range(m):
        for k in range(n):
            a, b, c2, d2 = i * n + k, i * n + (k + 1) % n, (i + 1) * n + k, (i + 1) * n + (k + 1) % n
            I += [a, b, c2, b, d2, c2]
    return P, I

def membre(y0, y1, r0, r1, x=0.0, z=0.0, aplati=1.0):
    """Un tube vertical de y0 (haut) à y1 (bas), bouts arrondis : une boule à chaque articulation."""
    P, I, anneaux = [], [], []
    m = 3
    for i in range(m + 1):  # calotte du haut
        a = (math.pi / 2) * i / m
        anneaux.append((y0 + r0 * math.cos(a), r0 * math.sin(a), math.cos(a)))
    for i in range(m + 1):  # calotte du bas
        a = (math.pi / 2) * i / m
        anneaux.append((y1 - r1 * math.sin(a), r1 * math.cos(a), -math.sin(a)))
    for (y, r, ny) in anneaux:
        for k in range(N):
            b = 2 * math.pi * k / N
            h = math.sqrt(max(0.0, 1 - ny * ny))
            P.append((x + r * math.cos(b), y, z + r * math.sin(b) * aplati, h * math.cos(b), ny, h * math.sin(b)))
    for i in range(len(anneaux) - 1):
        for k in range(N):
            a, b, c, d = i * N + k, i * N + (k + 1) % N, (i + 1) * N + k, (i + 1) * N + (k + 1) % N
            I += [a, b, c, b, d, c]
    return P, I

def unir(*formes):
    P, I = [], []
    for p, i in formes:
        I += [k + len(P) for k in i]; P += p
    return P, I

def mannequin(tenue):
    PEAU, CHAUSSURE = 'peau', 'chaussure'
    pieces = []  # (nom, parent, pivot dans le monde, [(matière, forme)])
    def piece(nom, parent, pivot, *formes): pieces.append((nom, parent, pivot, formes))
    piece('Hips', None, (0, 0.95, 0), (tenue, ellipsoide((0, 0.95, 0), (0.155, 0.10, 0.105))))
    piece('Body', 'Hips', (0, 1.00, 0), (tenue, membre(1.36, 1.04, 0.125, 0.115, aplati=0.72)),
          (tenue, ellipsoide((0, 1.40, 0), (0.185, 0.075, 0.095))))
    piece('Head', 'Body', (0, 1.48, 0), (PEAU, membre(1.52, 1.45, 0.05, 0.05)), (PEAU, ellipsoide((0, 1.595, 0.005), (0.092, 0.105, 0.1))),
          (PEAU, ellipsoide((0, 1.585, 0.1), (0.016, 0.022, 0.02))))
    for cote, s in (('Left', 1), ('Right', -1)):
        x = 0.215 * s
        piece(cote + 'Arm', 'Body', (x, 1.42, 0), (PEAU, membre(1.42, 1.14, 0.052, 0.044, x)))
        piece(cote + 'ForeArm', cote + 'Arm', (x, 1.14, 0), (PEAU, membre(1.14, 0.89, 0.044, 0.035, x)))
        piece(cote + 'Hand', cote + 'ForeArm', (x, 0.89, 0), (PEAU, ellipsoide((x, 0.835, 0.005), (0.026, 0.062, 0.042))))
        x = 0.09 * s
        piece(cote + 'Leg', 'Hips', (x, 0.90, 0), (tenue, membre(0.90, 0.60, 0.078, 0.066, x)), (PEAU, membre(0.62, 0.48, 0.064, 0.058, x)))
        piece(cote + 'Shin', cote + 'Leg', (x, 0.48, 0), (PEAU, membre(0.48, 0.10, 0.058, 0.04, x)))
        piece(cote + 'Foot', cote + 'Shin', (x, 0.08, 0), (CHAUSSURE, ellipsoide((x, 0.045, 0.045), (0.048, 0.045, 0.115))),
              (CHAUSSURE, membre(0.14, 0.07, 0.046, 0.046, x)))
    return pieces

COULEURS = {'peau': (0.78, 0.6, 0.47), 'chaussure': (0.08, 0.08, 0.1), 'bleu': (0.05, 0.2, 0.62), 'rouge': (0.62, 0.05, 0.06)}

def glb(tenue):
    pieces = mannequin(tenue)
    matieres = sorted({m for p in pieces for m, _ in p[3]})
    binaire, vues, accesseurs, maillages, noeuds = bytearray(), [], [], [], []
    def vue(octets, cible):
        while len(binaire) % 4: binaire.append(0)
        vues.append({'buffer': 0, 'byteOffset': len(binaire), 'byteLength': len(octets), 'target': cible})
        binaire.extend(octets); return len(vues) - 1
    index = {p[0]: k for k, p in enumerate(pieces)}
    for nom, parent, pivot, formes in pieces:
        primitives = []
        for matiere in matieres:
            P, I = unir(*[f for m, f in formes if m == matiere])
            if not P: continue
            pos = [(p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]) for p in P]
            nor = []
            for p in P:
                l = math.sqrt(p[3] ** 2 + p[4] ** 2 + p[5] ** 2) or 1; nor.append((p[3] / l, p[4] / l, p[5] / l))
            a = len(accesseurs)
            accesseurs.append({'bufferView': vue(b''.join(struct.pack('<3f', *v) for v in pos), 34962), 'componentType': 5126, 'count': len(pos), 'type': 'VEC3',
                               'min': [min(v[k] for v in pos) for k in range(3)], 'max': [max(v[k] for v in pos) for k in range(3)]})
            accesseurs.append({'bufferView': vue(b''.join(struct.pack('<3f', *v) for v in nor), 34962), 'componentType': 5126, 'count': len(nor), 'type': 'VEC3'})
            accesseurs.append({'bufferView': vue(struct.pack(f'<{len(I)}H', *I), 34963), 'componentType': 5123, 'count': len(I), 'type': 'SCALAR'})
            primitives.append({'attributes': {'POSITION': a, 'NORMAL': a + 1}, 'indices': a + 2, 'material': matieres.index(matiere)})
        maillages.append({'name': nom + '_mesh', 'primitives': primitives})
        ancre = pieces[index[parent]][2] if parent else (0, 0, 0)
        noeuds.append({'name': nom, 'translation': [round(pivot[k] - ancre[k], 5) for k in range(3)], 'children': []})
    for k, (nom, parent, _, _) in enumerate(pieces):
        if parent: noeuds[index[parent]]['children'].append(k)
    for k, (nom, *_r) in enumerate(pieces):  # le maillage dans un nœud enfant : la pièce garde son articulation intacte
        noeuds.append({'name': nom + '_mesh', 'mesh': k}); noeuds[k]['children'].append(len(noeuds) - 1)
    while len(binaire) % 4: binaire.append(0)
    j = {'asset': {'version': '2.0', 'generator': 'WBC outils/mannequin-15'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': noeuds, 'meshes': maillages,
         'materials': [{'name': m, 'pbrMetallicRoughness': {'baseColorFactor': [*COULEURS[m], 1], 'roughnessFactor': 0.85, 'metallicFactor': 0}} for m in matieres],
         'accessors': accesseurs, 'bufferViews': vues, 'buffers': [{'byteLength': len(binaire)}]}
    texte = json.dumps(j, separators=(',', ':')).encode()
    texte += b' ' * (-len(texte) % 4)
    return struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(texte) + 8 + len(binaire)) + struct.pack('<I4s', len(texte), b'JSON') + texte + struct.pack('<I4s', len(binaire), b'BIN\0') + bytes(binaire)

if __name__ == '__main__':
    for tenue in ('bleu', 'rouge'):
        chemin = f'src/monde/modeles/mannequin-{tenue}.glb'
        octets = glb(tenue); open(chemin, 'wb').write(octets); print(chemin, len(octets), 'octets')
