// Les mondes qui s'ouvrent l'un après l'autre, côté écran (règles : src/moteur/mondes.ts). Ici : seulement la photo de
// la sauvegarde (pages d'album complètes, visites, aventures finies) et la porte des guichets du Hall.
import { S } from './commun';
import { sauver } from '../collection';
import { objetsDejaLa } from '../carnet-monde';
import { REGLES, aventure, etatMonde, guichetMonde, invitationMonde, miParcoursSBH, noterFin, reglerGuichets, texteFinAventure, mondeApres, totalAlbum, type AccesMonde } from '../../moteur';

/** Le mi-parcours d'un monde est-il atteint ? (Saint-Barth : les pages complètes de l'album des îles.) */
// Depuis les missions de Saint-Barth (12/12/2026), l'appel de Darius (mission 9) ouvre aussi le mi-parcours.
export const miMonde = (id: string): boolean => (id === 'sbh' ? (S.collection.traces?.mission ?? 0) >= REGLES.traces.missionVisite || miParcoursSBH(totalAlbum(S.collection.carnet, objetsDejaLa(S.collection)).pagesFinies) : false);
/** Où en est ce monde pour le joueur. */
export const accesMonde = (id: string): AccesMonde => etatMonde(id, S.collection.mondes, miMonde);
/** Le monde où Darius invite le joueur en ce moment (visite guidée à faire), sinon null. */
export const mondeInvite = (): string | null => invitationMonde(S.collection.mondes, miMonde);
/** Les guichets du Hall suivent l'avancée du joueur. À appeler avant de montrer le hall ou le monde. */
export function majGuichets(): void { reglerGuichets((id) => guichetMonde(accesMonde(id))); }
/**
 * Une aventure est finie (une fois pour toutes) : Saint-Barth, à la fin de la mission du champion, qui demande aussi les
 * cinq lutteurs de l'Île des Lutteurs battus dans une même semaine (Corentin, 22/12/2026 : « Les deux » ; du 13 au 22/12 :
 * le champion seul ; avant le 13/12 : l'île seule) ; les USA, à la fin de la mission du champion universitaire.
 * Rend la phrase à dire (vide : c'était déjà noté, ou pas de monde suivant ouvert).
 */
export const finAventureSBH = (jour: string): string => finAventure('sbh', jour);
export function finAventure(id: string, jour: string): string {
  const r = noterFin(S.collection.mondes, id, jour);
  if (!r.neuf) return '';
  S.collection.mondes = r.etat;
  sauver(S.collection);
  majGuichets();
  const suivant = mondeApres(id), a = suivant ? aventure(suivant) : undefined;
  return a ? ` ${texteFinAventure(a.nom)}` : '';
}
