// Événements cadeau en ligne (01/12/2026, demande de Corentin) : lecture des événements (Firestore
// evenements/, lisibles par tous), demande du cadeau au serveur (fonction « reclamer », compte connecté),
// création et arrêt par l'administrateur (fonction « evenement »). Règles : functions/src/evenements-regles.ts.

import { FIREBASE, connexion } from './firebase';
import { evenementActif, estCadeau, fusionnerEvenements, idCreditEvenement, type Evenement, type LigneBilan } from '../../functions/src/evenements-regles';
import type { Collection } from './collection';

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

type ValeurFS = { stringValue?: string; integerValue?: string; booleanValue?: boolean };

// Traduit un document Firestore (format REST) en événement ; null s'il est incomplet.
export function evenementDepuisFirestore(nom: string, f: Record<string, ValeurFS> | undefined): Evenement | null {
  const cadeau = f?.cadeau?.stringValue;
  const debut = f?.debut?.stringValue ?? '', fin = f?.fin?.stringValue ?? '';
  if (!estCadeau(cadeau) || !debut || !fin) return null;
  return {
    id: nom.split('/').pop() ?? '', cadeau, titre: (f?.titre?.stringValue ?? '').slice(0, 60),
    quantite: Number(f?.quantite?.integerValue) || 1, carte: f?.carte?.stringValue ?? '',
    debut, fin, arrete: f?.arrete?.booleanValue === true,
  };
}

// Les événements en cours, celui qui finit le plus tôt d'abord.
export const evenementsEnCours = (liste: Evenement[], maintenant = new Date()) =>
  liste.filter((e) => evenementActif(e, maintenant)).sort((a, b) => a.fin.localeCompare(b.fin));

// Le joueur a déjà reçu (et ajouté à sa collection) le cadeau de cet événement.
export const cadeauRecu = (c: Collection, e: Evenement) => c.creditsAppliques.includes(idCreditEvenement(e.id));

// Statut du cadeau sur la bannière (0.62.1) : sans compte ; demandé au serveur, pas encore arrivé ;
// arrivé dans la boîte à récompenses, pas encore ouvert ; ouvert (ou pièces et pass, ajoutés directement).
export type StatutCadeau = 'compte' | 'chargement' | 'a-recuperer' | 'recupere';
export function statutCadeau(c: Collection, e: Evenement, compte: boolean): StatutCadeau {
  if (cadeauRecu(c, e)) return c.aOuvrir.some((r) => r.evenement === e.id) ? 'a-recuperer' : 'recupere';
  return compte ? 'chargement' : 'compte';
}

// « Chargement… » : un cadeau d'un événement en cours est demandé mais pas encore dans la collection (04/12/2026).
export const cadeauEnAttente = (liste: Evenement[], c: Collection, compte: boolean, maintenant = new Date()) =>
  compte && evenementsEnCours(liste, maintenant).some((e) => statutCadeau(c, e, true) === 'chargement');
// Nouvel essai automatique tant que le cadeau n'est pas arrivé : 10 s, 20 s, 30 s… puis chaque minute.
export const delaiRelance = (essai: number) => Math.min(10_000 * Math.max(1, essai), 60_000);

// Tous les événements : ceux de la base (50 au plus) et ceux du calendrier de l'Avent.
export async function lireEvenements(): Promise<Evenement[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/evenements?pageSize=50`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (!r.ok) throw new Error(`Lecture des événements refusée (${r.status})`);
  const docs = ((await r.json()) as { documents?: { name: string; fields?: Record<string, ValeurFS> }[] }).documents ?? [];
  return fusionnerEvenements(docs.map((d) => evenementDepuisFirestore(d.name, d.fields)).filter((e): e is Evenement => !!e)); // + calendrier de l'Avent
}

// Appel d'une fonction « callable » du serveur.
async function appeler<T>(fonction: string, data: unknown): Promise<T> {
  const s = await connexion();
  let r: Response;
  try {
    r = await fetch(`${FONCTIONS}/${fonction}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ data }),
    });
  } catch {
    throw new Error('Impossible de joindre le serveur : pas de réseau, ou le serveur n\'est pas encore en ligne.');
  }
  const rep = (await r.json().catch(() => ({}))) as { result?: T; error?: { message?: string } };
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? (r.status === 404 ? 'Le serveur des événements n\'est pas encore en ligne.' : `Erreur ${r.status}`));
  return rep.result;
}

export const reclamerCadeaux = () => appeler<{ recus: number }>('reclamer', {});
export const creerEvenement = (d: { cadeau: string; titre: string; heures: number; quantite: number; carte: string }) =>
  appeler<{ evenement: Evenement }>('evenement', { action: 'creer', ...d });
export const arreterEvenement = (id: string) => appeler<{ ok: boolean }>('evenement', { action: 'arreter', id });
// Tableau de bord (03/12/2026) : combien de joueurs ont récupéré le cadeau de chaque événement, et leurs pseudos.
export const bilanCadeaux = () => appeler<{ bilan: LigneBilan[] }>('evenement', { action: 'bilan' }).then((r) => r.bilan);
