// Pass Lutteur (étape 8c, 29/11/2026), sans affichage. Une saison par mois calendaire.
// - Tout le monde gagne des points de pass : victoire, défaite, quête du jour réussie.
// - Les acheteurs du pass (passJusqua dans le futur) ont en plus 3 quêtes du jour du pass et 3 quêtes
//   de la semaine : elles ne rapportent que des points (beaucoup). Sans le pass, le joueur les voit
//   verrouillées, sans progression.
// - Points → paliers (REGLES.pass). Rangée gratuite pour tous ; rangée du pass pour les acheteurs,
//   avec rattrapage : en achetant en cours de mois, on prend les récompenses des paliers déjà atteints.
// Les chiffres sont dans REGLES.pass (src/moteur/config.ts).

import { REGLES, type Hasard, type RecompensePass } from '../moteur';
import { maintenant as heureJeu } from './heure'; // 0.70.2, T8
import type { Booster, Collection } from './collection';
import { avancerQuete, donner, quetesDuJour, quetesPassDuJour, type EvenementQuete } from './quetes';
import { passVide, type EtatPass, type QuetePass } from './pass-etat';

const P = () => REGLES.pass;

export const moisDe = (jour: string) => jour.slice(0, 7);

// Semaine ISO (AAAA-Snn) d'un jour AAAA-MM-JJ : les quêtes de la semaine changent le lundi.
export function semaineDe(jour: string): string {
  const d = new Date(`${jour}T12:00:00Z`);
  const j = (d.getUTCDay() + 6) % 7; // lundi = 0
  d.setUTCDate(d.getUTCDate() - j + 3); // jeudi de la même semaine
  const premierJeudi = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const n = 1 + Math.round(((d.getTime() - premierJeudi.getTime()) / 86_400_000 - 3 + ((premierJeudi.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-S${String(n).padStart(2, '0')}`;
}

const jourLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Pass actif : acheté en euros (passJusqua, écrit par le serveur dans le portefeuille) ou acheté avec
// des pièces pour la saison en cours.
export const passPaye = (c: Collection, maintenant = new Date(heureJeu())) => !!c.passJusqua && new Date(c.passJusqua) > maintenant;
export const passPieces = (c: Collection, maintenant = new Date(heureJeu())) => !!c.pass?.achete && c.pass.mois === moisDe(jourLocal(maintenant));
export const passActif = (c: Collection, maintenant = new Date(heureJeu())) => passPaye(c, maintenant) || passPieces(c, maintenant);

// Achète le pass de la saison en cours avec des pièces (REGLES.pass.prixPieces). Renvoie un message d'erreur ou null.
export function acheterPassPieces(c: Collection, jour: string, maintenant = new Date(heureJeu())): string | null {
  passDuMois(c, jour);
  if (passActif(c, maintenant)) return 'Ton pass est déjà actif.';
  if (c.dollars < P().prixPieces) return `Il te manque ${P().prixPieces - c.dollars} pièces (il en faut ${P().prixPieces}).`;
  c.dollars -= P().prixPieces;
  c.pass.achete = true;
  return null;
}
export const palierDe = (points: number) => Math.min(P().paliers, Math.floor(points / P().pointsParPalier));

// Le pass du mois en cours : nouvelle saison au changement de mois ; nouvelles quêtes chaque jour et chaque semaine.
export function passDuMois(c: Collection, jour: string): EtatPass {
  if (!c.pass || c.pass.mois !== moisDe(jour)) c.pass = { ...passVide(), mois: moisDe(jour) };
  const p = c.pass;
  if (p.jour !== jour) {
    p.jour = jour;
    p.quetes = quetesPassDuJour(c, jour, quetesDuJour(c, jour).map((q) => q.id)).slice(0, P().quetesJour);
  }
  const s = semaineDe(jour);
  if (p.semaine !== s) {
    p.semaine = s;
    p.hebdo = P().semaine.map((q) => ({ id: q.id, param: '', progres: 0, faite: false }));
  }
  return p;
}

// Avance d'une quête de la semaine (définies dans REGLES.pass.semaine).
function avanceSemaine(id: string, ev: EvenementQuete): number {
  if (id === 'semaine-victoires') return ev.type === 'combat' && ev.gagne ? 1 : 0;
  if (id === 'semaine-points') return ev.type === 'combat' ? Math.max(0, ev.points) : 0;
  if (id === 'semaine-boosters') return ev.type === 'booster' ? ev.n : 0;
  return 0;
}
export const defSemaine = (id: string) => P().semaine.find((q) => q.id === id);

export interface GainPass { points: number; quetes: string[]; palierAvant: number; palierApres: number }

// Note un événement pour le pass. `quetesDuJourReussies` : quêtes du jour (normales) réussies par cet
// événement, qui rapportent aussi des points. Renvoie les points gagnés et les quêtes du pass réussies.
export function noterPass(c: Collection, ev: EvenementQuete, jour: string, quetesDuJourReussies = 0, maintenant = new Date(heureJeu())): GainPass {
  const p = passDuMois(c, jour);
  const palierAvant = palierDe(p.points);
  let points = quetesDuJourReussies * P().points.queteJour;
  if (ev.type === 'combat') points += ev.gagne ? P().points.victoire : P().points.defaite;
  const quetes: string[] = [];
  if (passActif(c, maintenant)) {
    for (const q of p.quetes) if (avancerQuete(c, q, ev)) { points += P().points.quetePass; quetes.push(q.id); }
    for (const q of p.hebdo) {
      const d = defSemaine(q.id);
      if (!d || q.faite) continue;
      q.progres = Math.min(d.but, q.progres + avanceSemaine(q.id, ev));
      if (q.progres >= d.but) { q.faite = true; points += P().points.queteSemaine; quetes.push(q.id); }
    }
  }
  p.points += points;
  return { points, quetes, palierAvant, palierApres: palierDe(p.points) };
}

export const recompenseGratuite = (palier: number): RecompensePass | undefined => P().gratuit[palier];
export const recompensePremium = (palier: number): RecompensePass | undefined => P().premium[palier];

// Récompenses que le joueur peut prendre maintenant (paliers atteints, pas encore prises).
export function aPrendre(c: Collection, jour: string, maintenant = new Date(heureJeu())): { gratuit: number[]; premium: number[] } {
  const p = passDuMois(c, jour);
  const atteint = palierDe(p.points);
  const paliers = Array.from({ length: atteint }, (_, i) => i + 1);
  return {
    gratuit: paliers.filter((n) => recompenseGratuite(n) && !p.gratuits.includes(n)),
    premium: passActif(c, maintenant) ? paliers.filter((n) => recompensePremium(n) && !p.premium.includes(n)) : [],
  };
}

// Prend la récompense d'un palier. Renvoie les boosters et pièces gagnés, ou un message d'erreur.
export function reclamer(c: Collection, rangee: 'gratuit' | 'premium', palier: number, jour: string, hasard: Hasard, maintenant = new Date(heureJeu())): { boosters: Booster[]; dollars: number } | string {
  const p = passDuMois(c, jour);
  const r = rangee === 'gratuit' ? recompenseGratuite(palier) : recompensePremium(palier);
  if (!r) return 'Pas de récompense à ce palier.';
  if (palierDe(p.points) < palier) return `Atteins d'abord le palier ${palier}.`;
  if (rangee === 'premium' && !passActif(c, maintenant)) return `Débloque le ${P().nom} pour prendre cette récompense.`;
  const prises = rangee === 'gratuit' ? p.gratuits : p.premium;
  if (prises.includes(palier)) return 'Récompense déjà prise.';
  prises.push(palier);
  const g = donner(c, r, hasard);
  return { boosters: g.boosters, dollars: g.dollars };
}

// Texte court d'une récompense (« 30 pièces », « 1 booster rare »…).
export function texteRecompensePass(r: RecompensePass): string {
  const t: string[] = [];
  const n = (x: number, un: string, plusieurs: string) => `${x} ${x > 1 ? plusieurs : un}`;
  if (r.boostersEpiques) t.push(n(r.boostersEpiques, 'booster épique', 'boosters épiques'));
  if (r.boostersRares) t.push(n(r.boostersRares, 'booster rare', 'boosters rares'));
  if (r.boosters) t.push(n(r.boosters, 'booster', 'boosters'));
  if (r.dollars) t.push(n(r.dollars, 'pièce', 'pièces'));
  return t.join(' + ');
}

// Temps restant avant la fin de la saison (fin du mois, heure locale) : « 7 j 16 h », « 5 h 12 min ».
export function tempsRestant(maintenant = new Date(heureJeu())): string {
  const fin = new Date(maintenant.getFullYear(), maintenant.getMonth() + 1, 1);
  const min = Math.max(0, Math.floor((fin.getTime() - maintenant.getTime()) / 60_000));
  const j = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60);
  return j > 0 ? `${j} j ${h} h` : `${h} h ${min % 60} min`;
}

export type { QuetePass };
