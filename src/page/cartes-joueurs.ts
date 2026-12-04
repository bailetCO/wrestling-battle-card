// Cartes Personnage collectionnables (Corentin, 04/12/2026), sans affichage.
// - Un joueur dont l'image stylisée est acceptée peut rendre sa carte collectionnable (case à cocher, décochée au
//   départ). Sa fiche publique cartesJoueurs/<uid> : { idCoach, pseudo, fiche, grade, actif, maj } (+ « autorise »,
//   posé par un administrateur pour un joueur de moins de 15 ans, après l'accord des parents).
// - Ses amis la reçoivent dans leur onglet Personnage, toujours à jour : le joueur réécrit sa fiche à chaque
//   changement (nation, actions, grade, pseudo). Décochée, ou image retirée : elle disparaît chez ses amis.
// - Les règles de sécurité (firebase/firestore.rules, match /cartesJoueurs) vérifient l'accord et le format.

import { FIREBASE, connexion } from './firebase';
import { enregistrerFiche, fichePersonnage, ID_PERSONNAGE, type FichePerso } from './personnage';
import { appliquerPhoto } from './photos-cartes';
import { PHOTOS_CARTES } from './portrait';
import { gradeDe, type Collection } from './collection';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const ID_COACH = /^[A-Za-z0-9]{6,40}$/;
// Identifiant de la carte d'un ami dans le jeu : série « personnage » (serieDe : préfixe « personnage- »).
export const PREFIXE_CARTE_AMI = 'personnage-j-';
export const idCarteAmi = (idCoach: string) => `${PREFIXE_CARTE_AMI}${idCoach}`;

export interface CarteJoueur { uid: string; idCoach: string; pseudo: string; fiche: FichePerso; grade: number }
export interface EtatMaCarte { actif: boolean; autorise: boolean }

type V = { stringValue?: string; integerValue?: string; booleanValue?: boolean; arrayValue?: { values?: { stringValue?: string }[] }; mapValue?: { fields?: Record<string, V> } };
const liste = (l: string[]) => ({ arrayValue: { values: l.map((x) => ({ stringValue: x })) } });

// Fiche Firestore → carte d'un joueur (null si elle est incomplète, inactive ou abîmée).
export function lireCarteJoueur(nom: string, f: Record<string, V> | undefined): CarteJoueur | null {
  if (!f || f.actif?.booleanValue !== true) return null;
  const uid = nom.split('/').pop() ?? '';
  const idCoach = f.idCoach?.stringValue ?? '';
  const pseudo = (f.pseudo?.stringValue ?? '').slice(0, 16);
  const ff = f.fiche?.mapValue?.fields;
  const textes = (v?: V) => (v?.arrayValue?.values ?? []).map((x) => x.stringValue ?? '').filter(Boolean);
  if (!uid || !ID_COACH.test(idCoach) || !pseudo || !ff?.s?.stringValue || !ff.n?.stringValue) return null;
  const grade = Math.min(5, Math.max(1, Math.floor(Number(f.grade?.integerValue ?? 1)) || 1));
  return { uid, idCoach, pseudo, grade, fiche: { s: ff.s.stringValue, n: ff.n.stringValue, a: textes(ff.a) as FichePerso['a'], d: textes(ff.d) as FichePerso['d'], no: pseudo } }; // vérifiée ensuite par defDepuisFiche
}

// Ma fiche à publier (null : pas de carte Personnage complète, ou pas d'identifiant de coach).
export function maFiche(c: Collection): { idCoach: string; pseudo: string; fiche: FichePerso; grade: number } | null {
  const fiche = fichePersonnage(c.personnage, c.coach);
  if (!fiche || !c.coach || !ID_COACH.test(c.idCoach)) return null;
  return { idCoach: c.idCoach, pseudo: c.coach.slice(0, 16), fiche: { ...fiche, no: c.coach.slice(0, 16) }, grade: gradeDe(c, ID_PERSONNAGE) };
}

// L'état de ma fiche (case cochée, autorisation de l'administrateur).
export async function lireMaCarte(): Promise<EtatMaCarte> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}/cartesJoueurs/${s.uid}`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (r.status === 404) return { actif: false, autorise: false };
  if (!r.ok) throw new Error(`Lecture refusée (${r.status})`);
  const f = ((await r.json()) as { fields?: Record<string, V> }).fields ?? {};
  return { actif: f.actif?.booleanValue === true, autorise: f.autorise?.booleanValue === true };
}

// Écrit ma fiche (sans toucher à « autorise », réservé à l'administrateur). Rend false si les règles refusent
// (moins de 15 ans sans autorisation, image pas encore acceptée).
const CLE = 'wbc-carte-joueur';
export async function ecrireMaCarte(c: Collection, actif: boolean): Promise<boolean> {
  const m = maFiche(c);
  if (!m) return false;
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:commit`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ writes: [{
      update: { name: `${RACINE}/cartesJoueurs/${s.uid}`, fields: {
        idCoach: { stringValue: m.idCoach }, pseudo: { stringValue: m.pseudo }, actif: { booleanValue: actif },
        grade: { integerValue: String(m.grade) },
        fiche: { mapValue: { fields: { s: { stringValue: m.fiche.s }, n: { stringValue: m.fiche.n }, a: liste(m.fiche.a), d: liste(m.fiche.d), no: { stringValue: m.fiche.no } } } },
      } },
      updateMask: { fieldPaths: ['idCoach', 'pseudo', 'actif', 'grade', 'fiche'] },
      updateTransforms: [{ fieldPath: 'maj', setToServerValue: 'REQUEST_TIME' }],
    }] }),
  });
  if (!r.ok) return false;
  try { localStorage.setItem(CLE, JSON.stringify({ uid: s.uid, actif, ...m })); } catch { /* navigation privée */ }
  return true;
}

// Garde ma carte à jour chez mes amis (appelé à l'accueil) : réécrite seulement si elle est collectionnable et
// qu'elle a changé depuis la dernière écriture de ce téléphone. Un échec ne gêne jamais le jeu.
export async function majMaCarte(c: Collection): Promise<void> {
  const m = maFiche(c);
  if (!m) return;
  let avant: ({ actif?: boolean } & Record<string, unknown>) | null = null;
  try { avant = JSON.parse(localStorage.getItem(CLE) ?? 'null'); } catch { /* navigation privée */ }
  if (!avant?.actif) return;
  const { uid: _u, actif: _a, ...ancienne } = avant;
  if (JSON.stringify(ancienne) === JSON.stringify(m)) return;
  try { await ecrireMaCarte(c, true); } catch { /* pas de réseau : on réessaiera */ }
}

// Les cartes collectionnables de mes amis (par paquets de 30 identifiants de coach, limite de Firestore).
export async function cartesDesAmis(idCoachs: string[]): Promise<CarteJoueur[]> {
  const ids = [...new Set(idCoachs.filter((x) => ID_COACH.test(x)))];
  if (!ids.length) return [];
  const s = await connexion();
  const res: CarteJoueur[] = [];
  for (let i = 0; i < ids.length; i += 30) {
    const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:runQuery`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'cartesJoueurs' }], where: { compositeFilter: { op: 'AND', filters: [
        { fieldFilter: { field: { fieldPath: 'idCoach' }, op: 'IN', value: { arrayValue: { values: ids.slice(i, i + 30).map((x) => ({ stringValue: x })) } } } },
        { fieldFilter: { field: { fieldPath: 'actif' }, op: 'EQUAL', value: { booleanValue: true } } },
      ] } } } }),
    });
    if (!r.ok) continue;
    for (const d of (await r.json()) as { document?: { name: string; fields?: Record<string, V> } }[]) {
      const cj = d.document ? lireCarteJoueur(d.document.name, d.document.fields) : null;
      if (cj && !res.some((x) => x.idCoach === cj.idCoach)) res.push(cj);
    }
  }
  return res;
}

// Administrateur : autorise (accord des parents) ou retire l'autorisation d'un joueur de moins de 15 ans.
export async function autoriserCarte(uid: string, autorise: boolean): Promise<void> {
  const s = await connexion();
  const fields: Record<string, unknown> = { autorise: { booleanValue: autorise } };
  const masque = ['autorise'];
  if (!autorise) { fields.actif = { booleanValue: false }; masque.push('actif'); }
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:commit`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ writes: [{ update: { name: `${RACINE}/cartesJoueurs/${uid}`, fields }, updateMask: { fieldPaths: masque } }] }),
  });
  if (!r.ok) throw new Error(`Refusé (${r.status})`);
}

// Les cartes de mes amis, prêtes à afficher dans l'onglet Personnage de la Collection (sans les ajouter à ma
// collection : vues seulement). Gardées seulement avec leur image stylisée (sinon la carte n'est plus collectionnable).
export interface CarteAmi { id: string; pseudo: string; grade: number }
export let CARTES_AMIS: CarteAmi[] = [];
let chargeLe = 0;
export async function chargerCartesAmis(idCoachs: string[], forcer = false): Promise<boolean> {
  if (!forcer && Date.now() - chargeLe < 60_000) return false;
  chargeLe = Date.now();
  const liste: CarteAmi[] = [];
  for (const cj of await cartesDesAmis(idCoachs)) {
    const id = idCarteAmi(cj.idCoach);
    if (!enregistrerFiche(cj.fiche, id, cj.grade)) continue;
    await appliquerPhoto(id, cj.uid).catch(() => false);
    if (PHOTOS_CARTES[id]?.pleine) liste.push({ id, pseudo: cj.pseudo, grade: cj.grade });
  }
  liste.sort((a, b) => a.pseudo.localeCompare(b.pseudo, 'fr'));
  const change = JSON.stringify(liste) !== JSON.stringify(CARTES_AMIS);
  CARTES_AMIS = liste;
  return change;
}
