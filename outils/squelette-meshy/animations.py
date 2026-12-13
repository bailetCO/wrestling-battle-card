#!/usr/bin/env python3
"""Traducteur d'animations : met des animations faites sur un squelette « Meshy » d'origine (os tournés au repos) au
format de notre gabarit (os sans rotation au repos, noms du gabarit), pour qu'elles se jouent sur TOUS les personnages
à squelette du jeu (ils ont tous le même gabarit après outils/squelette-meshy/convertir.py).

Principe : pour chaque os et chaque image, on calcule de combien l'os a tourné depuis son repos, dans le repère du
personnage ; c'est cette rotation-là qu'on réécrit pour le gabarit, où tous les os sont « droits » au repos.
Le bassin (Hips) garde aussi son petit déplacement (haut-bas, côté), écrit en fraction de la hauteur du bassin au
repos : le jeu le remet à la taille de chaque personnage.

Mode d'emploi :
  python3 outils/squelette-meshy/animations.py recu-animations.glb src/monde/animations/gabarit.glb
Le fichier reçu ne va pas dans le dépôt ; seul le fichier traduit y entre.
"""
import json, struct, sys
import numpy as np

# os du fichier reçu → os du gabarit (les autres gardent leur nom)
NOMS = {'Spine02': 'Body', 'LeftUpLeg': 'LeftLeg', 'LeftLeg': 'LeftShin', 'RightUpLeg': 'RightLeg', 'RightLeg': 'RightShin',
        'LeftToeBase': 'LeftToe', 'RightToeBase': 'RightToe'}


def qmul(a, b):
    x1, y1, z1, w1 = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    x2, y2, z2, w2 = b[..., 0], b[..., 1], b[..., 2], b[..., 3]
    return np.stack([w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
                     w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2], axis=-1)


def qinv(a):
    return a * np.array([-1, -1, -1, 1.0])


def lire(chemin):
    b = open(chemin, 'rb').read()
    n = struct.unpack_from('<I', b, 12)[0]
    j = json.loads(b[20:20 + n])
    debut = 20 + n
    taille = struct.unpack_from('<I', b, debut)[0]
    return j, b[debut + 8:debut + 8 + taille]


def accesseur(j, binaire, i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    assert a['componentType'] == 5126, 'flottants attendus'
    larg = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    d = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(binaire, dtype='<f4', count=a['count'] * larg, offset=d).reshape(a['count'], larg).astype(np.float64)


def convertir(source, sortie):
    j, binaire = lire(source)
    N = j['nodes']
    parent = {c: i for i, x in enumerate(N) for c in x.get('children', [])}
    ordre = []

    def descendre(i):
        ordre.append(i)
        for c in N[i].get('children', []):
            descendre(c)
    for i in range(len(N)):
        if i not in parent:
            descendre(i)
    repos = {i: np.array(N[i].get('rotation', [0, 0, 0, 1.0])) for i in range(len(N))}
    # la rotation de chaque os au repos, dans le repère du personnage
    monde_repos = {}
    for i in ordre:
        monde_repos[i] = qmul(monde_repos[parent[i]], repos[i]) if i in parent else repos[i]
    bassin = next(i for i, x in enumerate(N) if x.get('name') == 'Hips')
    place_bassin = np.array(N[bassin]['translation'])

    tampon = bytearray()
    vues, accesseurs, animations = [], [], []

    def ajouter(tableau, genre):
        t = np.ascontiguousarray(tableau, dtype='<f4')
        vues.append({'buffer': 0, 'byteOffset': len(tampon), 'byteLength': t.nbytes})
        a = {'bufferView': len(vues) - 1, 'componentType': 5126, 'count': len(t), 'type': genre}
        if genre == 'SCALAR':
            a['min'], a['max'] = [float(t.min())], [float(t.max())]
        accesseurs.append(a)
        tampon.extend(t.tobytes())
        return len(accesseurs) - 1

    # les os animés, dans au moins une animation : ce sont les nœuds du fichier de sortie
    animes = sorted({c['target']['node'] for a in j['animations'] for c in a['channels']}, key=ordre.index)
    rang = {n: k for k, n in enumerate(animes)}
    noeuds = [{'name': NOMS.get(N[n]['name'], N[n]['name'])} for n in animes]

    for anim in j['animations']:
        temps = None
        rot, pos = {}, None
        for c in anim['channels']:
            s = anim['samplers'][c['sampler']]
            t = accesseur(j, binaire, s['input'])[:, 0]
            assert temps is None or (len(t) == len(temps) and np.allclose(t, temps)), 'mêmes instants pour toutes les pistes'
            temps = t
            v = accesseur(j, binaire, s['output'])
            if c['target']['path'] == 'rotation':
                rot[c['target']['node']] = v / np.linalg.norm(v, axis=1, keepdims=True)
            elif c['target']['path'] == 'translation':
                assert c['target']['node'] == bassin, 'seul le bassin se déplace'
                pos = v
        n = len(temps)
        # la rotation de chaque os à chaque image, dans le repère du personnage, puis son écart au repos
        monde, ecart = {}, {}
        for i in ordre:
            local = rot.get(i, np.tile(repos[i], (n, 1)))
            monde[i] = qmul(monde[parent[i]], local) if i in parent else local
            ecart[i] = qmul(monde[i], qinv(np.tile(monde_repos[i], (n, 1))))
        instants = ajouter(temps.reshape(-1, 1), 'SCALAR')
        canaux, echantillons = [], []
        for i in animes:
            q = qmul(qinv(ecart[parent[i]]), ecart[i]) if i in parent else ecart[i]
            for k in range(1, n):  # même hémisphère d'une image à l'autre (pas de demi-tour à l'interpolation)
                if np.dot(q[k], q[k - 1]) < 0:
                    q[k] = -q[k]
            echantillons.append({'input': instants, 'output': ajouter(q, 'VEC4'), 'interpolation': 'LINEAR'})
            canaux.append({'sampler': len(echantillons) - 1, 'target': {'node': rang[i], 'path': 'rotation'}})
        if pos is not None:  # le déplacement du bassin, en fraction de sa hauteur au repos
            echantillons.append({'input': instants, 'output': ajouter((pos - place_bassin) / place_bassin[1], 'VEC3'), 'interpolation': 'LINEAR'})
            canaux.append({'sampler': len(echantillons) - 1, 'target': {'node': rang[bassin], 'path': 'translation'}})
        animations.append({'name': anim['name'], 'channels': canaux, 'samplers': echantillons})

    doc = {'asset': {'version': '2.0', 'generator': 'outils/squelette-meshy/animations.py'}, 'scene': 0,
           'scenes': [{'nodes': list(range(len(noeuds)))}], 'nodes': noeuds, 'animations': animations,
           'buffers': [{'byteLength': len(tampon)}], 'bufferViews': vues, 'accessors': accesseurs}
    texte = json.dumps(doc, separators=(',', ':')).encode()
    texte += b' ' * (-len(texte) % 4)
    tampon += b'\0' * (-len(tampon) % 4)
    total = 12 + 8 + len(texte) + 8 + len(tampon)
    with open(sortie, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(texte), 0x4E4F534A) + texte)
        f.write(struct.pack('<II', len(tampon), 0x004E4942) + bytes(tampon))
    print(f'{sortie} : {len(animations)} animations ({", ".join(a["name"] for a in animations)}), {len(noeuds)} os, {total} octets')


if __name__ == '__main__':
    convertir(sys.argv[1], sys.argv[2])
