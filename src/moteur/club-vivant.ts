// Ton club prend vie (Corentin, 10/12/2026 : idée 3 de la maquette « La collection dans le monde ouvert »).
// Règles sans affichage ; chiffres et textes : REGLES.clubVivant. Les lutteurs du joueur sont présents dans la Maison
// du club : ceux de son équipe d'abord, puis ceux de l'effectif de son Club, `places` au plus (fluidité sur téléphone).
// On leur parle comme à un personnage du monde : s'entraîner avec lui, voir sa carte, changer son équipe. Un lutteur
// à qui le joueur n'a jamais parlé le salue (il vient d'arriver au club).
import { REGLES } from './config';
import { phraseDuLutteur, type EtatCarnet } from './carnet';
import type { DefLutteur } from './types';

const C = REGLES.clubVivant;

/** Les places des lutteurs dans la Maison du club (des personnages des lieux du monde). */
export const persosClubVivant = (): string[] => Array.from({ length: C.places }, (_, i) => `${C.perso}${i}`);
export const rangClubVivant = (perso: string): number => persosClubVivant().indexOf(perso);

/** Les lutteurs présents, dans l'ordre des places : l'équipe d'abord, puis l'effectif du Club, sans doublon. */
export function lutteursAuClub(equipe: readonly string[], effectif: readonly string[]): { carte: string; equipe: boolean }[] {
  const vus = new Set<string>(), liste: { carte: string; equipe: boolean }[] = [];
  for (const [cartes, dansEquipe] of [[equipe, true], [effectif, false]] as const) {
    for (const carte of cartes) { if (!vus.has(carte)) { vus.add(carte); liste.push({ carte, equipe: dansEquipe }); } }
  }
  return liste.slice(0, C.places);
}
/** Les places vides : à ne pas montrer. */
export const clubVivantACacher = (presents: number): string[] => persosClubVivant().slice(Math.max(0, Math.min(C.places, presents)));

/** Ce que dit un lutteur du club : il salue la première fois qu'on lui parle, ensuite la phrase de son style. */
export function phraseAuClub(l: Pick<DefLutteur, 'id' | 'familleSpeciale'>, carnet: EtatCarnet | undefined): string {
  const jamais = !(carnet?.fiches[l.id]?.d);
  if (jamais) return C.textes.salut;
  // Au club, un gardien de pont ne répète pas sa menace : la phrase de son style.
  const liste: readonly string[] = REGLES.carnet.phrases[l.familleSpeciale] ?? REGLES.carnet.phrases.attaque;
  const propre = phraseDuLutteur(l);
  return liste.includes(propre) ? propre : liste[l.id.length % liste.length];
}
