#!/usr/bin/env python3
"""Traducteur de squelette : met un personnage 3D livré par la discussion locale (squelette « Meshy » : os déjà tournés au
repos, noms différents) au format de notre gabarit à 15 pièces, pour que le jeu joue ses poses sans rien changer.

Ce que fait l'outil (la forme du personnage ne change pas, seule sa pose de repos et son squelette sont réécrits) :
  1. il renomme les os du gabarit (LeftUpLeg → LeftLeg, LeftLeg → LeftShin, Spine02 → Body…) ;
  2. il met le personnage dans la pose de repos de la référence (bras et jambes dans la même direction que le Cocoach) ;
  3. il réécrit chaque os sans rotation au repos (plier = tourner autour de X, comme le gabarit).

Mode d'emploi :
  python3 outils/squelette-meshy/convertir.py recu.glb sortie.glb [reference.glb]
  (référence par défaut : src/monde/modeles/cocoach.glb)
puis alléger, sans fusionner (sinon le squelette casse). Personnage important (650 Ko), forme entière :
  npx --yes @gltf-transform/cli@4 optimize sortie.glb src/monde/modeles/<nom>.glb --compress quantize \
    --texture-compress webp --texture-size 1024 --join false --flatten false --palette false --simplify false --instance false
  Personnage léger (300 Ko), vérifié sur les photos : --texture-size 512 --simplify true --simplify-ratio 0.4 --simplify-error 0.003
  (s'il dépasse encore : ratio 0.35, erreur 0.008, texture 448 ou 384).
Le fichier reçu ne va jamais dans le dépôt (trop lourd) : seul le fichier allégé y entre.
"""
import json, struct, sys
import numpy as np

# os du fichier reçu → pièce du gabarit
NOMS = {
    'Hips': 'Hips', 'Spine02': 'Body', 'Head': 'Head',
    'LeftArm': 'LeftArm', 'LeftForeArm': 'LeftForeArm', 'LeftHand': 'LeftHand',
    'RightArm': 'RightArm', 'RightForeArm': 'RightForeArm', 'RightHand': 'RightHand',
    'LeftUpLeg': 'LeftLeg', 'LeftLeg': 'LeftShin', 'LeftFoot': 'LeftFoot',
    'RightUpLeg': 'RightLeg', 'RightLeg': 'RightShin', 'RightFoot': 'RightFoot',
    'LeftToeBase': 'LeftToe', 'RightToeBase': 'RightToe',
}
# pièce → l'os suivant qui donne sa direction au repos (lue dans la référence)
SUITE = {'LeftArm': 'LeftForeArm', 'LeftForeArm': 'LeftHand', 'RightArm': 'RightForeArm', 'RightForeArm': 'RightHand',
         'LeftLeg': 'LeftShin', 'LeftShin': 'LeftFoot', 'LeftFoot': 'LeftToe',
         'RightLeg': 'RightShin', 'RightShin': 'RightFoot', 'RightFoot': 'RightToe'}
TYPES = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
NB = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def lire(chemin):
    d = open(chemin, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n])
    reste = d[20 + n:]
    binaire = bytearray(reste[8:8 + struct.unpack('<I', reste[:4])[0]]) if reste else bytearray()
    return j, binaire


def ecrire(chemin, j, binaire):
    t = json.dumps(j, separators=(',', ':')).encode()
    t += b' ' * (-len(t) % 4)
    binaire = bytes(binaire) + b'\0' * (-len(binaire) % 4)
    open(chemin, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(binaire)) + struct.pack('<II', len(t), 0x4E4F534A) + t
                             + struct.pack('<II', len(binaire), 0x004E4942) + binaire)


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def locale(n):
    m = np.eye(4)
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    m[:3, :3] = quat(n.get('rotation', [0, 0, 0, 1])) * np.array(n.get('scale', [1, 1, 1]))
    m[:3, 3] = n.get('translation', [0, 0, 0])
    return m


def arc(a, b):
    """La plus petite rotation qui amène la direction a sur la direction b."""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v, c = np.cross(a, b), float(a @ b)
    if np.linalg.norm(v) < 1e-9: return np.eye(3)
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


def tableau(j, binaire, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    assert 'byteStride' not in v or v['byteStride'] in (0, struct.calcsize(TYPES[a['componentType']]) * NB[a['type']]), 'données entrelacées : non géré'
    debut = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    t = np.frombuffer(binaire, dtype='<' + TYPES[a['componentType']], count=a['count'] * NB[a['type']], offset=debut)
    return t.reshape(a['count'], NB[a['type']]), debut


def convertir(entree, sortie, reference):
    j, binaire = lire(entree)
    assert not j.get('extensionsRequired'), 'fichier déjà compressé : partir du fichier reçu'
    assert len(j.get('skins', [])) == 1, 'un seul squelette attendu'
    noeuds = j['nodes']
    parent = {c: i for i, n in enumerate(noeuds) for c in n.get('children', [])}
    os_ = j['skins'][0]['joints']
    presents = {n.get('name') for n in noeuds}
    manquants = [a for a in NOMS if a not in presents]
    assert not manquants, f'os absents du fichier reçu : {manquants}'
    for i in os_:
        n = noeuds[i]
        if n.get('name') in NOMS: n['name'] = NOMS[n['name']]
    par_nom = {noeuds[i]['name']: i for i in os_}

    # Livraison Meshy 7 (Higgsfield, 13/12/2026) : l'armature est à l'échelle 0,01 (os en centimètres). L'échelle est
    # reportée dans les positions des os, pour que le nœud au-dessus du bassin soit neutre (les sommets sont déjà en mètres).
    haut = parent.get(par_nom['Hips'])
    if haut is not None and set(noeuds[haut]) & {'scale', 'rotation', 'translation', 'matrix'} == {'scale'}:
        s = noeuds[haut].pop('scale')
        assert max(s) - min(s) < 1e-6, 'échelle non uniforme au-dessus du bassin : non géré'
        pile = list(noeuds[haut].get('children', []))
        while pile:
            n = noeuds[pile.pop()]
            if 'translation' in n: n['translation'] = [float(x) * s[0] for x in n['translation']]
            pile += n.get('children', [])

    monde = {}
    def m(i):
        if i not in monde: monde[i] = (m(parent[i]) if i in parent else np.eye(4)) @ locale(noeuds[i])
        return monde[i]
    for i in range(len(noeuds)): m(i)
    racine = parent.get(par_nom['Hips'])
    assert racine is None or np.allclose(monde[racine], np.eye(4), atol=1e-6), 'le nœud au-dessus du bassin doit être sans transformation'

    # Directions de repos de la référence (ses os n'ont pas de rotation : la position d'un os est sa direction).
    jr, _ = lire(reference)
    ref = {n.get('name'): np.array(n.get('translation', [0, 0, 0]), float) for n in jr['nodes']}

    # Nouvelle pose de repos : chaque os tourne en bloc (rotation du monde) autour de son articulation.
    def rang(i):
        r = 0
        while i in parent: i = parent[i]; r += 1
        return r
    ordre = sorted(os_, key=rang)
    tourne, nouveau = {}, {}  # rotation cumulée et nouvelle matrice du monde de chaque os
    for i in ordre:
        p = parent.get(i)
        rp = tourne.get(p, np.eye(3))
        pos = monde[i][:3, 3]
        if p in nouveau: pos = nouveau[p][:3, 3] + rp @ (pos - monde[p][:3, 3])
        r = rp
        nom = noeuds[i]['name']
        if nom in SUITE:
            ici = rp @ (monde[par_nom[SUITE[nom]]][:3, 3] - monde[i][:3, 3])
            r = arc(ici, ref[SUITE[nom]]) @ rp
        tourne[i] = r
        n4 = np.eye(4); n4[:3, :3] = r @ monde[i][:3, :3]; n4[:3, 3] = pos
        nouveau[i] = n4

    # La peau suit : chaque point est déplacé par ses os (mêmes poids), puis devient la nouvelle forme de repos.
    for maillage in j['meshes']:
        for prim in maillage['primitives']:
            at = prim['attributes']
            pts, _ = tableau(j, binaire, at['POSITION'])
            art, _ = tableau(j, binaire, at['JOINTS_0'])
            pds, _ = tableau(j, binaire, at['WEIGHTS_0'])
            assert pds.dtype.kind == 'f' and pts.dtype.kind == 'f', 'positions et poids attendus en nombres à virgule'
            mats = np.stack([nouveau[i] @ np.linalg.inv(monde[i]) for i in os_])
            pds = pds / np.maximum(pds.sum(1, keepdims=True), 1e-9)
            mm = np.einsum('vk,vkij->vij', pds, mats[art.astype(int)])
            h = np.concatenate([pts, np.ones((len(pts), 1))], 1)
            neuf = np.einsum('vij,vj->vi', mm, h)[:, :3].astype('<f4')
            _, debut = tableau(j, binaire, at['POSITION']); binaire[debut:debut + neuf.nbytes] = neuf.tobytes()
            acc = j['accessors'][at['POSITION']]; acc['min'] = [float(x) for x in neuf.min(0)]; acc['max'] = [float(x) for x in neuf.max(0)]
            for cle in ('NORMAL', 'TANGENT'):
                if cle in at:
                    v, debut = tableau(j, binaire, at[cle]); v = v.astype(float)
                    d3 = np.einsum('vij,vj->vi', mm[:, :3, :3], v[:, :3]); d3 /= np.maximum(np.linalg.norm(d3, axis=1, keepdims=True), 1e-9)
                    v[:, :3] = d3; binaire[debut:debut + v.size * 4] = v.astype('<f4').tobytes()

    # Les os : plus de rotation au repos, seulement leur place par rapport à l'os qui les porte.
    inverses = np.zeros((len(os_), 16), '<f4')
    for k, i in enumerate(os_):
        n = noeuds[i]; p = parent.get(i)
        for cle in ('rotation', 'scale', 'matrix'): n.pop(cle, None)
        n['translation'] = [float(x) for x in (nouveau[i][:3, 3] - (nouveau[p][:3, 3] if p in nouveau else 0))]
        inv = np.eye(4); inv[:3, 3] = -nouveau[i][:3, 3]; inverses[k] = inv.T.reshape(16)
    _, debut = tableau(j, binaire, j['skins'][0]['inverseBindMatrices'])
    binaire[debut:debut + inverses.nbytes] = inverses.tobytes()
    j.pop('animations', None)
    ecrire(sortie, j, binaire)
    pieds = min(a['min'][1] for mesh in j['meshes'] for pr in mesh['primitives'] for a in [j['accessors'][pr['attributes']['POSITION']]])
    print(f'{sortie} : {len(os_)} os, pieds à y = {pieds:.3f}')


if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    convertir(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'src/monde/modeles/cocoach.glb')
