// Portefeuille en ligne (étape 8a, 29/11/2026) : achats et cadeaux crédités par le serveur
// (Firestore portefeuilles/<uid>, que le jeu ne peut que lire). Chaque crédit est ajouté une seule
// fois à la collection ; la fin du pass mensuel est recopiée.

import { boosterNoel } from './noel';
import { maintenant as heureJeu } from './heure'; // 0.70.2, T8
import { PRODUITS, type Credit, type Produit } from '../../functions/src/regles';
import { joindreObjets, nbExemplaires, objetBuff, objetStyleNoel, ouvrirBooster, type Booster, type Collection, type ObjetGagne } from './collection';
import { CARTES_CLASSIQUE, CARTES_NOEL, CARTES_SPECIALES, CHAMPIONS, ID_COCOACH, LUTTEURS, REGLES, type DefLutteur } from '../moteur';
import { gagnerStyle } from './series';
import { carteCocoach } from './saison';
import type { Hasard } from '../moteur';

export interface Portefeuille { credits: Credit[]; passJusqua: string }

// Le produit acheté en euros derrière un crédit (30/11/2026) : le serveur écrit « Achat : <nom du
// produit> » (functions/src/regles.ts, creditProduit). null : cadeau, récompense de clan…
export function achatDe(x: Credit): Produit | null {
  const m = /^Achat : (.+)$/.exec(x.motif ?? '');
  if (!m) return null;
  if (m[1] === 'Pass Lutteur') return PRODUITS.pass; // le serveur écrit « Achat : Pass Lutteur »
  return Object.values(PRODUITS).find((p) => p.nom === m[1]) ?? null;
}

// Ajoute à la collection les crédits pas encore appliqués. Renvoie ceux qui viennent d'être ajoutés.
// Une carte offerte de cette liste : si possible une que le joueur n'a pas encore.
function carteOfferte(c: Collection, liste: DefLutteur[], hasard: Hasard): Booster {
  const manquantes = liste.filter((l) => nbExemplaires(c, l.id) === 0);
  const pool = manquantes.length ? manquantes : liste;
  const id = pool[Math.floor(hasard() * pool.length)].id;
  const nouvelle = nbExemplaires(c, id) === 0;
  c.exemplaires[id] = nbExemplaires(c, id) + 1;
  return { type: 'recompense', cartes: [id], nouvelles: nouvelle ? [id] : [] };
}

// Une carte qu'un cadeau peut donner : lutteur, Champion du Monde ou carte à part (Darius, Cocoach), et depuis
// l'étape 5 (dons au pôle, 04/12/2026) les cartes Noël et de la collection classique.
export const CARTES_OFFRABLES: DefLutteur[] = [...LUTTEURS, ...CHAMPIONS, ...CARTES_SPECIALES];
const offrable = (id: string) => CARTES_OFFRABLES.find((l) => l.id === id) ?? CARTES_NOEL.find((l) => l.id === id) ?? CARTES_CLASSIQUE.find((l) => l.id === id) ?? null;
export const carteConnue = (id: unknown) => (typeof id === 'string' && id !== 'personnage' ? offrable(id) : null);

// Boosters offerts (guerre de clan, étape C3) et cartes offertes (Champion du Monde, légendaire :
// classement du mois, étape C4) : ouverts tout de suite et rangés dans la boîte à récompenses (5 au
// plus de chaque par crédit).
export function appliquerPortefeuille(c: Collection, p: Portefeuille, hasard: Hasard = Math.random): Credit[] {
  const nouveaux = p.credits.filter((x) => x && typeof x.id === 'string' && !c.creditsAppliques.includes(x.id));
  const combien = (n: unknown) => Math.max(0, Math.min(5, Math.floor(Number(n) || 0)));
  for (const x of nouveaux) {
    const pieces = Math.max(0, Math.floor(Number(x.pieces) || 0));
    c.dollars += pieces;
    const objets: ObjetGagne[] = []; // 0.70.0 : cadeaux révélés à l'ouverture (les achats en euros gardent leur fenêtre)
    let boosters: Booster[] = [];
    for (let i = 0; i < combien(x.epiques); i++) boosters.push(ouvrirBooster(c, hasard, 'epique'));
    for (let i = 0; i < combien(x.rares); i++) boosters.push(ouvrirBooster(c, hasard, 'rare'));
    for (let i = 0; i < combien(x.champions); i++) boosters.push(carteOfferte(c, CHAMPIONS, hasard));
    for (let i = 0; i < combien(x.legendaires); i++) boosters.push(carteOfferte(c, LUTTEURS.filter((l) => l.rarete === 'legendaire'), hasard));
    // Événements cadeau (01/12/2026) : boosters classiques, buffs à poser, cartes précises.
    for (let i = 0; i < combien(x.classiques); i++) boosters.push(ouvrirBooster(c, hasard, 'classique'));
    for (const t of REGLES.buffs.tailles) {
      const n = combien(x.buffs?.[String(t)]);
      if (n) c.buffs[String(t)] = (c.buffs[String(t)] ?? 0) + n;
      for (let k = 0; k < n; k++) objets.push(objetBuff(t));
    }
    for (const id of (Array.isArray(x.cartes) ? x.cartes : []).slice(0, 5)) {
      const def = carteConnue(id);
      if (def) boosters.push(def.id === ID_COCOACH ? carteCocoach(c, hasard) : carteOfferte(c, [def], hasard)); // Cocoach : avec ses 4 étoiles
    }
    // Série Noël (02/12/2026) : cartes Noël au hasard (si possible nouvelles) et styles Noël à poser.
    // Plusieurs cartes Noël (booster de Noël) : un seul paquet de cartes différentes.
    // Sachet de Noël (03/12/2026) : le paquet de Noël passe en premier, pour porter styles et pièces ; les boosters
    // épiques gagnés en plus (Tournoi de Noël) gardent leur sachet « ÉPIQUE » et s'ouvrent après.
    const paquetNoel = combien(x.cartesNoel) ? boosterNoel(c, hasard, combien(x.cartesNoel)) : null;
    if (combien(x.stylesNoel)) { gagnerStyle(c.stylesSerie, 'noel', combien(x.stylesNoel)); objets.push(objetStyleNoel(combien(x.stylesNoel))); }
    if (paquetNoel) boosters.unshift(paquetNoel);
    else if (combien(x.stylesNoel) && !achatDe(x)) boosters.unshift({ type: 'recompense', cartes: [], nouvelles: [], serie: 'noel' });
    // Créateurs gagnés aux classements (02/12/2026) : débloqués ensuite par offrirCreateurs (il faut leur liste).
    c.createursAOffrir = Math.min(20, (c.createursAOffrir ?? 0) + combien(x.createurs));
    if (!achatDe(x)) {
      const jours = Math.max(0, Math.floor(Number(x.passJours) || 0));
      if (jours) objets.push({ icone: 'pass', titre: `${jours} jour${jours > 1 ? 's' : ''} de pass`, texte: 'Pass Lutteur offert' });
      boosters = joindreObjets(boosters, objets, pieces, x.motif || 'Cadeau');
    }
    if (boosters.length) {
      const evt = x.id.startsWith('evt-') ? x.id.slice(4) : '';
      c.aOuvrir.push(evt
        ? { titre: x.motif || 'Événement cadeau', source: 'evenement', boosters, evenement: evt, ...(typeof x.cadeau === 'string' ? { cadeau: x.cadeau } : {}) }
        : { titre: x.motif || 'Cadeau', source: 'clan', boosters });
    }
    c.creditsAppliques.push(x.id);
  }
  c.creditsAppliques = c.creditsAppliques.slice(-500);
  c.passJusqua = typeof p.passJusqua === 'string' ? p.passJusqua : '';
  return nouveaux;
}

export const passActif = (c: Collection, maintenant = new Date(heureJeu())) => !!c.passJusqua && new Date(c.passJusqua) > maintenant;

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
    ...(nombreFS(f.champions) ? { champions: nombreFS(f.champions) } : {}), ...(nombreFS(f.legendaires) ? { legendaires: nombreFS(f.legendaires) } : {}),
    ...(nombreFS(f.classiques) ? { classiques: nombreFS(f.classiques) } : {}), ...(texteFS(f.cadeau) ? { cadeau: texteFS(f.cadeau) } : {}),
    ...(f.buffs?.mapValue ? { buffs: Object.fromEntries(Object.entries(f.buffs.mapValue.fields ?? {}).map(([k, v]) => [k, nombreFS(v)])) } : {}),
    ...(f.cartes?.arrayValue ? { cartes: (f.cartes.arrayValue.values ?? []).map(texteFS).filter(Boolean) } : {}),
    ...(nombreFS(f.stylesNoel) ? { stylesNoel: nombreFS(f.stylesNoel) } : {}), ...(nombreFS(f.cartesNoel) ? { cartesNoel: nombreFS(f.cartesNoel) } : {}), ...(nombreFS(f.createurs) ? { createurs: nombreFS(f.createurs) } : {}),
  })).filter((x) => x.id);
  return { credits, passJusqua: texteFS(fields?.passJusqua) };
}
