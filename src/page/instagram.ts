// Compte Instagram des cartes de personnes réelles (Corentin, 03/12/2026) : Firestore reglages/instagram =
// { liens: { <idCarte>: "https://www.instagram.com/<pseudo>" } }, lu par tous (sans connexion), changé par
// l'administrateur depuis le tableau de bord. Une carte sans lien n'a pas de bouton. Les pseudos ne sont
// jamais écrits dans le dépôt.

import { FIREBASE, connexion } from './firebase';

const DOC = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/reglages/instagram`;
let memoire: Promise<Record<string, string>> | null = null;

// Cartes de personnes réelles : la série Noël et les cartes Créateurs.
export const cartePersonneReelle = (id: string) => /^(noel|createur)-[a-z0-9-]+$/.test(id);

// Seule une adresse de profil Instagram est acceptée (pas de lien piégé). Renvoie l'adresse propre, ou null.
export function lienInstagramValide(texte: string): string | null {
  const t = texte.trim();
  const m = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/.exec(t) ?? /^@([A-Za-z0-9._]{1,30})$/.exec(t);
  return m ? `https://www.instagram.com/${m[1]}` : null;
}

export function lireLiensInstagram(rafraichir = false): Promise<Record<string, string>> {
  if (!memoire || rafraichir) {
    memoire = fetch(DOC).then(async (r) => {
      if (!r.ok) return {};
      const d = (await r.json()) as { fields?: { liens?: { mapValue?: { fields?: Record<string, { stringValue?: string }> } } } };
      const liens: Record<string, string> = {};
      for (const [id, v] of Object.entries(d.fields?.liens?.mapValue?.fields ?? {})) {
        const lien = lienInstagramValide(v.stringValue ?? '');
        if (cartePersonneReelle(id) && lien) liens[id] = lien;
      }
      return liens;
    }).catch(() => { memoire = null; return {}; });
  }
  return memoire;
}

// Administrateur : pose (lien) ou retire (null) le compte Instagram d'une carte.
export async function changerLienInstagram(id: string, lien: string | null): Promise<Record<string, string>> {
  if (!cartePersonneReelle(id)) throw new Error('Cette carte n\'est pas celle d\'une personne réelle.');
  const propre = lien === null ? null : lienInstagramValide(lien);
  if (lien !== null && !propre) throw new Error('Lien refusé : il faut une adresse instagram.com/pseudo (ou @pseudo).');
  const liens = { ...(await lireLiensInstagram(true)) };
  if (propre) liens[id] = propre; else delete liens[id];
  const s = await connexion();
  const fields = Object.fromEntries(Object.entries(liens).map(([k, v]) => [k, { stringValue: v }]));
  const r = await fetch(DOC, { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ fields: { liens: { mapValue: { fields } } } }) });
  if (!r.ok) throw new Error(`Changement refusé (${r.status})`);
  memoire = Promise.resolve(liens);
  return liens;
}
