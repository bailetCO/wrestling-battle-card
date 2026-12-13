"""Construit une page « Prompts 3D — <nom du lot> » (circuit 3D, voir lots/LISEZ-MOI.md) à publier en artifact.

Usage : python3 outils/pieces-a-joindre/construire-3d.py lots/3d-xxx.json DOSSIER_DE_SORTIE

Le lot : {"titre": "Prompts 3D — …", "intro": "…", "fiches": [{"id", "outil", "prompt", "pieces", "sortie", "attendu"}]}.
Une pièce est un chemin du dépôt, ou « branche:chemin » pour une image rangée sur une autre branche
(ex. « origin/generations-chrome:generations/monde-avatars/aventurier.png »), lue sans changer de branche.
Une pièce peut finir par « #k/n » : on ne garde que la k-ième de n bandes verticales égales de l'image (ex.
« …/resul-v2.png#1/4 » : la vue de face d'une fiche 4 vues), enregistrée en PNG sous le nom « resul-v2-vue1.png ».
Une vue seule, en pied et bien nette, guide mieux l'outil 3D qu'une planche de quatre personnages (10/12/2026).
Le dossier de sortie reçoit index.html (avec `const FICHES=[…];` sur une seule ligne) et img/.
"""
import html, io, json, os, subprocess, sys

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
STYLE = ('body{margin:0;padding:16px;background:#061127;color:#eef2f8;font:16px/1.45 system-ui,-apple-system,sans-serif}'
         'h1{font-size:22px;color:#e8b64c;margin:0 0 6px}article{background:#0e2a5a;border:1px solid #e8b64c;'
         'border-radius:14px;padding:12px;margin:12px 0}h2{font-size:17px;margin:0 0 6px;color:#f2a33a;word-break:break-all}'
         'p{margin:6px 0}img{height:120px;border-radius:8px;margin:4px 6px 0 0}small{color:#b9c4d8}')
SCRIPT = ("document.getElementById('liste').innerHTML = FICHES.map(function (f) { var e = function (s) { return "
          "String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }; return '<article><h2>' + e(f.id) + '</h2><p><small>"
          "Outil : ' + e(f.outil) + ' · Sortie : ' + e(f.sortie) + '</small></p><p>' + e(f.prompt) + '</p><p><small>Attendu : "
          "' + e(f.attendu) + '</small></p>' + f.pieces.map(function (p) { return '<img src=\"' + e(p) + '\" alt=\"\">'; })"
          ".join('') + '</article>'; }).join('');")


def decouper(nom, octets, bande):
    """La k-ième des n vues d'une planche (« k/n »), en PNG : (nouveau nom, octets).
    On cherche les personnages eux-mêmes (les colonnes qui ne sont pas du fond uni) pour ne couper ni une main ni un
    coude ; si on n'en trouve pas exactement n, on coupe en n bandes égales."""
    from PIL import Image, ImageChops
    k, n = (int(x) for x in bande.split('/'))
    assert 1 <= k <= n, f'bande invalide : {bande}'
    image = Image.open(io.BytesIO(octets)).convert('RGB')
    l, h = image.size
    ecart = ImageChops.difference(image, Image.new('RGB', image.size, image.getpixel((3, 3)))).convert('L').point(lambda v: 255 if v > 40 else 0)
    pleines = [ecart.crop((x, 0, x + 1, h)).getbbox() is not None for x in range(l)]
    blocs, debut = [], None
    for x in range(l + 1):
        if x < l and pleines[x]:
            debut = x if debut is None else debut
        elif debut is not None:
            if blocs and debut - blocs[-1][1] < l * 0.01:  # un trou minuscule : le même personnage
                blocs[-1][1] = x
            else:
                blocs.append([debut, x])
            debut = None
    blocs = [b for b in blocs if b[1] - b[0] > l * 0.04]  # une poussière n'est pas un personnage
    if len(blocs) == n:
        a, b = blocs[k - 1]
        avant = a - blocs[k - 2][1] if k > 1 else 2 * a  # le vide jusqu'au voisin (ou jusqu'au bord)
        apres = blocs[k][0] - b if k < n else 2 * (l - b)
        marge = round(l * 0.02)
        boite = (a - min(marge, avant // 2), 0, b + min(marge, apres // 2), h)
    else:
        boite = (round((k - 1) * l / n), 0, round(k * l / n), h)
    tampon = io.BytesIO()
    image.crop(boite).save(tampon, 'PNG')
    return f'{os.path.splitext(nom)[0]}-vue{k}.png', tampon.getvalue()


def construire(lot, sortie):
    os.makedirs(f'{sortie}/img', exist_ok=True)
    fiches, ids, ecrites = [], set(), {}
    for f in lot['fiches']:
        assert f['id'].startswith('3d-') and f['id'] not in ids, f"id invalide ou en double : {f['id']}"
        ids.add(f['id'])
        for champ in ('outil', 'prompt', 'sortie', 'attendu'):
            assert f.get(champ, '').strip(), f"{champ} vide : {f['id']}"
        pieces = []
        for chemin in f.get('pieces', []):
            chemin, _, bande = chemin.partition('#')
            nom = os.path.basename(chemin)
            if ':' in chemin:  # image d'une autre branche
                branche, fichier = chemin.split(':', 1)
                octets = subprocess.run(['git', '-C', RACINE, 'show', f'{branche}:{fichier}'], check=True, capture_output=True).stdout
            else:
                octets = open(os.path.join(RACINE, chemin), 'rb').read()
            if bande:  # une seule vue de la planche
                nom, octets = decouper(nom, octets, bande)
            # Deux images différentes du même nom (« neutre.webp » de deux personnages) : on ajoute le nom des dossiers.
            dossiers = os.path.dirname(chemin.split(':')[-1]).split('/')
            while ecrites.get(nom, octets) != octets:
                assert dossiers, f'deux images différentes pour {nom}'
                nom = f'{dossiers.pop()}-{nom}'
            ecrites[nom] = octets
            open(f'{sortie}/img/{nom}', 'wb').write(octets)
            pieces.append(f'img/{nom}')
        fiches.append({**f, 'pieces': pieces})
    t = html.escape(lot['titre'])
    page = (f'<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'
            f'<title>{t}</title>\n<meta name="claude:search" content="Liste de fiches de prompts pour fabriquer des modèles 3D du jeu Wrestling Battle Card : un prompt, ses images à joindre et le fichier attendu par fiche. Page lue par une session qui génère les modèles.">\n<style>{STYLE}</style></head>\n<body><h1>{t}</h1><p>{html.escape(lot.get("intro", ""))}</p><div id="liste"></div>\n'
            f'<script>\nconst FICHES={json.dumps(fiches, ensure_ascii=False)};\n{SCRIPT}\n</script></body></html>\n')
    open(f'{sortie}/index.html', 'w', encoding='utf-8').write(page)
    return len(fiches)


if __name__ == '__main__':
    n = construire(json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2])
    print(f'ok : {n} fiches dans {sys.argv[2]}/index.html')
