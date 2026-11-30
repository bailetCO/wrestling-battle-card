// Créateurs (30/11/2026, demande de Corentin : « codes secrets »). Le code qu'un créateur partage à sa
// communauté est l'identifiant de sa fiche (Firestore createurs/<CODE SECRET>) ; sa fiche porte aussi
// son nom public `id` (ex. « MALIK »), qui sert pour sa carte, ses défis et son Instagram. Le jeu ne
// peut plus lister la collection (règles : lecture d'une fiche par son code seulement) : il demande
// ici la liste des créateurs actifs, sous leur nom public, jamais sous leur code secret.
// Une fiche sans `id` (créée avant) : son nom public est son code.

import { onCall } from 'firebase-functions/v2/https';
import { getFirestore } from 'firebase-admin/firestore';
import { OPTIONS } from './options.js';

export interface CreateurPublic { code: string; nom: string; nation: string; image: string }

// Le nom public d'une fiche : son champ `id`, sinon son code (en majuscules, lettres et chiffres).
export const codePublic = (codeFiche: string, d: { id?: unknown }) =>
  (typeof d.id === 'string' && d.id.trim() ? d.id : codeFiche).toUpperCase().replace(/[^A-Z0-9]/g, '');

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
