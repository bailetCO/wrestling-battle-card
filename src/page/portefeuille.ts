// Portefeuille en ligne (étape 8a, 29/11/2026) : achats et cadeaux crédités par le serveur
// (Firestore portefeuilles/<uid>, que le jeu ne peut que lire). Chaque crédit est ajouté une seule
// fois à la collection ; la fin du pass mensuel est recopiée.

import type { Credit } from '../../functions/src/regles';
import { ouvrirBooster, type Booster, type Collection } from './collection';
import type { Hasard } from '../moteur';

export interface Portefeuille { credits: Credit[]; passJusqua: string }

// Ajoute à la collection les crédits pas encore appliqués. Renvoie ceux qui viennent d'être ajoutés.
// Boosters offerts (guerre de clan, étape C3) : ouverts tout de suite et rangés dans la boîte à
// récompenses (5 au plus par crédit).
export function appliquerPortefeuille(c: Collection, p: Portefeuille, hasard: Hasard = Math.random): Credit[] {
  const nouveaux = p.credits.filter((x) => x && typeof x.id === 'string' && !c.creditsAppliques.includes(x.id));
  const combien = (n: unknown) => Math.max(0, Math.min(5, Math.floor(Number(n) || 0)));
  for (const x of nouveaux) {
    c.dollars += Math.max(0, Math.floor(Number(x.pieces) || 0));
    const boosters: Booster[] = [];
    for (let i = 0; i < combien(x.epiques); i++) boosters.push(ouvrirBooster(c, hasard, 'epique'));
    for (let i = 0; i < combien(x.rares); i++) boosters.push(ouvrirBooster(c, hasard, 'rare'));
    if (boosters.length) c.aOuvrir.push({ titre: x.motif || 'Cadeau', source: 'clan', boosters });
    c.creditsAppliques.push(x.id);
  }
  c.creditsAppliques = c.creditsAppliques.slice(-500);
  c.passJusqua = typeof p.passJusqua === 'string' ? p.passJusqua : '';
  return nouveaux;
}

export const passActif = (c: Collection, maintenant = new Date()) => !!c.passJusqua && new Date(c.passJusqua) > maintenant;

// ---------- Lecture en ligne (Firestore, format REST) ----------

type ValeurFS = { stringValue?: string; integerValue?: string; doubleValue?: number; arrayValue?: { values?: ValeurFS[] }; mapValue?: { fields?: Record<string, ValeurFS> } };
const texteFS = (v?: ValeurFS) => v?.stringValue ?? '';
const nombreFS = (v?: ValeurFS) => Number(v?.integerValue ?? v?.doubleValue ?? 0) || 0;

// Traduit le document Firestore portefeuilles/<uid> (format REST) en portefeuille.
export function depuisFirestore(fields: Record<string, ValeurFS> | undefined): Portefeuille {
  const valeurs = fields?.credits?.arrayValue?.values ?? [];
  const credits: Credit[] = valeurs.map((v) => v.mapValue?.fields ?? {}).map((f) => ({
    id: texteFS(f.id), pieces: nombreFS(f.pieces), passJours: nombreFS(f.passJours), motif: texteFS(f.motif), date: texteFS(f.date),
    ...(nombreFS(f.rares) ? { rares: nombreFS(f.rares) } : {}), ...(nombreFS(f.epiques) ? { epiques: nombreFS(f.epiques) } : {}),
  })).filter((x) => x.id);
  return { credits, passJusqua: texteFS(fields?.passJusqua) };
}
