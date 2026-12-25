// Photo du joueur sur sa carte Personnage (étape 1, 30/11/2026, demande de Corentin).
// - Seuls les joueurs connectés à un vrai compte (Google ou e-mail) peuvent envoyer une photo.
// - Une ou deux photos, envoyées telles quelles depuis le 02/12/2026 (ni filtre ni recadrage, seulement
//   réduites si elles sont très grandes) : Corentin les télécharge, les transforme en illustration et
//   dépose l'image stylisée (tableau de bord). C'est elle seule qui apparaît sur la carte.
// - Le joueur certifie que c'est lui, accepte qu'elle passe par ChatGPT et que l'illustration soit vue.
// - 18 ans et plus seulement depuis le 24/12/2026 (Corentin, mission conformité) : avant, « 15 ans ou plus, ou un parent est
//   d'accord ». Les photos d'avant n'ont pas `majeur` : le tableau de bord le signale.
// - La photo part « en attente » dans Firebase (photos/<joueur>) : Corentin l'accepte ou la refuse
//   (étape 2, tableau de bord). Tant qu'elle n'est pas acceptée, personne d'autre ne la voit et la
//   carte garde son illustration. Acceptée : une copie part dans photosPubliques/<joueur>, lisible par
//   tous les joueurs connectés. Refusée : les images sont effacées, avec un motif ; le joueur peut en
//   renvoyer une autre (un envoi par minute au plus).
// - Le joueur est prévenu une fois de la décision (fenêtre de Darius à l'ouverture du jeu).
// Le traitement de l'image (recadrage, allègement) est dans photos-image.ts (il a besoin du navigateur).

import { REGLES, type NiveauCarte } from '../moteur';
import { FIREBASE, connexion } from './firebase';

export type FormatPhoto = 'webp' | 'jpeg';
export type StatutPhoto = 'attente' | 'acceptee' | 'refusee';
export interface ImagePhoto { octets: Uint8Array; format: FormatPhoto }

export interface EnvoiPhoto {
  compte: boolean; // connecté à un vrai compte
  accord: boolean; // « c'est moi, j'accepte ChatGPT et que l'illustration soit vue »
  majeur: boolean; // « j'ai 18 ans ou plus »
  photo1: ImagePhoto | null; // 1re photo (profil)
  photo2?: ImagePhoto | null; // 2e photo, facultative (carte)
}

// Montré partout où l'on propose d'envoyer une photo.
export const TEXTE_MAJEURS = 'Pour le moment, l\'envoi d\'une photo est réservé aux joueurs de 18 ans et plus.';

// Ce qui empêche l'envoi (null : tout est bon). Les mêmes règles sont vérifiées par Firebase.
export function verifierEnvoi(e: EnvoiPhoto): string | null {
  const P = REGLES.photos.original;
  if (!e.compte) return 'Connecte-toi à ton compte (Mon compte) pour envoyer une photo.';
  if (!e.photo1) return 'Choisis une photo.';
  for (const i of [e.photo1, e.photo2]) {
    if (!i) continue;
    if (!i.octets.length) return 'Cette photo n\'a pas pu être lue. Essaie une autre photo.';
    if (i.octets.length > P.poidsMax) return 'Cette photo est trop lourde, même allégée. Essaie une autre photo.';
  }
  if (e.photo2 && e.photo2.format !== e.photo1.format) return 'Les deux photos doivent être du même format. Choisis-les à nouveau.';
  if (!e.majeur) return TEXTE_MAJEURS;
  if (!e.accord) return 'Coche la case : c\'est toi sur la photo et tu acceptes comment elle est utilisée.';
  return null;
}

// Taille d'une photo réduite pour l'envoi : le grand côté ramené à `cote` pixels au plus, sans recadrer.
export function tailleReduite(largeur: number, hauteur: number, cote: number): { l: number; h: number } {
  const k = Math.min(1, cote / Math.max(largeur, hauteur));
  return { l: Math.max(1, Math.round(largeur * k)), h: Math.max(1, Math.round(hauteur * k)) };
}

// La partie de l'image d'origine à garder pour obtenir le format voulu (largeur × hauteur cible) :
// toute la largeur ou toute la hauteur, centrée de côté, et plutôt en haut pour une photo en hauteur
// (REGLES.photos.cadrageVertical), pour garder la tête.
export function cadrage(largeur: number, hauteur: number, cibleL: number, cibleH: number, vertical = REGLES.photos.cadrageVertical) {
  const ratio = cibleL / cibleH;
  if (largeur / hauteur > ratio) {
    const sl = Math.round(hauteur * ratio);
    return { x: Math.round((largeur - sl) / 2), y: 0, l: sl, h: hauteur };
  }
  const sh = Math.round(largeur / ratio);
  return { x: 0, y: Math.round((hauteur - sh) * vertical), l: largeur, h: sh };
}

// ---------- Recadrage à la main (1er/12/2026, demande de Corentin) ----------
// Le joueur fait glisser sa photo derrière un cadre fixe (format de la carte) et peut l'agrandir.
// Tout se calcule à l'écran : cadre de cadreL × cadreH pixels, photo de imgL × imgH pixels, agrandie
// `zoom` fois au-delà de la taille qui couvre juste le cadre, et placée à (ox, oy) : position de son coin
// haut-gauche par rapport à celui du cadre (toujours ≤ 0 : la photo couvre tout le cadre).
export interface Placement { zoom: number; ox: number; oy: number }
export const ZOOM_MAX = 3;
export const echelle = (imgL: number, imgH: number, cadreL: number, cadreH: number, zoom: number) =>
  Math.max(cadreL / imgL, cadreH / imgH) * Math.min(ZOOM_MAX, Math.max(1, zoom));

// Garde la photo sur tout le cadre (pas de bord vide).
export function borner(imgL: number, imgH: number, cadreL: number, cadreH: number, p: Placement): Placement {
  const zoom = Math.min(ZOOM_MAX, Math.max(1, p.zoom));
  const e = echelle(imgL, imgH, cadreL, cadreH, zoom);
  const lim = (v: number, min: number) => Math.min(0, Math.max(min, v));
  return { zoom, ox: lim(p.ox, cadreL - imgL * e), oy: lim(p.oy, cadreH - imgH * e) };
}

// Placement de départ : le même que le cadrage automatique (centré de côté, plutôt le haut).
export function placementDepart(imgL: number, imgH: number, cadreL: number, cadreH: number): Placement {
  const z = cadrage(imgL, imgH, cadreL, cadreH);
  const e = echelle(imgL, imgH, cadreL, cadreH, 1);
  return borner(imgL, imgH, cadreL, cadreH, { zoom: 1, ox: -z.x * e, oy: -z.y * e });
}

// Partie de la photo d'origine (en pixels de la photo) qui est dans le cadre.
export function rectSource(imgL: number, imgH: number, cadreL: number, cadreH: number, p: Placement) {
  const b = borner(imgL, imgH, cadreL, cadreH, p);
  const e = echelle(imgL, imgH, cadreL, cadreH, b.zoom);
  return { x: Math.round(-b.ox / e) + 0, y: Math.round(-b.oy / e) + 0, l: Math.round(cadreL / e), h: Math.round(cadreH / e) }; // + 0 : pas de « -0 »
}

// ---------- Octets ↔ texte (base64), pour Firestore et l'affichage ----------

export function versBase64(o: Uint8Array): string {
  let s = '';
  for (let i = 0; i < o.length; i += 0x8000) s += String.fromCharCode(...o.subarray(i, i + 0x8000));
  return btoa(s);
}
export const adresseImage = (format: FormatPhoto, base64: string) => `data:image/${format === 'jpeg' ? 'jpeg' : 'webp'};base64,${base64}`;

// ---------- Firebase ----------

const DOC = () => `projects/${FIREBASE.projectId}/databases/(default)/documents/photos`;

export interface MaPhoto {
  statut: StatutPhoto;
  carte: string | null; // adresse de l'image (absente après un refus : effacée)
  presentation: string | null;
  envoye: number; // ms
  motif: string; // motif du refus
  verifie: number; // ms, 0 si pas encore vérifiée
  ancienne: boolean; // envoyée avant le 02/12/2026 (filtrée et recadrée à l'envoi), sans image stylisée depuis
  age15: boolean; // 15 ans ou plus déclaré à l'envoi (sinon : accord d'un parent)
}

// Motifs de refus proposés à l'administrateur (texte montré au joueur).
export const MOTIFS_REFUS = [
  'On ne voit pas bien le lutteur (photo floue, sombre ou trop loin).',
  'Ce n\'est pas une photo de lutte ou de compétition.',
  'Il y a une autre personne au premier plan.',
  'La photo contient un texte, un logo ou un geste non autorisé.',
] as const;

// Envoie la photo (remplace la précédente, toujours « en attente »). Rend null si c'est fait, sinon la raison.
export async function envoyerPhoto(e: EnvoiPhoto, pseudo: string): Promise<string | null> {
  const erreur = verifierEnvoi(e);
  if (erreur) return erreur;
  const s = await connexion();
  if (!s.compte) return verifierEnvoi({ ...e, compte: false });
  const champs: Record<string, unknown> = {
    uid: { stringValue: s.uid },
    photo1: { bytesValue: versBase64(e.photo1!.octets) },
    format: { stringValue: e.photo1!.format },
    statut: { stringValue: 'attente' },
    accord: { booleanValue: true },
    majeur: { booleanValue: true },
    age15: { booleanValue: true }, // lus par la carte collectionnable et les règles du serveur
    parent: { booleanValue: false },
    pseudo: { stringValue: (pseudo || 'Coach').slice(0, 16) },
  };
  if (e.photo2) champs.photo2 = { bytesValue: versBase64(e.photo2.octets) };
  const corps = { writes: [{ update: { name: `${DOC()}/${s.uid}`, fields: champs }, updateTransforms: [{ fieldPath: 'envoye', setToServerValue: 'REQUEST_TIME' }] }] };
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOC().replace(/\/photos$/, '')}:commit`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(corps),
  }).catch(() => null);
  if (!r) return 'Pas de connexion internet. Réessaie dans un moment.';
  if (r.ok) return null;
  // Refus de Firebase : le plus souvent, un envoi il y a moins d'une minute.
  return r.status === 403 ? `Attends ${REGLES.photos.delaiEnvoi} secondes entre deux envois, puis réessaie.` : 'L\'envoi n\'a pas marché. Réessaie dans un moment.';
}

// La photo envoyée par le joueur (n'importe quel statut), ou null s'il n'en a pas (ou pas de compte).
export async function lireMaPhoto(): Promise<MaPhoto | null> {
  const s = await connexion();
  if (!s.compte) return null;
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOC()}/${s.uid}`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Lecture refusée (${r.status})`);
  return lirePhoto(((await r.json()) as { fields?: Champs }).fields ?? {});
}

type Champs = Record<string, { stringValue?: string; bytesValue?: string; timestampValue?: string; booleanValue?: boolean }>;

// Traduit une fiche Firestore en photo lisible (null si elle est abîmée).
export function lirePhoto(f: Champs): MaPhoto | null {
  const format: FormatPhoto = f.format?.stringValue === 'jpeg' ? 'jpeg' : 'webp';
  const statut = f.statut?.stringValue;
  if (!(statut === 'attente' || statut === 'acceptee' || statut === 'refusee')) return null;
  // Photos d'avant le 02/12/2026 : carte et présentation déjà préparées ; depuis : photo1 et photo2 telles quelles.
  const carte = f.carte?.bytesValue ?? f.photo2?.bytesValue ?? f.photo1?.bytesValue;
  const presentation = f.carte?.bytesValue ? f.presentation?.bytesValue : f.photo2?.bytesValue ? f.photo1?.bytesValue : undefined;
  if (!carte && statut !== 'refusee') return null;
  return {
    statut,
    carte: carte ? adresseImage(format, carte) : null,
    presentation: presentation ? adresseImage(format, presentation) : null,
    envoye: Date.parse(f.envoye?.timestampValue ?? '') || 0,
    motif: f.motif?.stringValue ?? '',
    verifie: Date.parse(f.verifie?.timestampValue ?? '') || 0,
    ancienne: !f.photo1?.bytesValue && !!f.carte?.bytesValue && !f.stylisee?.timestampValue,
    age15: f.age15?.booleanValue === true,
  };
}

// ---------- Photo verrouillée après validation (1er/12/2026, choix de Corentin) ----------
// Une fois la photo acceptée, le joueur n'en envoie une nouvelle qu'après une montée de rareté de sa
// carte (grade plus haut que celui noté à l'acceptation). Après un refus, il peut toujours réessayer ;
// « Retirer ma photo » reste possible à tout moment.
export const photoVerrouillee = (gradeActuel: number, photoGrade: number) => photoGrade > 0 && gradeActuel <= photoGrade;

// Type de photo demandé par Darius selon la rareté de la carte : à l'entraînement pour Commune et Rare,
// en compétition pour Épique, Légendaire et Champion du Monde.
export const typePhoto = (niveau: NiveauCarte): 'entrainement' | 'competition' => (niveau === 'commune' || niveau === 'rare' ? 'entrainement' : 'competition');
export const TEXTE_TYPE_PHOTO = { entrainement: 'une photo de toi à l\'entraînement', competition: 'une photo de toi en compétition' } as const;

// ---------- Darius propose une nouvelle photo à chaque montée de rareté (étape 3) ----------
// Textes validés par Corentin le 30/11/2026. Montrés juste après le choix de la nouvelle action.
export const PROPOSITIONS_RARETE: Partial<Record<NiveauCarte, string>> = {
  rare: 'Mon premier vrai combat, j\'avais tellement le trac que j\'ai salué l\'arbitre au lieu de mon adversaire ! Toi, tu progresses vite. Une photo de toi à l\'entraînement pour fêter ça ?',
  epique: 'À ton âge, je m\'entraînais à 6 h du matin avant l\'école. Ce genre de travail paie, regarde ta carte ! Montre-moi le lutteur derrière : envoie une photo de toi en compétition.',
  legendaire: 'Ma première médaille internationale, je l\'ai gagnée sur une prise que je ratais toujours à l\'entraînement. Rien n\'est impossible ! Une photo de toi en compétition pour marquer le coup ?',
  champion: 'Champion du Monde ! J\'en ai eu les larmes aux yeux le jour où c\'est arrivé. Tu mérites ta plus belle photo de compétition sur cette carte : envoie-la-moi !',
};

// ---------- Nouveau style d'illustration (02/12/2026, demande de Corentin) ----------
// Les photos acceptées avant le 02/12/2026 ont été filtrées et réduites à l'envoi : trop petites pour en faire
// une belle illustration. Darius prévient une fois ces joueurs et leur demande de renvoyer leur photo
// (le verrou « nouvelle photo après une montée de rareté » est levé pour eux).
export const doitRenvoyer = (p: MaPhoto | null) => !!p && p.statut === 'acceptee' && p.ancienne;
const CLE_RENVOI = 'wbc-photo-renvoi-vu';
export const renvoiDejaDemande = () => { try { return localStorage.getItem(CLE_RENVOI) === '1'; } catch { return false; } };
export const noterRenvoiDemande = () => { try { localStorage.setItem(CLE_RENVOI, '1'); } catch { /* navigation privée */ } };
export const TEXTE_RENVOI = 'Grande nouvelle : les photos deviennent maintenant de vraies illustrations de carte, dessinées dans le style du jeu (en ce moment, le style Noël) ! Ta photo actuelle date d\'avant : renvoie-la-moi telle quelle, sans la recadrer, et on te prépare ton illustration. En attendant, ta carte garde ta photo actuelle.';

// ---------- Prévenir le joueur de la décision (une seule fois) ----------

const CLE_VUE = 'wbc-photo-vue';
const vue = () => { try { return Number(localStorage.getItem(CLE_VUE)) || 0; } catch { return 0; } };
export const noterDecisionVue = (p: MaPhoto) => { try { localStorage.setItem(CLE_VUE, String(p.verifie)); } catch { /* navigation privée */ } };
// La décision à annoncer : photo vérifiée (acceptée ou refusée) dont le joueur n'a pas encore été prévenu.
export const decisionAAnnoncer = (p: MaPhoto | null, dejaVue = vue()): MaPhoto | null =>
  p && p.statut !== 'attente' && p.verifie > dejaVue ? p : null;

// Retire la photo (en attente ou acceptée, et sa copie publique) : la carte reprend son illustration.
export async function retirerPhoto(): Promise<boolean> {
  const s = await connexion();
  if (!s.compte) return false;
  const r = await commit(s.jeton, [{ delete: `${DOC()}/${s.uid}` }, { delete: `${DOC()}Publiques/${s.uid}` }]).catch(() => null);
  return !!r?.ok;
}

const commit = (jeton: string, writes: unknown[]) => fetch(`https://firestore.googleapis.com/v1/${DOC().replace(/\/photos$/, '')}:commit`, {
  method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${jeton}` }, body: JSON.stringify({ writes }),
});

// ---------- Vérification par un administrateur (étape 2, tableau de bord) ----------

// Une photo vue par l'administrateur : en attente, ou déjà acceptée (pour y déposer l'image stylisée).
export interface PhotoAVerifier {
  uid: string; pseudo: string; majeur: boolean; age15: boolean; parent: boolean; envoye: number; verifie: number; format: FormatPhoto;
  statut: 'attente' | 'acceptee';
  images: string[]; // les photos à télécharger, en base64 (sans l'en-tête « data: ») : 1re puis 2e
  originales: boolean; // vrai : envoyées telles quelles (depuis le 02/12/2026) ; faux : ancienne version filtrée et recadrée
  stylisee: number; // ms : dernière image stylisée déposée par l'administrateur (0 : jamais)
}
export class PasAdminPhotos extends Error { constructor() { super('pas administrateur'); } }

export function lireAVerifier(f: Champs): PhotoAVerifier | null {
  const statut = f.statut?.stringValue;
  if (!(statut === 'attente' || statut === 'acceptee') || !f.uid?.stringValue) return null;
  const originales = !!f.photo1?.bytesValue;
  const images = (originales ? [f.photo1, f.photo2] : [f.carte, f.presentation]).flatMap((x) => (x?.bytesValue ? [x.bytesValue] : []));
  if (!images.length) return null;
  const date = (x?: { timestampValue?: string }) => Date.parse(x?.timestampValue ?? '') || 0;
  return {
    uid: f.uid.stringValue, pseudo: f.pseudo?.stringValue ?? '', majeur: f.majeur?.booleanValue === true, age15: f.age15?.booleanValue === true,
    parent: f.parent?.booleanValue === true, envoye: date(f.envoye), verifie: date(f.verifie), stylisee: date(f.stylisee),
    format: f.format?.stringValue === 'jpeg' ? 'jpeg' : 'webp', statut, images, originales,
  };
}

// Nom de fichier d'une photo téléchargée (« coach-photo-1.jpg ») : lettres simples, chiffres et tirets.
export function nomFichierPhoto(pseudo: string, n: number, format: FormatPhoto): string {
  const nom = pseudo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'joueur';
  return `${nom}-photo-${n}.${format === 'jpeg' ? 'jpg' : 'webp'}`;
}

// Les photos d'un statut : en attente (les plus anciennes d'abord), ou acceptées (sans image stylisée
// d'abord). PasAdminPhotos : ce compte n'a pas le droit.
export async function lirePhotosAdmin(statut: 'attente' | 'acceptee'): Promise<PhotoAVerifier[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOC().replace(/\/photos$/, '')}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'photos' }], where: { fieldFilter: { field: { fieldPath: 'statut' }, op: 'EQUAL', value: { stringValue: statut } } }, limit: statut === 'attente' ? 50 : 100 } }),
  });
  if (r.status === 403) throw new PasAdminPhotos();
  if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
  const liste = ((await r.json()) as { document?: { fields?: Champs } }[]).flatMap((x) => { const p = lireAVerifier(x.document?.fields ?? {}); return p ? [p] : []; });
  return trierPhotosAdmin(liste);
}
export const lirePhotosEnAttente = () => lirePhotosAdmin('attente');
export const trierPhotosAdmin = (l: PhotoAVerifier[]) => [...l].sort((a, b) => (a.statut === 'attente' ? a.envoye - b.envoye : Number(a.stylisee > 0) - Number(b.stylisee > 0) || b.verifie - a.verifie));

// Image stylisée déposée par l'administrateur (02/12/2026) : entière, sans recadrage ; elle couvre toute la
// carte (`pleine`), comme les cartes de la série Noël, et sert aussi pour les petits cadres.
export interface ImageStylisee { carte: ImagePhoto }
const champsPublics = (st: ImageStylisee) => ({ carte: { bytesValue: versBase64(st.carte.octets) }, format: { stringValue: st.carte.format }, pleine: { booleanValue: true } });

// Accepte une photo en attente avec son image stylisée : la photo passe « acceptée », l'image stylisée part
// dans photosPubliques (visible par tous). Sans image stylisée, rien n'est accepté.
export async function accepterPhoto(p: PhotoAVerifier, st: ImageStylisee): Promise<boolean> {
  const s = await connexion();
  const r = await commit(s.jeton, [
    { update: { name: `${DOC()}/${p.uid}`, fields: { statut: { stringValue: 'acceptee' } } }, updateMask: { fieldPaths: ['statut', 'motif'] }, currentDocument: { exists: true }, updateTransforms: [{ fieldPath: 'verifie', setToServerValue: 'REQUEST_TIME' }, { fieldPath: 'stylisee', setToServerValue: 'REQUEST_TIME' }] },
    { update: { name: `${DOC()}Publiques/${p.uid}`, fields: champsPublics(st) }, updateTransforms: [{ fieldPath: 'accepte', setToServerValue: 'REQUEST_TIME' }] },
  ]).catch(() => null);
  return !!r?.ok;
}

// Photo déjà acceptée : remplace l'image visible sur sa carte par une nouvelle image stylisée.
export async function deposerStylisee(p: PhotoAVerifier, st: ImageStylisee): Promise<boolean> {
  const s = await connexion();
  const r = await commit(s.jeton, [
    { transform: { document: `${DOC()}/${p.uid}`, fieldTransforms: [{ fieldPath: 'stylisee', setToServerValue: 'REQUEST_TIME' }] }, currentDocument: { exists: true } },
    { update: { name: `${DOC()}Publiques/${p.uid}`, fields: champsPublics(st) }, updateTransforms: [{ fieldPath: 'accepte', setToServerValue: 'REQUEST_TIME' }] },
  ]).catch(() => null);
  return !!r?.ok;
}

// Refuse avec un motif : les images sont effacées (le joueur peut en envoyer une autre).
export async function refuserPhoto(p: PhotoAVerifier, motif: string): Promise<boolean> {
  const s = await connexion();
  const r = await commit(s.jeton, [
    { update: { name: `${DOC()}/${p.uid}`, fields: { statut: { stringValue: 'refusee' }, motif: { stringValue: motif.slice(0, 120) } } }, updateMask: { fieldPaths: ['statut', 'motif', 'carte', 'presentation', 'photo1', 'photo2'] }, currentDocument: { exists: true }, updateTransforms: [{ fieldPath: 'verifie', setToServerValue: 'REQUEST_TIME' }] },
  ]).catch(() => null);
  return !!r?.ok;
}
