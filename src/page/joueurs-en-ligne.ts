// Joueurs en ligne visibles (Corentin, 02/12/2026) : chaque joueur qui a un pseudo apparaît (par défaut) dans
// joueursEnLigne/<uid> = { idCoach, pseudo, niveau, vu }, réécrit avec la présence (toutes les 2 minutes).
// Il peut se cacher (Profil : « Apparaître dans la liste des joueurs en ligne ») : sa fiche est alors effacée.
// La liste (fenêtre Communauté) montre ceux vus ces dernières minutes, avec « Ajouter en ami ».

import { REGLES } from '../moteur';
import { pseudoAffichable } from '../../functions/src/clans-regles';
import { FIREBASE, connexion } from './firebase';
import { niveauCompte, type Collection } from './collection';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const API = `https://firestore.googleapis.com/v1/${RACINE}`;
export interface JoueurEnLigne { uid: string; idCoach: string; pseudo: string; niveau: number; vu: number }

const CLE = 'wbc-visible-en-ligne';
export const visibleEnLigne = () => { try { return localStorage.getItem(CLE) !== 'non'; } catch { return true; } };

// Ma fiche « en ligne » (à chaque présence) ; effacée si je me cache. Un échec ne gêne jamais le jeu.
// occupe (04/12/2026) : en combat ; mes amis ne peuvent alors pas m'inviter.
export async function signalerMaPresence(c: Collection, occupe = false) {
  if (!c.coach || !c.idCoach) return;
  try {
    const s = await connexion();
    const nom = `${RACINE}/joueursEnLigne/${s.uid}`;
    const write = visibleEnLigne()
      ? { update: { name: nom, fields: { idCoach: { stringValue: c.idCoach.slice(0, 40) }, pseudo: { stringValue: (pseudoAffichable(c.coach) || 'Coach').slice(0, 16) }, niveau: { integerValue: String(Math.min(999, niveauCompte(c))) }, occupe: { booleanValue: occupe } } }, updateTransforms: [{ fieldPath: 'vu', setToServerValue: 'REQUEST_TIME' }] }
      : { delete: nom };
    await fetch(`${API}:commit`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ writes: [write] }) });
  } catch { /* pas de réseau */ }
}

export async function changerVisibilite(c: Collection, visible: boolean) {
  try { if (visible) localStorage.removeItem(CLE); else localStorage.setItem(CLE, 'non'); } catch { /* navigation privée */ }
  await signalerMaPresence(c);
}

type V = { stringValue?: string; integerValue?: string; timestampValue?: string };
export function lireJoueur(nom: string, f: Record<string, V> | undefined): JoueurEnLigne | null {
  const pseudo = pseudoAffichable(f?.pseudo?.stringValue ?? '');
  const idCoach = f?.idCoach?.stringValue ?? '';
  if (!pseudo || !idCoach) return null;
  return { uid: nom.split('/').pop() ?? '', idCoach, pseudo, niveau: Math.max(1, Number(f?.niveau?.integerValue) || 1), vu: Date.parse(f?.vu?.timestampValue ?? '') || 0 };
}

// Les joueurs vus ces dernières minutes (sans moi), les plus récents d'abord ; liste vide sans réseau.
export async function lireJoueursEnLigne(maintenant = Date.now()): Promise<JoueurEnLigne[]> {
  try {
    const s = await connexion();
    const depuis = new Date(maintenant - REGLES.presence.actifMin * 60_000).toISOString();
    const r = await fetch(`${API}:runQuery`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'joueursEnLigne' }], where: { fieldFilter: { field: { fieldPath: 'vu' }, op: 'GREATER_THAN', value: { timestampValue: depuis } } }, limit: 100 } }),
    });
    if (!r.ok) return [];
    const l = ((await r.json()) as { document?: { name: string; fields?: Record<string, V> } }[]).flatMap((d) => {
      const j = d.document ? lireJoueur(d.document.name, d.document.fields) : null;
      return j && j.uid !== s.uid ? [j] : [];
    });
    return l.sort((a, b) => b.vu - a.vu);
  } catch { return []; }
}
