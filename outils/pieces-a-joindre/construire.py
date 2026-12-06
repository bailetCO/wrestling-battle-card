"""Construit une page « Pièces à joindre » (prompts ChatGPT + images à joindre) à publier en artifact.

Usage : python3 outils/pieces-a-joindre/construire.py fiches.json DOSSIER_DE_SORTIE

fiches.json :
{
  "titre": "Pièces à joindre",
  "soustitre": "Collection Classique : les lutteurs qui restent à générer dans ChatGPT.",
  "cle": "wbc-pieces-fait",            # mémoire des cases « Fait » (garder la même pour une même page)
  "fiches": [
    {"id": "kazakhstan-5", "nom": "Nurlan Bekzaren", "groupe": "Kazakhstan",
     "quoi": "Épique, Légendaire, Champion du Monde, présentation",
     "prompt": "Tu vas créer ...",
     "note": "",                         # facultatif
     "pieces": [["Logo", "public/ui/logo.webp"],
                ["Présentation (visage)", "public/lutteurs/.../presentation-mini.webp"]]}
  ]
}
Les chemins des pièces partent de la racine du dépôt. Le dossier de sortie reçoit index.html et img/ :
publier index.html en artifact, avec les images de img/ comme fichiers joints.
"""
import json, os, shutil, sys

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ICI = os.path.dirname(os.path.abspath(__file__))


def construire(donnees, sortie):
    os.makedirs(f'{sortie}/img', exist_ok=True)
    fiches = []
    for f in donnees['fiches']:
        assert f.get('prompt', '').strip(), f"prompt vide : {f['id']}"
        assert f.get('pieces'), f"aucune pièce jointe : {f['id']}"
        pieces = []
        for nom, chemin in f['pieces']:
            src = os.path.join(RACINE, chemin)
            assert os.path.isfile(src), f"image introuvable : {chemin}"
            dest = chemin.replace('public/', '').replace('/', '-')
            shutil.copy(src, f'{sortie}/img/{dest}')
            pieces.append([nom, f'img/{dest}'])
        fiches.append({**f, 'pieces': pieces, 'note': f.get('note', '')})
    page = open(f'{ICI}/page.tpl.html', encoding='utf-8').read()
    page = (page.replace('/*TITRE*/', donnees['titre'])
                .replace('/*SOUSTITRE*/', donnees.get('soustitre', ''))
                .replace("/*CLE*/'wbc-pieces-fait'", json.dumps(donnees.get('cle', 'wbc-pieces-fait')))
                .replace('/*DATA*/[]', json.dumps(fiches, ensure_ascii=False)))
    open(f'{sortie}/index.html', 'w', encoding='utf-8').write(page)
    return len(fiches)


if __name__ == '__main__':
    n = construire(json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2])
    print(f'ok : {n} fiches dans {sys.argv[2]}/index.html')
