#!/usr/bin/env python3
"""Importe dans le jeu les illustrations exportées par WBC Studio (formats d'export 3.1 à 3.3).

Par défaut : SIMULATION (gratuite, n'écrit rien). Avec --ecrire, écrit les images WebP, le registre
et le fichier lu par le jeu, après avoir gardé un point de retour (--annuler le restaure).

Entrées acceptées (une ou plusieurs, mélangées) :
  - une livraison de délégation : WBC_<DELEGATION>_INTEGRATION_V<n>.zip (ou son dossier décompressé)
    avec manifeste_<DELEGATION>.json, 01_Exports/*.zip, 02_Registres_<DELEGATION>/*.csv ;
  - une archive de lutteur seule : <id>_<Nom>.zip (metadata.json + images) ;
  - un dossier contenant des archives de lutteurs.

Exemples (depuis le dossier du projet) :
  python3 outils/importer_studio.py WBC_RUSSIE_INTEGRATION_V1.zip --planche /tmp/planche.png
  python3 outils/importer_studio.py WBC_RUSSIE_INTEGRATION_V1.zip --ecrire --rapport /tmp/rapport.md
  python3 outils/importer_studio.py usa-7_Tucker_Holloway.zip --ecrire
  python3 outils/importer_studio.py --annuler            (revient avant la dernière écriture)

Réglages faits à la main : direction-artistique/studio/reglages.json
  - « noms » : écarts de nom voulus entre le studio et le jeu ;
  - « cadrages » : par identifiant, le visage de la présentation (x, y = centre, en part de la
    largeur et de la hauteur ; taille = côté du carré, en part du petit côté) et « scene »
    (position de l'image sur la carte, CSS) ;
  - « speciaux » : personnages hors collection importés comme personnages actifs (ex. darius),
    avec les niveaux de carte que le jeu affiche (« niveaux_jeu »).

Contrôles : empreintes (manifeste et métadonnées, quand elles existent), identifiant connu et
unique, personnages protégés refusés, rareté de départ identique, aucune image sous la rareté
de départ, scénarios = registre de répartition (s'il est fourni), formats, noms, images en double,
ressources manquantes, qualité de compression. Réexécutable : une image identique n'est pas
réécrite, un lutteur à jour n'est pas retouché ; des images différentes demandent --remplacer.
Jamais : renommer, toucher aux chiffres ou aux PNG originaux, copier une fiche REF.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import os
import re
import shutil
import sys
import tempfile
import zipfile
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

RACINE = Path(os.environ.get('WBC_RACINE', Path(__file__).resolve().parent.parent))
CONFIG = RACINE / 'src/moteur/config.ts'
REGISTRE = RACINE / 'direction-artistique/studio/registre-illustrations.json'
REGLAGES = RACINE / 'direction-artistique/studio/reglages.json'
GENERE = RACINE / 'src/page/illustrations-studio.ts'
PUBLIC = RACINE / 'public'
RETOURS = RACINE / '.importations'  # points de retour (non enregistrés dans le projet)

NIVEAUX = ['commune', 'rare', 'epique', 'legendaire', 'champion']
HUMEURS = ['neutre', 'content', 'malin', 'vaincu', 'vainqueur', 'arrogant', 'mefiant']
RARETES = {'commune': 'commune', 'rare': 'rare', 'epique': 'epique', 'épique': 'epique',
           'legendaire': 'legendaire', 'légendaire': 'legendaire', 'champion': 'champion'}
# Personnages terminés à la main : jamais touchés par l'importateur.
PROTEGES = {'cocoach', 'cocoach-rival', 'cocoach-test', 'perso-cocoach'}

HORIZONTAL, VERTICAL, CARRE = (1536, 1024), (1024, 1536), (1024, 1024)
# Sorties : (largeur, hauteur, qualité WebP). Proportions toujours gardées.
GRAND_H = (1152, 768, 85)     # carte ouverte, collection (horizontal)
GRAND_V = (1024, 1536, 85)    # carte d'un personnage actif (vertical, aussi en pleine illustration)
MINI_H = (600, 400, 82)       # présentation : mini-cartes, face-à-face, fin de combat
MINI_V = (400, 600, 82)
VISAGE = (200, 200, 90)       # visage et épaules : petites vignettes rondes ou carrées
EXPRESSION = (512, 512, 90)   # dialogues
CADRAGE_SCENE = '50% 25%'
VISAGE_DEFAUT = {'x': 0.5, 'y': 0.2, 'taille': 0.42}
SEUIL_QUALITE_DB = 32.0


class Rapport:
    def __init__(self):
        self.erreurs, self.alertes, self.infos = [], [], []

    def erreur(self, t): self.erreurs.append(t)
    def alerte(self, t): self.alertes.append(t)
    def info(self, t): self.infos.append(t)

    def lignes(self):
        return [f'[{n}] {t}' for n, l in (('INFO', self.infos), ('ALERTE', self.alertes), ('ERREUR', self.erreurs)) for t in l]


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def lire_json(chemin: Path, defaut):
    return json.loads(chemin.read_text(encoding='utf-8')) if chemin.exists() else defaut


def lire_csv(chemin: Path) -> list[dict]:
    with open(chemin, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def rarete(texte) -> str | None:
    return RARETES.get(str(texte or '').strip().lower())


def dimensions(v) -> tuple[int, int] | None:
    """Les exports écrivent [1536, 1024] ou « 1536x1024 » selon la version."""
    if isinstance(v, (list, tuple)) and len(v) == 2:
        return int(v[0]), int(v[1])
    m = re.match(r'^\s*(\d+)\s*[x×]\s*(\d+)\s*$', str(v or ''))
    return (int(m.group(1)), int(m.group(2))) if m else None


def lutteurs_du_jeu() -> dict[str, dict]:
    """Identifiant -> nom, nation et rareté, lus dans config.ts (lignes des 120 lutteurs)."""
    texte = CONFIG.read_text(encoding='utf-8')
    debut = texte.index('const LIGNES: Ligne[] = [')
    fin = texte.index('];', debut)
    res: dict[str, dict] = {}
    motif = re.compile(r"^\s*\['([^']+)',\s*'((?:[^'\\]|\\.)*)',\s*'(?:[^'\\]|\\.)*',\s*'([^']+)',.*?'(commune|rare|epique|legendaire)'", re.M)
    for m in motif.finditer(texte[debut:fin]):
        if m.group(1) in res:
            raise SystemExit(f'Identifiant en double dans config.ts : {m.group(1)}')
        res[m.group(1)] = {'nom': m.group(2).replace("\\'", "'"), 'nation': m.group(3), 'rarete': m.group(4)}
    return res


# ---------------------------------------------------------------- lecture des entrées

class Export:
    """Une archive de lutteur : ses fichiers (chemins sans dossier de tête) et ses métadonnées."""

    def __init__(self, nom: str, data: bytes):
        self.nom, self.data = nom, data
        self.zip = zipfile.ZipFile(io.BytesIO(data))
        noms = [n for n in self.zip.namelist() if not n.endswith('/')]
        meta = [n for n in noms if n.split('/')[-1] == 'metadata.json']
        if len(meta) != 1:
            raise ValueError(f'il faut un seul metadata.json (trouvé {len(meta)})')
        self.prefixe = meta[0][: -len('metadata.json')]
        self.fichiers = {n[len(self.prefixe):]: n for n in noms if n.startswith(self.prefixe)}
        self.meta = json.loads(self.zip.read(meta[0]))

    def lire(self, chemin: str) -> bytes:
        return self.zip.read(self.fichiers[chemin])


class Livraison:
    def __init__(self):
        self.exports: list[Export] = []
        self.repartition: dict[str, dict] = {}
        self.profils: dict[str, dict] = {}


def lire_entrees(chemins: list[Path], rapport: Rapport) -> Livraison:
    liv = Livraison()

    def ajouter(nom: str, data: bytes, attendu=None):
        try:
            e = Export(nom, data)
        except (zipfile.BadZipFile, ValueError, KeyError, json.JSONDecodeError) as x:
            rapport.erreur(f'{nom} : archive illisible ({x}).')
            return
        if attendu and attendu.get('contenu') and set(attendu['contenu']) != set(e.fichiers):
            rapport.erreur(f'{nom} : contenu différent du manifeste ({sorted(set(attendu["contenu"]) ^ set(e.fichiers))}).')
        liv.exports.append(e)

    def dossier(d: Path):
        manifestes = list(d.glob('**/manifeste_*.json'))
        annoncees = set()
        for m in manifestes:
            man = json.loads(m.read_text(encoding='utf-8'))
            rapport.info(f'Livraison {man.get("delegation")} ({man.get("studio")}, version {man.get("version_livraison")}) : {len(man.get("archives", []))} archives.')
            ids = man.get('ids', [])
            if len(set(ids)) != len(ids):
                rapport.erreur(f'Identifiants en double dans {m.name}.')
            for a in man.get('archives', []):
                p = next(iter(d.glob(f'**/{a["fichier"]}')), None)
                if not p:
                    rapport.erreur(f'Archive annoncée mais absente : {a["fichier"]}')
                    continue
                annoncees.add(p.resolve())
                data = p.read_bytes()
                if a.get('sha256') and sha256(data) != a['sha256']:
                    rapport.erreur(f'Empreinte différente du manifeste : {a["fichier"]} (archive abîmée ou modifiée).')
                    continue
                ajouter(p.name, data, a)
        for f in d.glob('**/*repartition*.csv'):
            liv.repartition.update({r['id']: r for r in lire_csv(f)})
        for f in d.glob('**/*profils*.csv'):
            liv.profils.update({r['id']: r for r in lire_csv(f)})
        for p in sorted(d.glob('**/*.zip')):  # archives de lutteurs hors manifeste
            if p.resolve() not in annoncees:
                ajouter(p.name, p.read_bytes())

    tmp = Path(tempfile.mkdtemp(prefix='wbc-import-'))
    try:
        for c in chemins:
            if c.is_dir():
                dossier(c)
            elif c.is_file() and zipfile.is_zipfile(c):
                with zipfile.ZipFile(c) as z:
                    if any(n.split('/')[-1] == 'metadata.json' for n in z.namelist()):
                        ajouter(c.name, c.read_bytes())  # archive de lutteur seule
                    else:
                        d = tmp / c.stem
                        z.extractall(d)
                        dossier(d)
            else:
                rapport.erreur(f'{c} : ni dossier ni archive ZIP lisible.')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return liv


# ---------------------------------------------------------------- images

def qualite_db(source: Image.Image, webp: bytes) -> float:
    """Écart entre l'image réduite (sans compression) et sa version WebP, en dB. Au-dessus de ~35 dB,
    la différence ne se voit pas."""
    b = Image.open(io.BytesIO(webp)).convert('RGB')
    mse = sum(v * v for v in ImageStat.Stat(ImageChops.difference(source.convert('RGB'), b)).rms) / 3
    return 99.0 if mse == 0 else 10 * math.log10(255 * 255 / mse)


def encoder(im: Image.Image, fmt: tuple[int, int, int]) -> tuple[bytes, float]:
    l, h, q = fmt
    if im.size[0] * h != im.size[1] * l:
        raise ValueError(f'proportions {im.size} différentes de {l}×{h} : refus de déformer')
    petit = im.convert('RGB').resize((l, h), Image.LANCZOS)
    # Image trop abîmée par la compression (sous le seuil) : on recommence moins compressé (30/11/2026,
    # 55 images de l'intégration mondiale), jusqu'à la qualité 95 au plus.
    for qualite in [q] + [x for x in (90, 95) if x > q]:
        tampon = io.BytesIO()
        petit.save(tampon, 'WEBP', quality=qualite, method=6)
        db = qualite_db(petit, tampon.getvalue())
        if db >= SEUIL_QUALITE_DB:
            break
    return tampon.getvalue(), db


def carre_visage(im: Image.Image, v: dict) -> Image.Image:
    """Carré autour du visage (simple découpe, sans déformation), gardé dans l'image."""
    w, h = im.size
    s = min(round(v['taille'] * min(w, h)), w, h)
    g = min(max(round(v['x'] * w - s / 2), 0), w - s)
    t = min(max(round(v['y'] * h - s / 2), 0), h - s)
    return im.crop((g, t, g + s, t + s))


def cadrage_mini(v: dict, taille: tuple[int, int]) -> str:
    """Position de la présentation dans un cadre carré (object-position) pour garder le visage."""
    w, h = taille
    if w > h:
        return f"{round(min(max((v['x'] * w - h / 2) / (w - h), 0), 1) * 100)}% 0%"
    if h > w:
        return f"50% {round(min(max((v['y'] * h - w / 2) / (h - w), 0), 1) * 100)}%"
    return '50% 50%'


# ---------------------------------------------------------------- plan d'import

def preparer(e: Export, liv: Livraison, jeu: dict, registre: dict, reglages: dict, rapport: Rapport, remplacer: bool):
    """Contrôle une archive et prépare ses écritures. Renvoie None si elle est refusée ou laissée de côté."""
    meta = e.meta
    ident = str(meta.get('id', '')).strip()
    nom_studio = meta.get('nom', '?')
    if not ident:
        rapport.erreur(f'{e.nom} : pas d\'identifiant dans metadata.json.')
        return None
    if ident in PROTEGES or ident.startswith('champion-'):
        rapport.erreur(f'{ident} ({nom_studio}) : personnage protégé, l\'importateur ne le touche jamais.')
        return None
    speciaux = reglages.get('speciaux', {})
    profil = str(liv.profils.get(ident, {}).get('profil') or meta.get('profil') or ('actif' if meta.get('personnage_actif') else 'collection')).lower()
    special = ident in speciaux
    actif = special or profil.startswith('actif') or bool(meta.get('personnage_actif'))
    if actif and not special:
        if ident in jeu:
            rapport.alerte(f'{ident} ({nom_studio}) : lutteur de collection devenu personnage actif. Ce passage n\'est pas encore prévu dans le jeu : archive laissée de côté.')
        else:
            rapport.erreur(f'{ident} ({nom_studio}) : personnage actif inconnu. Le déclarer dans reglages.json > speciaux avant de l\'importer.')
        return None
    if not special and ident not in jeu:
        rapport.erreur(f'{ident} ({nom_studio}) : identifiant inconnu dans le jeu (aucune création automatique de lutteur).')
        return None

    # Empreintes des images, quand les métadonnées les donnent.
    attendus_sha, dims_meta = {}, {}
    for groupe in ('illustrations', 'cartes_finales'):
        for v in (meta.get(groupe) or {}).values():
            if isinstance(v, dict) and v.get('fichier'):
                attendus_sha[v['fichier']] = v.get('sha256')
                dims_meta[v['fichier']] = dimensions(v.get('dimensions'))
    if not any(attendus_sha.values()):
        rapport.alerte(f'{ident} : métadonnées sans liste d\'images ni empreintes : contrôle par le manifeste seulement.')

    def image(chemin: str, format_attendu):
        if chemin not in e.fichiers:
            rapport.erreur(f'{ident} : ressource manquante {chemin}.')
            return None, None
        data = e.lire(chemin)
        if attendus_sha.get(chemin) and attendus_sha[chemin] != sha256(data):
            rapport.erreur(f'{ident} : {chemin} ne correspond pas à son empreinte dans les métadonnées.')
            return None, None
        im = Image.open(io.BytesIO(data))
        im.load()
        if im.size != format_attendu:
            rapport.erreur(f'{ident} : {chemin} mesure {im.size[0]}×{im.size[1]}, attendu {format_attendu[0]}×{format_attendu[1]}.')
            return None, None
        if dims_meta.get(chemin) and dims_meta[chemin] != im.size:
            rapport.alerte(f'{ident} : {chemin} : dimensions notées {dims_meta[chemin]}, image {im.size}.')
        return im, sha256(data)

    cad = reglages.get('cadrages', {}).get(ident, {})
    v = {**VISAGE_DEFAUT, **cad.get('visage', {})}
    if 'visage' not in cad:
        rapport.alerte(f'{ident} : pas de cadrage visage réglé, cadrage par défaut (vérifier la planche).')
    scen = meta.get('scenarios') or {}
    sorties, sources, planche = [], {}, {}

    if special:
        conf = speciaux[ident]
        niveaux = conf.get('niveaux_jeu', ['champion'])
        dossier = conf.get('dossier', f'personnages/{ident}/')
        base = 'illustrations/' if any(k.startswith('illustrations/') for k in e.fichiers) else ''
        for n in niveaux:
            im, h = image(f'{base}{n}.png', VERTICAL)
            if im:
                sources[n] = {'fichier': f'{base}{n}.png', 'sha256': h, 'scenario': scen.get(n)}
                sorties.append((f'{n}.webp', im, GRAND_V))
                planche[n] = im
        ignores = [n for n in NIVEAUX if n not in niveaux and f'{base}{n}.png' in e.fichiers]
        if ignores:
            rapport.info(f'{ident} : illustrations {", ".join(ignores)} gardées au studio, pas dans le jeu (niveaux non affichés).')
        if any(k.startswith('cartes_finales/') for k in e.fichiers):
            rapport.info(f'{ident} : cartes finales à bandeau non utilisées (le jeu affiche lui-même la rareté).')
        im, h = image(f'{base}presentation.png', VERTICAL)
        if im:
            sources['presentation'] = {'fichier': f'{base}presentation.png', 'sha256': h, 'scenario': 'PRE'}
            sorties += [('presentation-mini.webp', im, MINI_V), ('visage.webp', carre_visage(im, v), VISAGE)]
            planche['presentation'] = im
        for hum in HUMEURS:
            im, h = image(f'expressions/{hum}.png', CARRE)
            if im:
                sources[f'expression-{hum}'] = {'fichier': f'expressions/{hum}.png', 'sha256': h, 'scenario': hum}
                sorties.append((f'expressions/{hum}.webp', im, EXPRESSION))
        entree = {'type': 'special', 'niveaux': niveaux, 'expressions': HUMEURS,
                  'cadrage': cad.get('scene', '50% 15%'), 'cadrage_vignette': cadrage_mini(v, VERTICAL)}
        nom_jeu = conf.get('nom', nom_studio)
        if nom_jeu != nom_studio:
            rapport.alerte(f'{ident} : nom « {nom_jeu} » dans le jeu, « {nom_studio} » au studio.')
    else:
        g = jeu[ident]
        dossier = f'lutteurs/{g["nation"]}/{ident}/'
        r_studio = rarete(meta.get('rarete_de_depart') or liv.repartition.get(ident, {}).get('rarete_de_depart'))
        if r_studio != g['rarete']:
            rapport.erreur(f'{ident} : rareté de départ {meta.get("rarete_de_depart")} au studio, {g["rarete"]} dans le jeu.')
            return None
        niveaux = NIVEAUX[NIVEAUX.index(r_studio):]
        rep = liv.repartition.get(ident)
        for n in NIVEAUX:
            code = scen.get(n)
            if n in niveaux and not code:
                rapport.alerte(f'{ident} : pas de scénario {n} noté dans les métadonnées.')
            if n not in niveaux and (code or f'{n}.png' in e.fichiers):
                rapport.erreur(f'{ident} : illustration {n} présente alors que la carte commence {r_studio} (interdit).')
            if rep is not None and (code or None) != (rep.get(f'design_{n}') or None):
                rapport.erreur(f'{ident} : scénario {n} = {code} (métadonnées) mais {rep.get(f"design_{n}") or None} (registre de répartition).')
        for n in niveaux + ['presentation']:
            im, h = image(f'{n}.png', HORIZONTAL)
            if not im:
                continue
            sources[n] = {'fichier': f'{n}.png', 'sha256': h, 'scenario': scen.get(n, 'PRE' if n == 'presentation' else None)}
            planche[n] = im
            if n == 'presentation':
                sorties += [('presentation-mini.webp', im, MINI_H), ('visage.webp', carre_visage(im, v), VISAGE)]
            else:
                sorties.append((f'{n}.webp', im, GRAND_H))
        entree = {'type': 'collection', 'niveaux': niveaux, 'rarete_de_depart': r_studio,
                  'cadrage': cad.get('scene', CADRAGE_SCENE), 'cadrage_vignette': cadrage_mini(v, HORIZONTAL)}
        nom_jeu = g['nom']
        ecart = reglages.get('noms', {}).get(ident)
        if ecart and (ecart.get('studio') != nom_studio or ecart.get('jeu') != nom_jeu):
            rapport.erreur(f'{ident} : écart de nom validé ({ecart.get("studio")} → {ecart.get("jeu")}) mais studio « {nom_studio} », jeu « {nom_jeu} ».')
        elif ecart:
            rapport.info(f'{ident} : « {nom_studio} » au studio, « {nom_jeu} » dans le jeu (écart validé).')
            entree['ecart_nom'] = ecart
        elif nom_studio != nom_jeu:
            rapport.alerte(f'{ident} : nom « {nom_jeu} » dans le jeu, « {nom_studio} » au studio (le script ne renomme pas).')
    if 'reference.png' in e.fichiers:
        rapport.info(f'{ident} : fiche REF reconnue, jamais copiée dans le jeu.')

    ecritures = []
    for nom, im, fmt in sorties:
        webp, db = encoder(im, fmt)
        if db < SEUIL_QUALITE_DB:
            rapport.alerte(f'{ident} : {nom} qualité {db:.1f} dB (sous {SEUIL_QUALITE_DB} dB), à vérifier à l\'œil.')
        ecritures.append((PUBLIC / dossier / nom, webp, fmt, db))
        if nom == 'visage.webp':
            planche['visage'] = Image.open(io.BytesIO(webp)).convert('RGB')

    groupe = 'speciaux' if special else 'lutteurs'
    ancienne = registre.get(groupe, {}).get(ident)
    memes_images = bool(ancienne) and {k: s['sha256'] for k, s in ancienne.get('sources', {}).items()} == {k: s['sha256'] for k, s in sources.items()}
    if ancienne and not memes_images and not remplacer:
        rapport.erreur(f'{ident} : déjà importé le {ancienne.get("date_import")} avec d\'autres images (ajouter --remplacer pour le refaire).')
        return None
    entree.update({
        'nom_studio': nom_studio, 'nom_jeu': nom_jeu, 'delegation': meta.get('delegation'),
        'version_studio': meta.get('version'), 'archive': e.nom, 'archive_sha256': sha256(e.data),
        'sources': sources, 'visage': v, 'dossier': dossier,
        'fichiers_jeu': {str(d.relative_to(PUBLIC / dossier)): len(w) for d, w, _, _ in ecritures},
        'date_import': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
    })
    if ancienne:
        for garde in ('notes', 'historique_noms'):
            if garde in ancienne:
                entree[garde] = ancienne[garde]
        if ancienne.get('nom_studio') != nom_studio:
            entree['historique_noms'] = entree.get('historique_noms', []) + [{'avant': ancienne.get('nom_studio'), 'apres': nom_studio, 'date': entree['date_import']}]
        if memes_images:
            entree['date_import'] = ancienne.get('date_import')
            cles = ('nom_studio', 'nom_jeu', 'archive_sha256', 'cadrage', 'cadrage_vignette', 'visage', 'fichiers_jeu', 'ecart_nom', 'niveaux')
            if all(ancienne.get(k) == entree.get(k) for k in cles) and all((PUBLIC / dossier / f).exists() for f in entree['fichiers_jeu']):
                rapport.info(f'{ident} : déjà à jour, rien à faire.')
                return {'id': ident, 'a_jour': True}
            rapport.info(f'{ident} : mêmes images que l\'import du {ancienne.get("date_import")} : mise à jour des informations seulement.')
    return {'id': ident, 'groupe': groupe, 'ecritures': ecritures, 'entree': entree, 'planche': planche, 'nom': nom_jeu}


# ---------------------------------------------------------------- écriture et retour arrière

def point_de_retour(plans: list[dict]) -> Path:
    dossier = RETOURS / datetime.now().strftime('%Y%m%d-%H%M%S-%f')
    dossier.mkdir(parents=True)
    contenu = {'fichiers': {}}
    for f in [REGISTRE, GENERE] + [PUBLIC / p['entree']['dossier'] for p in plans]:
        rel = str(f.relative_to(RACINE))
        if rel in contenu['fichiers']:
            continue
        if f.exists():
            cible = dossier / 'copie' / rel
            cible.parent.mkdir(parents=True, exist_ok=True)
            (shutil.copytree if f.is_dir() else shutil.copy2)(f, cible)
        contenu['fichiers'][rel] = f.exists()
    (dossier / 'retour.json').write_text(json.dumps(contenu, ensure_ascii=False, indent=2), encoding='utf-8')
    return dossier


def annuler() -> int:
    points = sorted(RETOURS.glob('*/retour.json')) if RETOURS.exists() else []
    if not points:
        print('Aucun point de retour : rien à annuler.')
        return 1
    dossier = points[-1].parent
    contenu = json.loads(points[-1].read_text(encoding='utf-8'))
    for rel, existait in contenu['fichiers'].items():
        f = RACINE / rel
        if f.is_dir():
            shutil.rmtree(f)
        elif f.exists():
            f.unlink()
        if existait:
            src = dossier / 'copie' / rel
            (shutil.copytree if src.is_dir() else shutil.copy2)(src, f)
    shutil.rmtree(dossier)
    print(f'Retour arrière fait : état d\'avant l\'écriture {dossier.name} restauré ({len(contenu["fichiers"])} éléments).')
    return 0


def ecrire(plans: list[dict], registre: dict) -> tuple[int, int]:
    ecrits = inchanges = 0
    for p in plans:
        dossier = PUBLIC / p['entree']['dossier']
        gardes = {str(d.relative_to(dossier)) for d, _, _, _ in p['ecritures']}
        if dossier.exists():  # images qui ne servent plus (remplacement)
            for f in dossier.rglob('*.webp'):
                if str(f.relative_to(dossier)) not in gardes:
                    f.unlink()
        for dest, webp, _, _ in p['ecritures']:
            if dest.exists() and dest.read_bytes() == webp:
                inchanges += 1
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(webp)
            ecrits += 1
        registre.setdefault(p['groupe'], {})[p['id']] = p['entree']
    registre['version'] = 2
    REGISTRE.parent.mkdir(parents=True, exist_ok=True)
    REGISTRE.write_text(json.dumps(registre, ensure_ascii=False, indent=2, sort_keys=True) + '\n', encoding='utf-8')
    generer_ts(registre)
    return ecrits, inchanges


def generer_ts(registre: dict):
    """Écrit le fichier lu par le jeu (src/page/illustrations-studio.ts), à partir du registre."""
    def ligne(i, e):
        niveaux = ', '.join(f"'{n}'" for n in e['niveaux'])
        return f"  '{i}': {{ dossier: '{e['dossier']}', niveaux: [{niveaux}], cadrage: '{e['cadrage']}', cadrageVignette: '{e['cadrage_vignette']}' }},"
    L = [
        '// FICHIER GÉNÉRÉ par outils/importer_studio.py : ne pas modifier à la main.',
        '// Réglages (cadrages, écarts de nom, personnages spéciaux) : direction-artistique/studio/reglages.json,',
        '// puis relancer le script avec --ecrire.',
        "import type { NiveauCarte } from '../moteur';",
        '',
        'export interface IllustrationsStudio {',
        '  dossier: string; // sous public/, sans la base du site',
        '  niveaux: NiveauCarte[]; // une image grand format par niveau affiché',
        '  cadrage: string; // carte ouverte (object-position CSS)',
        '  cadrageVignette: string; // présentation dans les cadres carrés (mini-cartes, face-à-face)',
        '}',
        '',
        '// Lutteurs de collection. Fichiers : <niveau>.webp, presentation-mini.webp, visage.webp.',
        'export const ILLUSTRATIONS_STUDIO: Record<string, IllustrationsStudio> = {',
        *[ligne(i, registre['lutteurs'][i]) for i in sorted(registre.get('lutteurs', {}))],
        '};',
        '',
        '// Personnages spéciaux hors collection (personnages actifs) : carte verticale (aussi en pleine',
        '// illustration), presentation-mini.webp, visage.webp et expressions/<humeur>.webp (dialogues).',
        'export const PERSONNAGES_STUDIO: Record<string, IllustrationsStudio> = {',
        *[ligne(i, registre['speciaux'][i]) for i in sorted(registre.get('speciaux', {}))],
        '};',
        '',
    ]
    GENERE.write_text('\n'.join(L), encoding='utf-8')


def faire_planche(plans: list[dict], chemin: Path):
    """Une ligne par personnage : le visage dans un rond, puis chaque image dans le cadre réel de la carte."""
    L, H = 330, 227
    img = Image.new('RGB', (180 + L * 6, len(plans) * (H + 30) + 10), (12, 28, 69))
    d = ImageDraw.Draw(img)
    for i, p in enumerate(plans):
        y = 10 + i * (H + 30)
        d.text((8, y + H + 6), f'{p["id"]} : {p["nom"]}', fill='white')
        if 'visage' in p['planche']:
            v = p['planche']['visage'].resize((156, 156), Image.LANCZOS)
            m = Image.new('L', (156, 156), 0)
            ImageDraw.Draw(m).ellipse((0, 0, 155, 155), fill=255)
            img.paste(v, (10, y + 30), m)
        x = 180
        for cible in ['presentation'] + p['entree']['niveaux']:
            src = p['planche'].get(cible)
            if src is None:
                continue
            w, h = src.size
            vh = round(w * 11 / 16)
            pos = 0.25 if cible == 'presentation' else float(p['entree']['cadrage'].split()[1].rstrip('%')) / 100
            top = round((h - vh) * pos)
            img.paste(src.crop((0, top, w, top + vh)).resize((L - 8, H - 8), Image.LANCZOS), (x, y))
            d.text((x + 4, y + H - 4), f'{cible} {p["entree"]["sources"][cible].get("scenario")}', fill='white')
            x += L
    img.save(chemin)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('entrees', type=Path, nargs='*', help='livraisons, archives de lutteurs ou dossiers')
    ap.add_argument('--ids', help='seulement ces identifiants (séparés par des virgules)')
    ap.add_argument('--ecrire', action='store_true', help='écrire vraiment (sinon : simulation)')
    ap.add_argument('--remplacer', action='store_true', help='autoriser de nouvelles images pour un personnage déjà importé')
    ap.add_argument('--planche', type=Path, help='planche de contrôle (visages et cartes) en PNG')
    ap.add_argument('--rapport', type=Path, help='rapport de conformité en Markdown')
    ap.add_argument('--annuler', action='store_true', help='revenir à l\'état d\'avant la dernière écriture')
    args = ap.parse_args(argv)
    if args.annuler:
        return annuler()
    if not args.entrees:
        ap.error('donner au moins une livraison ou une archive')

    rapport = Rapport()
    jeu = lutteurs_du_jeu()
    registre = lire_json(REGISTRE, {'version': 2, 'lutteurs': {}, 'speciaux': {}})
    registre.setdefault('lutteurs', {})
    registre.setdefault('speciaux', {})
    reglages = lire_json(REGLAGES, {'noms': {}, 'cadrages': {}, 'speciaux': {}})
    liv = lire_entrees(args.entrees, rapport)
    demandes = {x.strip() for x in args.ids.split(',')} if args.ids else None

    plans, a_jour, vus = [], [], {}
    for e in liv.exports:
        ident = e.meta.get('id')
        if demandes and ident not in demandes:
            continue
        if ident in vus:
            rapport.erreur(f'{ident} : présent dans deux archives ({vus[ident]} et {e.nom}).')
            continue
        vus[ident] = e.nom
        p = preparer(e, liv, jeu, registre, reglages, rapport, args.remplacer)
        if p and p.get('a_jour'):
            a_jour.append(p['id'])
        elif p:
            plans.append(p)
    for d in sorted(demandes or []):
        if d not in vus:
            rapport.erreur(f'« {d} » n\'est dans aucune des archives données.')
    # Une même image ne doit servir qu'une fois (entre personnages, niveaux et imports précédents).
    utilisees = {s['sha256']: (i, n) for g in ('lutteurs', 'speciaux') for i, e in registre[g].items()
                 if i not in {p['id'] for p in plans} for n, s in e.get('sources', {}).items()}
    for p in plans:
        for n, s in p['entree']['sources'].items():
            autre = utilisees.get(s['sha256'])
            if autre and autre != (p['id'], n):
                rapport.erreur(f'{p["id"]} : {s["fichier"]} est la même image que {autre[0]} / {autre[1]} (doublon).')
            utilisees[s['sha256']] = (p['id'], n)

    total = sum(len(w) for p in plans for _, w, _, _ in p['ecritures'])
    for p in plans:
        poids = sum(len(w) for _, w, _, _ in p['ecritures'])
        rapport.info(f'{p["id"]} ({p["nom"]}) : {len(p["ecritures"])} images WebP, {poids / 1024:.0f} Ko.')
        for dest, webp, fmt, db in p['ecritures']:
            rapport.info(f'   {dest.relative_to(RACINE)}  {fmt[0]}×{fmt[1]}  {len(webp) / 1024:.0f} Ko  qualité {db:.1f} dB')
    if plans:
        rapport.info(f'TOTAL : {len(plans)} personnage(s), {sum(len(p["ecritures"]) for p in plans)} images WebP, {total / 1048576:.2f} Mo.')
    if a_jour:
        rapport.info(f'Déjà à jour (rien à faire) : {", ".join(a_jour)}.')

    for ligne in rapport.lignes():
        print(ligne)
    if args.planche and plans:
        faire_planche(plans, args.planche)
        print(f'Planche de contrôle : {args.planche}')
    if rapport.erreurs:
        conclusion = f'{len(rapport.erreurs)} erreur(s) : rien n\'a été écrit.'
    elif not plans:
        conclusion = 'Rien à faire : tout est déjà à jour.'
    elif not args.ecrire:
        conclusion = f'SIMULATION : {len(plans)} personnage(s) prêt(s). Relancer avec --ecrire pour écrire.'
    else:
        retour = point_de_retour(plans)
        ecrits, inchanges = ecrire(plans, registre)
        conclusion = (f'ÉCRIT : {len(plans)} personnage(s), {ecrits} image(s) écrite(s), {inchanges} déjà identique(s). '
                      f'Point de retour : {retour.relative_to(RACINE)} (--annuler pour revenir).')
    print('\n' + conclusion)
    if args.rapport:
        args.rapport.write_text('# Rapport de conformité WBC Studio\n\n' + '\n'.join(f'- {l}' for l in rapport.lignes())
                                + f'\n\n**{conclusion}**\n', encoding='utf-8')
    return 1 if rapport.erreurs else 0


if __name__ == '__main__':
    sys.exit(main())
