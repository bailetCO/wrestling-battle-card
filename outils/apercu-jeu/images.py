"""Images du jeu pour l'aperçu d'essai : allégées (540 px de large au plus, WebP qualité 62) et rangées dans quelques
gros fichiers « paquets » (outils/apercu-jeu/dist/p-*.txt, en base64) avec leur table (packs.json), au lieu de 1 600 petits
fichiers à publier un par un. La page les relit avec outils/apercu-jeu/paquets.ts."""
import base64, io, json, os
from PIL import Image
SRC, DST, LARGEUR = 'public', 'outils/apercu-jeu/dist', 540
TYPES = {'.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg'}

def groupe(rel):
    haut = rel.split('/')[0]
    parts = rel.split('/')
    if haut == 'ui': return 'ui-icones' if parts[1] == 'icones' else 'ui-combat' if parts[1] in ('combat', 'chargement', 'evenements') else 'ui'
    if haut == 'createurs': return 'createurs-' + ('a' if parts[1] < 'd' else 'b' if parts[1] < 'n' else 'c')
    if haut == 'lutteurs': return 'lutteurs-' + parts[1]
    return 'divers'

paquets, table = {}, {}
for dossier, _, fichiers in sorted(os.walk(SRC)):
    for f in sorted(fichiers):
        ext = os.path.splitext(f)[1].lower()
        rel = os.path.relpath(os.path.join(dossier, f), SRC).replace(os.sep, '/')
        if ext not in TYPES or rel.startswith('annonces/'):
            continue
        src = os.path.join(dossier, f)
        if ext == '.webp':
            im = Image.open(src)
            if im.width > LARGEUR:
                im = im.resize((LARGEUR, round(im.height * LARGEUR / im.width)))
            tampon = io.BytesIO(); im.save(tampon, 'WEBP', quality=62, method=4); octets = tampon.getvalue()
        else:
            octets = open(src, 'rb').read()
        g = groupe(rel)
        p = paquets.setdefault(g, bytearray())
        table[rel] = [g, len(p), len(octets), TYPES[ext]]
        p.extend(octets)
for g, p in paquets.items():
    open(f'{DST}/p-{g}.txt', 'wb').write(base64.b64encode(bytes(p)))  # texte (base64) : seul format accepté à la publication
    print(f'paquet {g} : {len(p) / 1e6:.1f} Mo')
json.dump(table, open(f'{DST}/packs.json', 'w'), separators=(',', ':'))
print(f'images : {len(table)} dans {len(paquets)} paquets')
