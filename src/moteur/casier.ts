// L'écran « Mon lutteur » (étape 1, maquette validée par Corentin le 18/12/2026 : https://claude.ai/artifact/WGTdrdyhMPrLHbx7nUnYMf).
// Règles sans affichage : ce que montre l'onglet « Tenues », rangé à partir de ce qui existe déjà (tenues du personnage,
// skins des personnes réelles gagnés grâce à leurs cartes). Textes : REGLES.primeTime.lutteur.
import { REGLES } from './config';
import { lireTenues, type EtatTenues, type Tenue } from './tenues';
import { SKINS_NATIONS, type Skin } from './skins';
import { progresNation } from './tenues-nation';

export type EtatObjet = 'porte' | 'gagne' | 'bloque';
export interface ObjetCasier { id: string; type: 'tenue' | 'skin' | 'nation'; nom: string; etat: EtatObjet; condition: string; tenue?: Tenue; skin?: string; favori: boolean }
export type FiltreCasier = 'tout' | 'tenues' | 'nations' | 'personnes' | 'favoris';

/**
 * Les tenues (toutes, gagnées ou non, dans l'ordre du casier), puis les skins proposés au joueur, puis les tenues de nation
 * (`cartes` : celles du joueur ; toutes montrées, avec « 7 / 10 cartes » tant que la nation n'est pas complète). Un seul objet est porté :
 * le skin s'il en porte un (il remplace le personnage en 3D), sinon sa tenue.
 */
export function objetsCasier(tenues: EtatTenues | undefined, skins: readonly Skin[], skinPorte: string | null, favoris: readonly string[] = [], cartes?: readonly string[]): ObjetCasier[] {
  const T = REGLES.tenues, e = lireTenues(tenues);
  const liste: ObjetCasier[] = T.liste.map((t) => {
    const gagnee = e.debloquees.includes(t);
    return { id: `tenue-${t}`, type: 'tenue', tenue: t, nom: T.noms[t], condition: T.conditions[t] || 'De base',
      etat: !gagnee ? 'bloque' : !skinPorte && e.portee === t ? 'porte' : 'gagne', favori: favoris.includes(`tenue-${t}`) };
  });
  for (const s of skins) liste.push({ id: `skin-${s.id}`, type: 'skin', skin: s.id, nom: s.nom, condition: REGLES.primeTime.lutteur.conditionSkin, etat: s.id === skinPorte ? 'porte' : 'gagne', favori: favoris.includes(`skin-${s.id}`) });
  if (cartes) for (const s of SKINS_NATIONS) {
    const p = progresNation(s.nation!, cartes), X = REGLES.skins.nations.textes;
    liste.push({ id: `skin-${s.id}`, type: 'nation', skin: s.id, nom: s.nom, condition: p.complete ? X.gagnee : X.progres.replace('{n}', String(p.n)).replace('{total}', String(p.total)),
      etat: !p.complete ? 'bloque' : s.id === skinPorte ? 'porte' : 'gagne', favori: favoris.includes(`skin-${s.id}`) });
  }
  // Étape 2 (Corentin, 18/12/2026) : les favoris d'abord, dans l'ordre du casier (tri stable).
  return [...liste.filter((o) => o.favori), ...liste.filter((o) => !o.favori)];
}

/** Le filtre du type (Tout, Tenues, Personnes réelles, Favoris), puis « Possédé » : seulement ce qui est gagné. */
export function filtrerCasier(objets: readonly ObjetCasier[], f: FiltreCasier, possede = false): ObjetCasier[] {
  const parType = f === 'tout' ? [...objets] : objets.filter((o) => (f === 'favoris' ? o.favori : f === 'tenues' ? o.type === 'tenue' : f === 'nations' ? o.type === 'nation' : o.type === 'skin'));
  return possede ? parType.filter((o) => o.etat !== 'bloque') : parType;
}

/** L'étoile : ajoute l'objet aux favoris, ou l'en retire. Seul un objet gagné peut devenir favori. */
export function basculerFavori(favoris: readonly string[] | undefined, objet: ObjetCasier): string[] {
  const l = [...(favoris ?? [])];
  if (l.includes(objet.id)) return l.filter((x) => x !== objet.id);
  return objet.etat === 'bloque' ? l : [...l, objet.id];
}

/** Un onglet vide : la phrase qui dit pourquoi, et s'il faut proposer la Boutique (les skins se gagnent avec des cartes). */
export function casierVide(f: FiltreCasier): { texte: string; boutique: boolean } {
  const V = REGLES.primeTime.lutteur.vide;
  return f === 'favoris' ? { texte: V.favoris, boutique: false } : f === 'personnes' ? { texte: V.personnes, boutique: true } : f === 'nations' ? { texte: REGLES.skins.nations.textes.aide, boutique: true } : { texte: V.autre, boutique: true };
}

/** « 5 / 8 » : les objets gagnés (portés compris) sur tous ceux du casier. */
export const compteCasier = (objets: readonly ObjetCasier[]) => ({ gagnes: objets.filter((o) => o.etat !== 'bloque').length, total: objets.length });

/** L'objet porté (il y en a toujours un : la tenue de base au pire). */
export const objetPorte = (objets: readonly ObjetCasier[]): ObjetCasier | undefined => objets.find((o) => o.etat === 'porte');

/** Relecture de la sauvegarde : une liste d'identifiants « tenue-… » ou « skin-… », sans doublon, 60 au plus. */
/** Étape 5 : la célébration choisie (une de REGLES.primeTime.lutteur.celebrations), sinon rien (« à tour de rôle »). */
export function lireCelebration(x: unknown): string | undefined {
  return typeof x === 'string' && REGLES.primeTime.lutteur.celebrations.some((c) => c.id === x) ? x : undefined;
}

export function lireFavorisCasier(x: unknown): string[] {
  if (!Array.isArray(x)) return [];
  return [...new Set(x.filter((v): v is string => typeof v === 'string' && /^(tenue|skin)-[a-z0-9-]{1,40}$/.test(v)))].slice(0, 60);
}

/** Étape 3 : le modèle 3D de l'aperçu pour l'objet porté (le skin, sinon le personnage dans la tenue du modèle 3D). */
export function modeleApercu(porte: ObjetCasier | undefined, avatar: 'lutteur' | 'lutteuse', modeleSkin?: string): string {
  if (porte?.skin && modeleSkin) return modeleSkin;
  const M = REGLES.monde.modeles, A = REGLES.primeTime.lutteur.apercu;
  const t = M.tenues[A.modeleTenue[porte?.tenue ?? REGLES.tenues.defaut] ?? M.tenueDefaut] ?? M.tenues[M.tenueDefaut];
  return t[avatar];
}

/** « Aléatoire » : un objet gagné, autre que celui porté, tiré parmi les favoris s'il y en a au moins deux, sinon parmi
 *  tous les objets gagnés. `hasard` : la fonction de hasard du jeu (un nombre dans [0, 1[). Rien à tirer : null. */
export function tirerAleatoire(objets: readonly ObjetCasier[], hasard: () => number): ObjetCasier | null {
  const gagnes = objets.filter((o) => o.etat !== 'bloque');
  const favoris = gagnes.filter((o) => o.favori);
  const pioche = (favoris.length >= 2 ? favoris : gagnes).filter((o) => o.etat !== 'porte');
  return pioche.length ? pioche[Math.min(pioche.length - 1, Math.floor(hasard() * pioche.length))] : null;
}
