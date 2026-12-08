// Fin de l'événement Beach Wrestling Summer (Corentin, 07/12/2026) : pas de date de fin fixe, l'administrateur termine
// l'événement depuis le tableau de bord. Firestore reglages/beach = { fin: 'AAAA-MM-JJ' } (jour où il s'arrête ; vide :
// en cours), lu par tous (sans connexion). La dernière valeur lue est gardée sur l'appareil, pour le jeu hors ligne.
// Règle Firestore (accord de Corentin, 08/12/2026) : seul l'administrateur écrit reglages/beach, et seulement le champ
// `fin` (vide ou AAAA-MM-JJ) ; firebase/firestore.rules, bloc « match /reglages/{id} ». En ligne après la publication du soir.

import { FIREBASE, connexion } from './firebase';
import { definirFinBeach, finBeach } from './beach';

const DOC = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/reglages/beach`;
const CLE = 'wbc-fin-beach';
const jourValide = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

// Au lancement : la valeur gardée sur l'appareil tout de suite, puis celle du serveur.
export function chargerFinBeach(): Promise<string | null> {
  try { const v = localStorage.getItem(CLE); if (jourValide(v)) definirFinBeach(v); } catch { /* stockage indisponible */ }
  return fetch(DOC).then(async (r) => {
    if (!r.ok) return finBeach();
    const d = (await r.json()) as { fields?: { fin?: { stringValue?: string } } };
    const fin = d.fields?.fin?.stringValue;
    garder(jourValide(fin) ? fin : null);
    return finBeach();
  }).catch(() => finBeach());
}

function garder(fin: string | null) {
  definirFinBeach(fin);
  try { if (fin) localStorage.setItem(CLE, fin); else localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
}

// Administrateur : termine l'événement à partir de ce jour (fin = jour), ou le rouvre (fin = null).
export async function changerFinBeach(fin: string | null): Promise<void> {
  const s = await connexion();
  const r = await fetch(DOC, { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ fields: { fin: { stringValue: fin ?? '' } } }) });
  if (!r.ok) throw new Error(`Changement refusé (${r.status}) : la règle Firestore « reglages/beach » n'est peut-être pas encore en ligne.`);
  garder(fin);
}
