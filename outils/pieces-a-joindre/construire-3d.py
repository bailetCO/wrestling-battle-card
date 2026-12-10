"""Construit une page « Prompts 3D — <nom du lot> » (circuit 3D, voir lots/LISEZ-MOI.md) à publier en artifact.

Usage : python3 outils/pieces-a-joindre/construire-3d.py lots/3d-xxx.json DOSSIER_DE_SORTIE

Le lot : {"titre": "Prompts 3D — …", "intro": "…", "fiches": [{"id", "outil", "prompt", "pieces", "sortie", "attendu"}]}.
Une pièce est un chemin du dépôt, ou « branche:chemin » pour une image rangée sur une autre branche
(ex. « origin/generations-chrome:generations/monde-avatars/aventurier.png »), lue sans changer de branche.
Le dossier de sortie reçoit index.html (avec `const FICHES=[…];` sur une seule ligne) et img/.
"""
import html, json, os, shutil, subprocess, sys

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


def construire(lot, sortie):
    os.makedirs(f'{sortie}/img', exist_ok=True)
    fiches, ids = [], set()
    for f in lot['fiches']:
        assert f['id'].startswith('3d-') and f['id'] not in ids, f"id invalide ou en double : {f['id']}"
        ids.add(f['id'])
        for champ in ('outil', 'prompt', 'sortie', 'attendu'):
            assert f.get(champ, '').strip(), f"{champ} vide : {f['id']}"
        pieces = []
        for chemin in f.get('pieces', []):
            nom = os.path.basename(chemin)
            if ':' in chemin:  # image d'une autre branche
                branche, fichier = chemin.split(':', 1)
                octets = subprocess.run(['git', '-C', RACINE, 'show', f'{branche}:{fichier}'], check=True, capture_output=True).stdout
                open(f'{sortie}/img/{nom}', 'wb').write(octets)
            else:
                shutil.copy(os.path.join(RACINE, chemin), f'{sortie}/img/{nom}')
            pieces.append(f'img/{nom}')
        fiches.append({**f, 'pieces': pieces})
    t = html.escape(lot['titre'])
    page = (f'<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'
            f'<title>{t}</title>\n<style>{STYLE}</style></head>\n<body><h1>{t}</h1><p>{html.escape(lot.get("intro", ""))}</p><div id="liste"></div>\n'
            f'<script>\nconst FICHES={json.dumps(fiches, ensure_ascii=False)};\n{SCRIPT}\n</script></body></html>\n')
    open(f'{sortie}/index.html', 'w', encoding='utf-8').write(page)
    return len(fiches)


if __name__ == '__main__':
    n = construire(json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2])
    print(f'ok : {n} fiches dans {sys.argv[2]}/index.html')
