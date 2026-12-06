// Événement de Noël (étape 3 des séries, 02/12/2026, choix de Corentin ; sans affichage).
// - Une quête par semaine (EVENEMENT_NOEL.semaines) : gagner des combats, ouvrir des boosters, gagner en
//   ligne. Réussie : récompense de EVENEMENT_NOEL.semaines (cartes Noël, styles, pièces, boosters de Noël
//   de 3 cartes, boosters épiques), une seule fois.
// - Boutique de Noël en pièces : un style Noël, ou une carte de la série Noël au hasard (si possible une
//   nouvelle), seulement pendant l'événement et si l'administrateur l'a activée.

import { AMELIORATION_NOEL as A, CARTES_NOEL, EVENEMENT_NOEL as N, type IdAction, GROUPES_NOEL, SERIE_NOEL, type DefLutteur, type Hasard } from '../moteur';
import { jourParis } from './phrases-chargement';
import { maintenant } from './heure';
import { etoilesDe, joindreObjets, nbExemplaires, objetStyleNoel, nbStyles, ouvrirBooster, prochaineFusion, type Booster, type Collection } from './collection';
import type { EvenementQuete } from './quetes';
import { gagnerStyle, serieDe } from './series';

export const evenementNoelEnCours = (jour: string) => jour >= N.debut && jour <= N.fin;
export const queteNoelDu = (jour: string) => N.semaines.find((q) => jour >= q.debut && jour <= q.fin) ?? null;

// Cartes de la série Noël dévoilées ce jour-là (les 6 créateurs actuels : toujours ; les 18 nouveaux :
// le jour de leur groupe, un mardi, GROUPES_NOEL). Seules celles-là se gagnent (quêtes, boutique, cadeaux).
// Une carte « en attente » (accord d'un partenaire, SERIE_NOEL.attente) n'est jamais dévoilée.
export function devoileeLe(id: string, jour: string): boolean {
  const c = SERIE_NOEL.find((x) => x.id === id);
  if (c?.attente) return false;
  const g = c?.groupe;
  const d = g ? GROUPES_NOEL.find((x) => x.id === g)?.devoile : null;
  return !d || jour >= d;
}
export const cartesNoelDevoilees = (jour: string = jourParis(maintenant())): DefLutteur[] => CARTES_NOEL.filter((l) => devoileeLe(l.id, jour));

// Booster de Noël : n cartes de la série Noël, différentes, en priorité celles que le joueur n'a pas.
export function boosterNoel(c: Collection, hasard: Hasard, n = N.cartesBooster): Booster | null {
  const SERIE = cartesNoelDevoilees();
  if (!SERIE.length) return null;
  const cartes: string[] = []; const nouvelles: string[] = [];
  for (let k = 0; k < n; k++) {
    const libres = SERIE.filter((l) => !cartes.includes(l.id));
    const manquantes = libres.filter((l) => nbExemplaires(c, l.id) === 0);
    const pool = manquantes.length ? manquantes : libres.length ? libres : SERIE;
    const id = pool[Math.min(pool.length - 1, Math.floor(hasard() * pool.length))].id;
    if (nbExemplaires(c, id) === 0) nouvelles.push(id);
    c.exemplaires[id] = nbExemplaires(c, id) + 1;
    cartes.push(id);
  }
  return { type: 'recompense', cartes, nouvelles, serie: 'noel' };
}

// Carte Noël glissée dans un booster classique, rare ou épique (EVENEMENT_NOEL.dansBoosters) : une chance par
// booster, du 1er au 31 décembre. Renvoie la carte tirée (en priorité une que le joueur n'a pas), ou null.
// Le hasard n'est tiré que pendant cette période (les combats rejoués à l'identique hors période ne changent pas).
export function carteNoelEnBooster(c: Collection, type: 'classique' | 'rare' | 'epique', hasard: Hasard, jour: string): string | null {
  const D = N.dansBoosters;
  if (jour < N.debut || jour > D.fin) return null;
  if (hasard() >= D.chances[type]) return null;
  const SERIE = cartesNoelDevoilees(jour);
  if (!SERIE.length) return null;
  const manquantes = SERIE.filter((l) => nbExemplaires(c, l.id) === 0);
  const pool = manquantes.length ? manquantes : SERIE;
  return pool[Math.min(pool.length - 1, Math.floor(hasard() * pool.length))].id;
}

// Une carte de la série Noël au hasard, si possible une que le joueur n'a pas encore.
export function donnerCarteNoel(c: Collection, hasard: Hasard): Booster | null {
  const SERIE = cartesNoelDevoilees();
  if (!SERIE.length) return null;
  const manquantes = SERIE.filter((l) => nbExemplaires(c, l.id) === 0);
  const pool = manquantes.length ? manquantes : SERIE;
  const id = pool[Math.min(pool.length - 1, Math.floor(hasard() * pool.length))].id;
  const nouvelle = nbExemplaires(c, id) === 0;
  c.exemplaires[id] = nbExemplaires(c, id) + 1;
  return { type: 'recompense', cartes: [id], nouvelles: nouvelle ? [id] : [], serie: 'noel' };
}

// Toutes les récompenses de Noël s'ouvrent dans le sachet de Noël (Corentin, 03/12/2026) : le paquet qui porte
// les styles et pièces de Noël (le 1er) prend la série Noël ; un booster épique gagné en plus reste « ÉPIQUE ».
export function marquerNoel(boosters: Booster[]): Booster[] {
  const b = boosters[0];
  if (b && b.type === 'recompense' && !b.serie) b.serie = 'noel';
  return boosters;
}

function avance(type: (typeof N.semaines)[number]['type'], ev: EvenementQuete): number {
  if (type === 'victoires') return ev.type === 'combat' && ev.gagne ? 1 : 0;
  if (type === 'enLigne') return ev.type === 'combat' && ev.gagne && ev.mode === 'enLigne' ? 1 : 0;
  if (type === 'boosters') return ev.type === 'booster' ? ev.n : 0;
  return 0;
}

export interface GainNoel { titre: string; styles: number; pieces: number; boosters: Booster[] }

// Texte de la récompense d'une quête de Noël (« 1 carte Noël, 1 style Noël, 200 pièces »).
export function texteRecompenseNoel(r: (typeof N.semaines)[number]['recompense']): string {
  const p: string[] = [];
  const s = (n: number) => (n > 1 ? 's' : '');
  if (r.cartes) p.push(`${r.cartes} carte${s(r.cartes)} Noël`);
  if (r.boostersNoel) p.push(`${r.boostersNoel} booster${s(r.boostersNoel)} de Noël (${N.cartesBooster} cartes)`);
  if (r.styles) p.push(`${r.styles} style${s(r.styles)} Noël`);
  if (r.boostersEpiques) p.push(`${r.boostersEpiques} booster${s(r.boostersEpiques)} épique${s(r.boostersEpiques)}`);
  if (r.pieces) p.push(`${r.pieces} pièces`);
  return p.join(', ');
}

// Note un événement pour la quête de Noël de la semaine. Renvoie la récompense si elle vient d'être réussie.
export function noterNoel(c: Collection, ev: EvenementQuete, jour: string, hasard: Hasard): GainNoel | null {
  const q = queteNoelDu(jour);
  if (!q || c.noel.faites.includes(q.id)) return null;
  const n = avance(q.type, ev);
  if (!n) return null;
  c.noel.progres[q.id] = Math.min(q.but, (c.noel.progres[q.id] ?? 0) + n);
  if (c.noel.progres[q.id] < q.but) return null;
  c.noel.faites.push(q.id);
  const r = q.recompense;
  const boosters: Booster[] = [];
  for (let k = 0; k < (r.cartes ?? 0); k++) { const b = donnerCarteNoel(c, hasard); if (b) boosters.push(b); }
  for (let k = 0; k < (r.boostersNoel ?? 0); k++) { const b = boosterNoel(c, hasard); if (b) boosters.push(b); }
  // Sachet de Noël en premier pour les styles et pièces, même sans carte Noël (les épiques restent « ÉPIQUE »).
  if (!boosters.length && (r.styles || r.pieces)) boosters.push({ type: 'recompense', cartes: [], nouvelles: [], serie: 'noel' });
  for (let k = 0; k < (r.boostersEpiques ?? 0); k++) boosters.push(ouvrirBooster(c, hasard, 'epique'));
  if (r.styles) gagnerStyle(c.stylesSerie, 'noel', r.styles);
  if (r.pieces) c.dollars += r.pieces;
  // 0.70.0 : styles et pièces révélés à l'ouverture, avec les cartes et les boosters.
  return { titre: q.titre, styles: r.styles ?? 0, pieces: r.pieces ?? 0, boosters: marquerNoel(joindreObjets(boosters, r.styles ? [objetStyleNoel(r.styles)] : [], r.pieces ?? 0, 'Quête de Noël')) };
}

// Boutique de Noël : renvoie un message d'erreur, ou null quand l'achat est fait.
export type AchatNoel = 'style' | 'carte' | 'booster';
export const prixNoel = (quoi: AchatNoel) => (quoi === 'style' ? N.prixStyle : quoi === 'carte' ? N.prixCarte : N.prixBooster);
export const boosterNoelAchete = (c: Collection, jour: string) => c.noel.boosterJour === jour;
export function acheterNoel(c: Collection, quoi: AchatNoel, jour: string, boutiqueActive: boolean, hasard: Hasard): { erreur: string } | { booster: Booster | null } {
  if (!boutiqueActive || !evenementNoelEnCours(jour)) return { erreur: 'La boutique de Noël est fermée.' };
  if (quoi === 'booster' && boosterNoelAchete(c, jour)) return { erreur: 'Un booster de Noël par jour : reviens demain.' };
  const prix = prixNoel(quoi);
  if (c.dollars < prix) return { erreur: `Il te faut ${prix} pièces (tu as ${c.dollars} pièces).` };
  if (quoi !== 'style' && !cartesNoelDevoilees(jour).length) return { erreur: 'Aucune carte de Noël disponible.' };
  c.dollars -= prix;
  if (quoi === 'style') { gagnerStyle(c.stylesSerie, 'noel'); return { booster: null }; }
  if (quoi === 'booster') { c.noel.boosterJour = jour; return { booster: boosterNoel(c, hasard) }; }
  return { booster: donnerCarteNoel(c, hasard) };
}

export interface EtatNoel { progres: Record<string, number>; faites: string[]; boosterJour?: string; jetons?: number; quetesJetons?: Record<string, number>; jetonsFaites?: string[]; jetonsConvertis?: boolean } // boosterJour : jour du dernier booster de Noël acheté (un par jour)
export const noelVide = (): EtatNoel => ({ progres: {}, faites: [] });
export function lireNoel(x: unknown): EtatNoel {
  const e = noelVide();
  if (!x || typeof x !== 'object') return e;
  const o = x as { progres?: unknown; faites?: unknown };
  const ids = N.semaines.map((q) => q.id);
  if (o.progres && typeof o.progres === 'object') {
    for (const id of ids) {
      const v = (o.progres as Record<string, unknown>)[id];
      if (typeof v === 'number' && Number.isInteger(v) && v > 0) e.progres[id] = Math.min(v, 1000);
    }
  }
  if (Array.isArray(o.faites)) e.faites = o.faites.filter((id): id is string => typeof id === 'string' && ids.includes(id));
  const bj = (o as { boosterJour?: unknown }).boosterJour;
  if (typeof bj === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(bj)) e.boosterJour = bj;
  // Jetons de Noël (0.95.0)
  const j = o as { jetons?: unknown; quetesJetons?: unknown; jetonsFaites?: unknown; jetonsConvertis?: unknown };
  if (typeof j.jetons === 'number' && Number.isFinite(j.jetons) && j.jetons > 0) e.jetons = Math.min(1e6, Math.floor(j.jetons));
  const idsJ = N.jetons.quetes.map((q) => q.id);
  if (j.quetesJetons && typeof j.quetesJetons === 'object') {
    e.quetesJetons = {};
    for (const id of idsJ) {
      const v = (j.quetesJetons as Record<string, unknown>)[id];
      if (typeof v === 'number' && Number.isInteger(v) && v > 0) e.quetesJetons[id] = Math.min(v, 1000);
    }
  }
  if (Array.isArray(j.jetonsFaites)) e.jetonsFaites = j.jetonsFaites.filter((id): id is string => typeof id === 'string' && idsJ.includes(id));
  if (j.jetonsConvertis === true) e.jetonsConvertis = true;
  return e;
}

// Écran d'annonce de l'événement (02/12/2026) : montré une seule fois, aux joueurs qui ne sont pas encore
// allés voir l'onglet ❄ Noël de la Collection. La clé est gardée avec les scènes déjà vues.
export const annonceAMontrer = (c: Collection, jour: string) =>
  evenementNoelEnCours(jour) && !!c.coach && c.histoire.etape >= 1 && !c.scenesVues.includes('evt-noel');
export function noterAnnonceVue(c: Collection, cle: string) {
  if (!c.scenesVues.includes(cle)) c.scenesVues.push(cle);
}

// ---------- Améliorer une carte de la série Noël avec des pièces (02/12/2026) ----------

// Ce que les pièces peuvent faire pour cette carte : évoluer en Champion du Monde, ou une étoile.
export function ameliorationNoel(c: Collection, id: string): { type: 'champion'; prix: number } | { type: 'etoile'; actions: IdAction[] } | null {
  if ((serieDe(id) !== 'noel' && serieDe(id) !== 'classique') || nbExemplaires(c, id) === 0) return null; // classique aussi (03/12/2026)
  const f = prochaineFusion(c, id);
  if (!f) return null;
  if (f.type === 'grade') return f.niveau === 'champion' ? { type: 'champion', prix: A.prixChampion } : null;
  return { type: 'etoile', actions: f.actions };
}
export const prixEtoileNoel = (c: Collection, id: string, action: IdAction) => A.prixEtoiles[etoilesDe(c, id)[action] ?? 0] ?? null;

// Légendaire → Champion du Monde contre des pièces. Renvoie la raison si impossible.
export function evoluerNoel(c: Collection, id: string): string | null {
  const a = ameliorationNoel(c, id);
  if (!a || a.type !== 'champion') return 'Cette carte ne peut pas évoluer en Champion du Monde.';
  if (c.dollars < a.prix) return `Il te faut ${a.prix} pièces (tu as ${c.dollars} pièces).`;
  const f = prochaineFusion(c, id);
  if (!f || f.type !== 'grade') return 'Cette carte ne peut pas évoluer.';
  c.dollars -= a.prix;
  c.grades[id] = f.grade;
  delete c.illustrations[id]; // sa nouvelle illustration (Champion) s'affiche
  return null;
}

// Une étoile sur une action contre des pièces (prix qui monte à chaque étoile de la même action).
export function etoileNoel(c: Collection, id: string, action: IdAction): string | null {
  const a = ameliorationNoel(c, id);
  if (!a || a.type !== 'etoile') return 'Cette carte ne peut pas recevoir d\'étoile.';
  if (!a.actions.includes(action)) return 'Cette action a déjà 3 étoiles.';
  const prix = prixEtoileNoel(c, id, action);
  if (prix === null) return 'Cette action a déjà 3 étoiles.';
  if (c.dollars < prix) return `Il te faut ${prix} pièces (tu as ${c.dollars} pièces).`;
  const avant = nbStyles(c, id);
  c.dollars -= prix;
  c.etoiles[id] = { ...etoilesDe(c, id), [action]: (etoilesDe(c, id)[action] ?? 0) + 1 };
  if (nbStyles(c, id) > avant) c.styles[id] = nbStyles(c, id);
  return null;
}

// ---------- Jetons de Noël et Marché de Noël (0.95.0, plan validé par Corentin le 05/12/2026) ----------
// Monnaie de l'événement : quêtes « Gagne 5 combats avec… » (toutes visibles), défi du jour ; dépensés au
// Marché de Noël (style, carte, booster, buff). Après l'événement, le reste est changé en pièces.
const J = N.jetons;
export const jetonsDe = (c: Collection) => c.noel.jetons ?? 0;
export function gagnerJetons(c: Collection, n: number) { if (n > 0) c.noel.jetons = jetonsDe(c) + Math.floor(n); }

export type QueteJetons = (typeof J.quetes)[number];
// La carte compte-t-elle pour la quête ? (carte jouée, avec son niveau du moment)
export function carteCompte(q: QueteJetons, def: { id: string; nation: string; familleSpeciale: string; rarete: string; niveau?: string }): boolean {
  if (q.type === 'personnage') return serieDe(def.id) === 'personnage';
  if (q.type === 'serie') return serieDe(def.id) === q.valeur;
  if (q.type === 'nation') return def.nation === q.valeur;
  if (q.type === 'speciale') return def.familleSpeciale === q.valeur;
  const ordre = ['commune', 'rare', 'epique', 'legendaire', 'champion'];
  return ordre.indexOf(def.niveau ?? def.rarete) >= ordre.indexOf(q.valeur);
}
export const progresJetons = (c: Collection, id: string) => c.noel.quetesJetons?.[id] ?? 0;
export const queteJetonsFaite = (c: Collection, id: string) => !!c.noel.jetonsFaites?.includes(id);

// Une victoire avec cette carte, pendant l'événement : avance toutes les quêtes qu'elle remplit. Renvoie les
// quêtes réussies (leurs jetons sont déjà ajoutés).
export function noterVictoireJetons(c: Collection, def: Parameters<typeof carteCompte>[1], jour: string): QueteJetons[] {
  if (!evenementNoelEnCours(jour)) return [];
  const finies: QueteJetons[] = [];
  for (const q of J.quetes) {
    if (queteJetonsFaite(c, q.id) || !carteCompte(q, def)) continue;
    const n = Math.min(q.but, progresJetons(c, q.id) + 1);
    c.noel.quetesJetons = { ...(c.noel.quetesJetons ?? {}), [q.id]: n };
    if (n < q.but) continue;
    c.noel.jetonsFaites = [...(c.noel.jetonsFaites ?? []), q.id];
    gagnerJetons(c, q.jetons);
    finies.push(q);
  }
  return finies;
}

// Marché de Noël : renvoie une erreur, ou ce qui a été acheté (booster à révéler, ou rien pour style et buff).
export type AchatMarche = AchatNoel | 'buff';
export const prixMarche = (quoi: AchatMarche) => J.marche[quoi];
export function acheterMarche(c: Collection, quoi: AchatMarche, jour: string, ouvert: boolean, hasard: Hasard): { erreur: string } | { booster: Booster | null } {
  if (!ouvert || !evenementNoelEnCours(jour)) return { erreur: 'Le Marché de Noël est fermé.' };
  if (quoi === 'booster' && boosterNoelAchete(c, jour)) return { erreur: 'Un booster de Noël par jour : reviens demain.' };
  const prix = prixMarche(quoi);
  if (jetonsDe(c) < prix) return { erreur: `Il te faut ${prix} jetons (tu as ${jetonsDe(c)} jetons).` };
  if ((quoi === 'carte' || quoi === 'booster') && !cartesNoelDevoilees(jour).length) return { erreur: 'Aucune carte de Noël disponible.' };
  c.noel.jetons = jetonsDe(c) - prix;
  if (quoi === 'style') { gagnerStyle(c.stylesSerie, 'noel'); return { booster: null }; }
  if (quoi === 'buff') { c.buffs['1'] = (c.buffs['1'] ?? 0) + 1; return { booster: null }; }
  if (quoi === 'booster') { c.noel.boosterJour = jour; return { booster: boosterNoel(c, hasard) }; }
  return { booster: donnerCarteNoel(c, hasard) };
}

// Après la fin de l'événement : les jetons qui restent deviennent des pièces (une seule fois). Renvoie les
// pièces gagnées (0 : rien à changer).
export function convertirJetons(c: Collection, jour: string): number {
  if (jour <= N.fin || c.noel.jetonsConvertis) return 0;
  c.noel.jetonsConvertis = true;
  const n = jetonsDe(c);
  if (!n) return 0;
  c.noel.jetons = 0;
  const pieces = n * J.piecesParJeton;
  c.dollars += pieces;
  return pieces;
}
