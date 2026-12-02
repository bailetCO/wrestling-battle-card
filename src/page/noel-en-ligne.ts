// Boutique de Noël ouverte ou non (02/12/2026) : Firestore reglages/noel = { boutique: bool }, lu par tous
// (sans connexion), changé par l'administrateur depuis le tableau de bord.

import { FIREBASE, connexion } from './firebase';

const DOC = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/reglages/noel`;
let memoire: Promise<boolean> | null = null;

export function boutiqueNoelOuverte(rafraichir = false): Promise<boolean> {
  if (!memoire || rafraichir) {
    memoire = fetch(DOC).then(async (r) => {
      if (!r.ok) return false;
      const d = (await r.json()) as { fields?: { boutique?: { booleanValue?: boolean } } };
      return d.fields?.boutique?.booleanValue === true;
    }).catch(() => { memoire = null; return false; });
  }
  return memoire;
}

// Administrateur : ouvre ou ferme la boutique de Noël.
export async function changerBoutiqueNoel(ouverte: boolean): Promise<void> {
  const s = await connexion();
  const r = await fetch(DOC, { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ fields: { boutique: { booleanValue: ouverte } } }) });
  if (!r.ok) throw new Error(`Changement refusé (${r.status})`);
  memoire = Promise.resolve(ouverte);
}
