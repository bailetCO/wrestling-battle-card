// Compteur « joueurs qui ont testé la bêta 2.0 » (Corentin, 10/12/2026) : la partie réseau et mémoire du téléphone,
// sans affichage (affichage : ecrans/beta-testeurs.ts). Les règles sont dans src/moteur/beta-testeurs.ts ; le
// serveur recompte dans functions/src/communaute.ts.
//
// Rien n'attend jamais le serveur : le chiffre montré est le dernier connu sur le téléphone, et la fiche du joueur
// part en arrière-plan (elle survit au changement de page) ; si elle n'a pas pu partir (pas de réseau, serveur pas
// encore à jour), elle repartira à la prochaine ouverture du jeu.

import { aCompter, chiffreATransmettre, chiffreValide, lienAvecChiffre } from '../moteur/beta-testeurs';
import { FIREBASE, connexion, sessionActuelle } from './firebase';
import { adresseBeta } from './canal';

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const CLE_TOTAL = 'wbc-beta-testeurs'; // { total, maj } : dernier total lu sur le serveur
const CLE_COMPTE = 'wbc-beta-compte'; // { uid, le } : cet identifiant est compté (heure du téléphone)
const CLE_ATTENTE = 'wbc-beta-attente'; // « 1 » : fiche à déposer dès que possible
const CLE_FENETRE = 'wbc-beta-fenetre'; // « 1 » : la fenêtre d'explication a déjà été vue

const lire = <T>(cle: string): T | null => {
  try { return JSON.parse(localStorage.getItem(cle) ?? 'null') as T | null; } catch { return null; }
};
const garder = (cle: string, v: unknown) => {
  try { if (v === null) localStorage.removeItem(cle); else localStorage.setItem(cle, JSON.stringify(v)); } catch { /* navigation privée */ }
};

// Dernier total connu sur ce téléphone (null : jamais lu).
export function totalConnu(): { total: number; maj: number } | null {
  const t = lire<{ total?: unknown; maj?: unknown }>(CLE_TOTAL);
  const total = chiffreValide(t?.total);
  return total === null ? null : { total, maj: Number(t?.maj) || 0 };
}

const compte = () => lire<{ uid?: string; le?: number }>(CLE_COMPTE);
// Heure où l'identifiant de ce téléphone a été compté (0 : pas compté, ou autre identifiant).
function compteLe(): number {
  const c = compte(), uid = sessionActuelle()?.uid;
  return uid && c?.uid === uid ? Number(c.le) || 1 : 0;
}

// Le chiffre à montrer maintenant (null : rien de connu, aucun compteur), et l'adresse de la bêta avec ce chiffre.
export const chiffreBeta = (): number | null => chiffreATransmettre(totalConnu(), compteLe());
export const lienBeta = (adresse = adresseBeta()): string => lienAvecChiffre(adresse, chiffreBeta());

// La fenêtre d'explication : déjà vue sur ce téléphone ?
export const fenetreBetaVue = (): boolean => lire<string>(CLE_FENETRE) === '1';
export const noterFenetreBetaVue = () => garder(CLE_FENETRE, '1');

// Lit le total publié par le serveur (fiche publique reglages/communaute) et le garde sur le téléphone.
// Rend vrai si le chiffre connu a changé.
export async function lireTotalBeta(): Promise<boolean> {
  try {
    const avant = chiffreBeta();
    const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/reglages/communaute`);
    if (!r.ok) return false;
    const f = ((await r.json()) as { fields?: Record<string, { integerValue?: string; timestampValue?: string }> }).fields ?? {};
    const total = chiffreValide(f.testeursBeta?.integerValue);
    if (total === null) return false; // serveur pas encore à jour : on garde ce qu'on sait
    garder(CLE_TOTAL, { total, maj: Date.parse(f.maj?.timestampValue ?? '') || 0 });
    return chiffreBeta() !== avant;
  } catch { return false; /* hors ligne : on garde le dernier chiffre connu */ }
}

// Dépose la fiche de ce téléphone (une seule fois : « exists: false » ; l'heure est celle du serveur ; « compte »
// dit si c'est un vrai compte, et les règles du serveur le vérifient). Personne n'attend la réponse pour ouvrir la
// démo : keepalive laisse la demande finir après le changement de page.
async function deposerFiche(): Promise<void> {
  try {
    const s = await connexion();
    if (compte()?.uid === s.uid && lire<string>(CLE_ATTENTE) !== '1') return;
    const entete = { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` };
    const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:commit`, {
      method: 'POST', keepalive: true, headers: entete,
      body: JSON.stringify({ writes: [{
        update: { name: `${DOCS}/betaTesteurs/${s.uid}`, fields: { compte: { booleanValue: !!s.compte } } },
        currentDocument: { exists: false },
        updateTransforms: [{ fieldPath: 'cree', setToServerValue: 'REQUEST_TIME' }],
      }] }),
    });
    // Accepté : c'est fait. Refusé : soit la fiche existe déjà (compté depuis un autre téléphone), ce que le joueur
    // peut vérifier en relisant SA fiche ; soit le serveur n'est pas encore à jour : la fiche reste en attente et
    // repartira à la prochaine ouverture du jeu (une fois par ouverture).
    const fait = r.ok || (await fetch(`https://firestore.googleapis.com/v1/${DOCS}/betaTesteurs/${s.uid}`, { headers: entete })).ok;
    if (fait) { garder(CLE_COMPTE, { uid: s.uid, le: (compte()?.uid === s.uid && Number(compte()?.le)) || Date.now() }); garder(CLE_ATTENTE, null); }
  } catch { /* pas de réseau : la fiche reste en attente */ }
}

// Le joueur entre dans la bêta : s'il n'est pas encore compté, sa fiche part en arrière-plan. Ne bloque jamais.
export function compterEntreeBeta() {
  const uid = sessionActuelle()?.uid ?? null;
  if (!aCompter({ uid, compteUid: compte()?.uid ?? null })) return;
  garder(CLE_ATTENTE, '1');
  if (uid) garder(CLE_COMPTE, { uid, le: Date.now() }); // il se voit tout de suite dans le chiffre ; la fiche suit
  void deposerFiche();
}

// À l'ouverture du jeu : une fiche restée en attente repart.
export function reprendreFicheBeta() {
  if (lire<string>(CLE_ATTENTE) === '1') void deposerFiche();
}
