// Série « Beach Wrestling Summer » et son événement de janvier (Corentin, 07/12/2026 ; sans affichage).
// - La série (onglet, cartes) apparaît le jour EVENEMENT_BEACH.debut ; avant, seulement l'administrateur la voit, en
//   aperçu. Une carte d'une personne encore cachée (carte classique cachée) n'est visible que par l'administrateur.
//   Une carte déjà gagnée reste visible pour toujours.
// - Trois moyens de la gagner, pendant l'événement : les boosters ordinaires (une chance par booster), les quêtes de
//   l'événement (une carte Beach d'une rareté donnée au hasard) et le booster Beach de la boutique (en pièces).
// - 5 cartes séparées par personne, chacune à rareté fixe : pas de montée de rareté par la fusion.

import { CARTES_BEACH, EVENEMENT_BEACH as E, OBJETS_CLASSIQUES, beachCachee, lireObjet, type DefLutteur, type Hasard, type NiveauCarte, type QueteBeach } from '../moteur';
import { nbExemplaires, objetBuff, objetLutteurGagne, type Booster, type Collection, type ObjetGagne } from './collection';
import { nbBuffs, type TailleBuff } from './buffs';
import { gagnerObjet } from './objets';
import type { EvenementQuete } from './quetes';
import { serieDe } from './series';

// Pas de date de fin fixe : l'administrateur termine l'événement (tableau de bord, src/page/beach-en-ligne.ts). `fin` :
// jour où il s'arrête (ce jour-là compris), ou null tant qu'il continue.
let FIN: string | null = null;
export const finBeach = () => FIN;
export const definirFinBeach = (fin: string | null) => { FIN = fin; };
export const evenementBeachEnCours = (jour: string, fin: string | null = FIN) => jour >= E.debut && (!fin || jour < fin);
// Série visible : à partir du début de l'événement, ou en aperçu pour l'administrateur.
export const beachVisible = (jour: string, admin = false) => admin || jour >= E.debut;
// Cartes que ce joueur voit (et peut gagner) ce jour-là.
export const cartesBeachVisibles = (jour: string, admin = false): DefLutteur[] =>
  beachVisible(jour, admin) ? CARTES_BEACH.filter((l) => admin || !beachCachee(l.id)) : [];
// Cartes gagnables (jamais celles des personnes cachées, même pour l'administrateur : il les a par « tout débloquer »).
const gagnables = (jour: string, r?: NiveauCarte) => (evenementBeachEnCours(jour) ? CARTES_BEACH.filter((l) => !beachCachee(l.id) && (!r || l.rarete === r)) : []);

// Annonce de l'événement (scène de Darius, une seule fois, pendant l'événement, une fois le mode histoire commencé).
export const annonceBeachAMontrer = (scenesVues: string[], coach: boolean, etape: number, jour: string) =>
  evenementBeachEnCours(jour) && coach && etape >= 1 && !scenesVues.includes('evt-beach');

// Une carte de la liste au hasard, en priorité une que le joueur n'a pas.
function tirerParmi(c: Collection, liste: DefLutteur[], hasard: Hasard): string | null {
  if (!liste.length) return null;
  const manquantes = liste.filter((l) => nbExemplaires(c, l.id) === 0);
  const pool = manquantes.length ? manquantes : liste;
  return pool[Math.min(pool.length - 1, Math.floor(hasard() * pool.length))].id;
}
// Rareté tirée avec des poids (rareté à poids nul : jamais).
export function tirerRarete<K extends string = NiveauCarte>(poids: Record<K, number>, hasard: Hasard): K {
  const liste = (Object.entries(poids) as [K, number][]).filter(([, p]) => p > 0);
  let t = hasard() * liste.reduce((n, [, p]) => n + p, 0);
  for (const [r, p] of liste) { if (t < p) return r; t -= p; }
  return liste[liste.length - 1][0];
}

// Carte Beach glissée dans un booster classique, rare ou épique (EVENEMENT_BEACH.dansBoosters) : une chance par booster,
// pendant l'événement. Le hasard n'est tiré que pendant l'événement (les combats rejoués hors période ne changent pas).
export function carteBeachEnBooster(c: Collection, type: 'classique' | 'rare' | 'epique', hasard: Hasard, jour: string): string | null {
  if (!evenementBeachEnCours(jour)) return null;
  const D = E.dansBoosters;
  if (hasard() >= D.chances[type]) return null;
  return tirerParmi(c, gagnables(jour, tirerRarete(D.poids[type], hasard)), hasard);
}

export type TypeBoosterBeach = 'classique' | 'rare' | 'epique';
export const NOM_BOOSTER_BEACH: Record<TypeBoosterBeach, string> = { classique: 'Booster Beach', rare: 'Booster Beach rare', epique: 'Booster Beach épique' };

// Un bonus du booster Beach : un objet de lutteur classique ou un buff (E.chanceBuff, E.buffs).
function bonusBeach(c: Collection, type: TypeBoosterBeach, hasard: Hasard): ObjetGagne | null {
  if (hasard() < E.chanceBuff) {
    const t = Number(tirerRarete(E.buffs as unknown as Record<string, number>, hasard)) as TailleBuff;
    c.buffs[String(t)] = nbBuffs(c, t) + 1;
    return objetBuff(t);
  }
  const niveau = hasard() < E.boosters[type].objetNiveauII ? 2 : 1;
  const liste = OBJETS_CLASSIQUES.filter((id) => lireObjet(id)!.niveau === niveau);
  const id = liste[Math.min(liste.length - 1, Math.floor(hasard() * liste.length))];
  return id && gagnerObjet(c, id) ? objetLutteurGagne(id) : null;
}
// Booster Beach (boutique) : B.cartes cartes Beach (Beach épique : au moins une Épique ou mieux, la dernière), puis
// B.bonus objets ou buffs, révélés après les cartes.
export function boosterBeach(c: Collection, type: TypeBoosterBeach, hasard: Hasard, jour: string): Booster | null {
  const B = E.boosters[type];
  if (!gagnables(jour).length) return null;
  const raretes = Array.from({ length: B.cartes }, () => tirerRarete(B.poids, hasard));
  const bonnes: NiveauCarte[] = ['epique', 'legendaire', 'champion'];
  if (raretes.filter((r) => bonnes.includes(r)).length < B.garantieEpique) raretes[raretes.length - 1] = 'epique';
  // Les meilleures cartes à la fin de l'ouverture.
  raretes.sort((a, b) => ['commune', 'rare', 'epique', 'legendaire', 'champion'].indexOf(a) - ['commune', 'rare', 'epique', 'legendaire', 'champion'].indexOf(b));
  const cartes: string[] = []; const nouvelles: string[] = [];
  for (const r of raretes) {
    const libres = gagnables(jour, r).filter((l) => !cartes.includes(l.id));
    const id = tirerParmi(c, libres.length ? libres : gagnables(jour, r), hasard);
    if (!id) continue;
    if (nbExemplaires(c, id) === 0) nouvelles.push(id);
    c.exemplaires[id] = nbExemplaires(c, id) + 1;
    cartes.push(id);
  }
  const objets: ObjetGagne[] = [];
  for (let i = 0; i < B.bonus; i++) { const o = bonusBeach(c, type, hasard); if (o) objets.push(o); }
  return { type, cartes, nouvelles, serie: 'beach', ...(objets.length ? { objets } : {}) };
}
export function acheterBoosterBeach(c: Collection, type: TypeBoosterBeach, hasard: Hasard, jour: string): Booster | string {
  const prix = E.boosters[type].prix;
  if (!evenementBeachEnCours(jour)) return 'Les boosters Beach ne sont en vente que pendant l\'événement Beach Wrestling Summer.';
  if (c.dollars < prix) return `Il te faut ${prix} pièces (tu as ${c.dollars} pièces).`;
  const b = boosterBeach(c, type, hasard, jour);
  if (!b) return 'Aucune carte Beach à gagner pour l\'instant.';
  c.dollars -= prix;
  return b;
}

// ---------- Quêtes de l'événement ----------

export interface EtatBeach { progres: Record<string, number>; faites: string[] }
export const beachVide = (): EtatBeach => ({ progres: {}, faites: [] });

// Lecture d'une sauvegarde : seulement des quêtes connues et des nombres entiers positifs.
export function lireBeach(x: unknown): EtatBeach {
  const e = beachVide();
  if (!x || typeof x !== 'object') return e;
  const o = x as { progres?: unknown; faites?: unknown };
  const ids = E.quetes.map((q) => q.id);
  if (o.progres && typeof o.progres === 'object') {
    for (const id of ids) {
      const v = (o.progres as Record<string, unknown>)[id];
      if (typeof v === 'number' && Number.isInteger(v) && v > 0) e.progres[id] = Math.min(v, 1000);
    }
  }
  if (Array.isArray(o.faites)) e.faites = [...new Set(o.faites.filter((id): id is string => typeof id === 'string' && ids.includes(id)))];
  return e;
}

export function avanceBeach(type: QueteBeach, ev: EvenementQuete): number {
  if (ev.type === 'booster') return type === 'boosters' ? ev.n : 0;
  if (ev.type === 'fusion') return type === 'fusions' ? 1 : 0;
  if (ev.type !== 'combat') return 0;
  if (type === 'enLigne') return ev.mode === 'enLigne' ? 1 : 0;
  if (!ev.gagne) return 0;
  if (type === 'victoires') return 1;
  if (type === 'victoiresEnLigne') return ev.mode === 'enLigne' ? 1 : 0;
  if (type === 'tombes') return ev.tombe ? 1 : 0;
  if (type === 'carteBeach') return ev.lutteur && serieDe(ev.lutteur) === 'beach' ? 1 : 0;
  return 0;
}

// Quêtes ouvertes ce jour-là (à partir de leur jour, pendant l'événement).
export const quetesBeachOuvertes = (jour: string) => (evenementBeachEnCours(jour) ? E.quetes.filter((q) => jour >= q.des) : []);

export interface GainBeach { titre: string; carte: string; boosters: Booster[] }
// Note un événement pour les quêtes Beach. Renvoie les quêtes qui viennent d'être réussies (carte déjà ajoutée).
export function noterBeach(c: Collection, ev: EvenementQuete, jour: string, hasard: Hasard): GainBeach[] {
  const gains: GainBeach[] = [];
  for (const q of quetesBeachOuvertes(jour)) {
    if (c.beach.faites.includes(q.id)) continue;
    const n = avanceBeach(q.type, ev);
    if (!n) continue;
    c.beach.progres[q.id] = Math.min(q.but, (c.beach.progres[q.id] ?? 0) + n);
    if (c.beach.progres[q.id] < q.but) continue;
    c.beach.faites.push(q.id);
    const id = tirerParmi(c, gagnables(jour, q.rarete), hasard);
    if (!id) continue;
    const nouvelle = nbExemplaires(c, id) === 0;
    c.exemplaires[id] = nbExemplaires(c, id) + 1;
    gains.push({ titre: q.titre, carte: id, boosters: [{ type: 'recompense', cartes: [id], nouvelles: nouvelle ? [id] : [], serie: 'beach' }] });
  }
  return gains;
}

// Toutes les quêtes, avec leur progression et leur jour d'ouverture (onglet Beach de la Collection).
export function quetesBeach(c: Collection, jour: string) {
  return E.quetes.map((q) => ({ ...q, ouverte: evenementBeachEnCours(jour) && jour >= q.des, progres: c.beach.faites.includes(q.id) ? q.but : c.beach.progres[q.id] ?? 0, faite: c.beach.faites.includes(q.id) }));
}
