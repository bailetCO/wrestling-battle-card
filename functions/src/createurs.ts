// Créateurs (30/11/2026, demande de Corentin : « codes secrets »). Le code qu'un créateur partage à sa
// communauté est l'identifiant de sa fiche (Firestore createurs/<CODE SECRET>) ; sa fiche porte aussi
// son nom public `id` (ex. « MALIK »), qui sert pour sa carte, ses défis et son Instagram. Le jeu ne
// peut plus lister la collection (règles : lecture d'une fiche par son code seulement) : il demande
// ici la liste des créateurs actifs, sous leur nom public, jamais sous leur code secret.
// Une fiche sans `id` (créée avant) : son nom public est son code.

import { onCall } from 'firebase-functions/v2/https';
import { getFirestore } from 'firebase-admin/firestore';
import { OPTIONS } from './options.js';
import { ajouterCarteCreateur } from '../../src/moteur/index.js';

export interface CreateurPublic { code: string; nom: string; nation: string; image: string }

import { codePublic } from './createurs-regles.js';
export { codePublic };

// Les créateurs actifs, sous leur nom public (Cocoach compris s'il a une fiche ; le jeu l'ajoute sinon).
export async function createursActifs(): Promise<CreateurPublic[]> {
  const docs = (await getFirestore().collection('createurs').get()).docs;
  const vus = new Set<string>();
  const liste: CreateurPublic[] = [];
  for (const x of docs) {
    const d = x.data() as { nom?: string; nation?: string; image?: string; actif?: boolean; id?: string };
    if (d.actif === false || !d.nom || !d.nation) continue;
    const code = codePublic(x.id, d);
    if (vus.has(code)) continue;
    vus.add(code);
    liste.push({ code, nom: String(d.nom), nation: String(d.nation).trim().toLowerCase(), image: String(d.image ?? '').trim() });
  }
  return liste;
}

// Ouvert à tous (même sans compte) : la liste ne contient aucun code secret.
export const createurs = onCall(OPTIONS, async () => ({ ok: true, createurs: await createursActifs() }));

// Rend connues du serveur les cartes des créateurs actifs (obtenues par code dans le jeu), pour le championnat
// par équipe (signalement du 05/12/2026). Relu au plus toutes les 10 minutes par instance du serveur.
let connusLe = 0;
export async function connaitreCreateurs(): Promise<void> {
  if (Date.now() - connusLe < 10 * 60_000) return;
  try {
    for (const cr of await createursActifs()) ajouterCarteCreateur(cr);
    connusLe = Date.now();
  } catch (e) {
    console.error('Lecture des créateurs impossible', e); // le championnat continue ; nouvel essai au prochain appel
  }
}
