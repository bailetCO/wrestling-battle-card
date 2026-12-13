"""Construit la page « Maquettes des îles » (vues du dessus) à publier en artifact.

Usage : python3 outils/maquette-iles/construire.py DOSSIER_DE_SORTIE
Données : outils/maquette-iles/iles.json (x vers l'est, z vers le sud, en mètres du jeu).
  contour : les points de la côte, dans l'ordre ; reliefs : [type, nom, x, z, rayon x, rayon z]
  (colline : on y marche ; sommet : on le contourne) ; elements : [type, nom, x, z].
Ces données serviront ensuite de base au code des îles (forme, relief, places des bâtiments).
"""
import json, os, sys, html

ICI = os.path.dirname(os.path.abspath(__file__))
E = html.escape


def chemin(pts):
    """Courbe fermée et lisse (Catmull-Rom) passant par tous les points."""
    n, d = len(pts), ''
    for i in range(n):
        p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        if i == 0: d += f'M{p1[0]:.1f},{p1[1]:.1f}'
        d += f' C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
    return d + ' Z'


COULEUR = {'bat': '#E5394A', 'perso': '#F2A33A', 'pont': '#8a5a2b', 'quai': '#5fb0ff', 'objet': '#E8B64C', 'avenir': '#9aa3b5'}


def svg(ile):
    pts = ile['contour']
    xs, zs = [p[0] for p in pts], [p[1] for p in pts]
    m = 9
    x0, z0, w, h = min(xs) - m, min(zs) - m, max(xs) - min(xs) + 2 * m, max(zs) - min(zs) + 2 * m
    d, o = chemin(pts), []
    o.append(f'<svg viewBox="{x0} {z0} {w} {h}" role="img" aria-label="{E(ile["nom"])}, vue du dessus">')
    o.append(f'<rect x="{x0}" y="{z0}" width="{w}" height="{h}" fill="#1f7f8f"/>')
    o.append(f'<path d="{d}" fill="none" stroke="#7fd3dc" stroke-width="5" stroke-linejoin="round" opacity=".45"/>')  # lagon
    o.append(f'<path d="{d}" fill="#e9d29a" stroke="#f6e7bd" stroke-width="1.6" stroke-linejoin="round"/>')  # plage
    o.append(f'<clipPath id="c-{ile["id"]}"><path d="{d}"/></clipPath><g clip-path="url(#c-{ile["id"]})">')
    o.append(f'<path d="{d}" fill="#4f9a57" stroke="#e9d29a" stroke-width="3.4" stroke-linejoin="round"/>')  # herbe, liseré de sable
    for t, nom, x, z, rx, rz in ile['reliefs']:
        if t == 'colline':
            o.append(f'<ellipse cx="{x}" cy="{z}" rx="{rx}" ry="{rz}" fill="#3f8448"/><ellipse cx="{x}" cy="{z}" rx="{rx*.6:.1f}" ry="{rz*.6:.1f}" fill="#377a41"/>')
        else:
            o.append(f'<ellipse cx="{x}" cy="{z}" rx="{rx}" ry="{rz}" fill="#7b6a58" stroke="#4d4136" stroke-width=".5"/><ellipse cx="{x}" cy="{z}" rx="{rx*.62:.1f}" ry="{rz*.62:.1f}" fill="#93826e"/><ellipse cx="{x}" cy="{z}" rx="{rx*.28:.1f}" ry="{rz*.28:.1f}" fill="#c9bca8"/>')
    o.append('</g>')
    for t, nom, x, z, rx, rz in ile['reliefs']:
        if t == 'sommet': o.append(f'<text x="{x}" y="{z+.7}" class="t-s">▲</text>')
    for k, (t, nom, x, z) in enumerate(ile['elements'], 1):
        c = COULEUR[t]
        forme = (f'<rect x="{x-2.1}" y="{z-2.1}" width="4.2" height="4.2" rx=".7" fill="{c}" stroke="#061127" stroke-width=".5"' + (' stroke-dasharray="1 .8"' if t == 'avenir' else '') + '/>') if t in ('bat', 'avenir', 'pont', 'quai') \
            else f'<circle cx="{x}" cy="{z}" r="2.1" fill="{c}" stroke="#061127" stroke-width=".5"/>'
        o.append(forme + f'<text x="{x}" y="{z+1.05}" class="t-n">{k}</text>')
    o.append(f'<g transform="translate({x0+5},{z0+7})"><path d="M0,-4 L1.6,1 L0,0 L-1.6,1 Z" fill="#fff"/><text x="0" y="4.2" class="t-b">N</text></g>')
    o.append(f'<g transform="translate({x0+w-16},{z0+h-3})"><rect width="10" height=".8" fill="#fff"/><text x="5" y="-1" class="t-b">10 m</text></g>')
    o.append('</svg>')
    return ''.join(o)


NOMS = {'bat': 'Bâtiment', 'perso': 'Personnage', 'pont': 'Pont', 'quai': 'Quai', 'objet': 'Objet', 'avenir': 'À venir'}


def construire(sortie):
    D = json.load(open(f'{ICI}/iles.json', encoding='utf-8'))
    cartes = []
    for ile in D['iles']:
        liste = ''.join(f'<li><b style="background:{COULEUR[t]}">{k}</b> {E(nom)} <i>{NOMS[t]}</i></li>' for k, (t, nom, x, z) in enumerate(ile['elements'], 1))
        reliefs = ' · '.join(('▲ ' if t == 'sommet' else '● ') + E(nom) for t, nom, *_ in ile['reliefs'])
        cartes.append(f'''<section class="ile" data-id="{ile['id']}"><h2>{E(ile['nom'])}</h2><p class="modele">Modèle : {E(ile['modele'])}</p>
{svg(ile)}<p>{E(ile['texte'])}</p><p class="reliefs">{reliefs}</p><ol>{liste}</ol>
<label class="ok"><input type="checkbox" data-ok> Cette île me va</label>
<textarea data-note rows="3" placeholder="Ce que je veux changer (forme, relief, place d'un bâtiment…)"></textarea></section>''')
    page = open(f'{ICI}/page.tpl.html', encoding='utf-8').read()
    page = page.replace('/*TITRE*/', E(D['titre'])).replace('/*SOUSTITRE*/', E(D['soustitre'])).replace('/*CLE*/', D['cle']).replace('<!--ILES-->', '\n'.join(cartes))
    os.makedirs(sortie, exist_ok=True)
    open(f'{sortie}/index.html', 'w', encoding='utf-8').write(page)
    return len(cartes)


if __name__ == '__main__':
    print(f'ok : {construire(sys.argv[1])} îles dans {sys.argv[1]}/index.html')
