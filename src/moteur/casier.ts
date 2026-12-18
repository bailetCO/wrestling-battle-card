// L'écran « Mon lutteur » (étape 1, maquette validée par Corentin le 18/12/2026 : https://claude.ai/artifact/WGTdrdyhMPrLHbx7nUnYMf).
// Règles sans affichage : ce que montre l'onglet « Tenues », rangé à partir de ce qui existe déjà (tenues du personnage,
// skins des personnes réelles gagnés grâce à leurs cartes). Textes : REGLES.primeTime.lutteur.
import { REGLES } from './config';
import { lireTenues, type EtatTenues, type Tenue } from './tenues';
import type { Skin } from './skins';

export type EtatObjet = 'porte' | 'gagne' | 'bloque';
export interface ObjetCasier { id: string; type: 'tenue' | 'skin'; nom: string; etat: EtatObjet; condition: string; tenue?: Tenue; skin?: string }
export type FiltreCasier = 'tout' | 'tenues' | 'personnes';

/**
 * Les tenues (toutes, gagnées ou non, dans l'ordre du casier), puis les skins proposés au joueur. Un seul objet est porté :
 * le skin s'il en porte un (il remplace le personnage en 3D), sinon sa tenue.
 */
export function objetsCasier(tenues: EtatTenues | undefined, skins: readonly Skin[], skinPorte: string | null): ObjetCasier[] {
  const T = REGLES.tenues, e = lireTenues(tenues);
  const liste: ObjetCasier[] = T.liste.map((t) => {
    const gagnee = e.debloquees.includes(t);
    return { id: `tenue-${t}`, type: 'tenue', tenue: t, nom: T.noms[t], condition: T.conditions[t] || 'De base',
      etat: !gagnee ? 'bloque' : !skinPorte && e.portee === t ? 'porte' : 'gagne' };
  });
  for (const s of skins) liste.push({ id: `skin-${s.id}`, type: 'skin', skin: s.id, nom: s.nom, condition: REGLES.primeTime.lutteur.conditionSkin, etat: s.id === skinPorte ? 'porte' : 'gagne' });
  return liste;
}

export const filtrerCasier = (objets: readonly ObjetCasier[], f: FiltreCasier): ObjetCasier[] =>
  f === 'tout' ? [...objets] : objets.filter((o) => (f === 'tenues' ? o.type === 'tenue' : o.type === 'skin'));

/** « 5 / 8 » : les objets gagnés (portés compris) sur tous ceux du casier. */
export const compteCasier = (objets: readonly ObjetCasier[]) => ({ gagnes: objets.filter((o) => o.etat !== 'bloque').length, total: objets.length });

/** L'objet porté (il y en a toujours un : la tenue de base au pire). */
export const objetPorte = (objets: readonly ObjetCasier[]): ObjetCasier | undefined => objets.find((o) => o.etat === 'porte');
