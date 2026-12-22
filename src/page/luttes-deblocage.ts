// Le déblocage des Luttes du monde (Corentin, QCM du 19/12/2026) : le premier des deux chemins atteint ouvre une lutte, pour
// toujours. Chemin 1 : une montée de division gagnée au classé sur le tapis ; chemin 2 : une quête du mode histoire. Règles :
// src/moteur/luttes-monde.ts (nouvellesLuttes) ; correspondance et textes : REGLES.primeTime.luttes. Annonce : une bulle, et la
// fiche de la lutte s'ouvre à la prochaine visite de #luttes ; « Nouveau » sur sa carte tant que sa fiche n'a pas été vue.
import { REGLES, nouvellesLuttes, trouverLutte } from '../moteur';
import { sauver } from './collection';
import { ETAPES } from './histoire';
import { S } from './ecrans/commun';
import { annoncer } from './ecrans/progression';

const L = REGLES.primeTime.luttes;
/** La fiche à ouvrir à la prochaine visite de #luttes (la dernière lutte débloquée). Lue par ecrans/luttes.ts. */
export let ficheAOuvrir: string | null = null;
export const ficheOuverte = () => { ficheAOuvrir = null; };

/** Les quêtes du mode histoire réussies (les quêtes passées, pas encore réussies, n'en font pas partie). */
export const etapesFaites = (): string[] =>
  ETAPES.filter((e, i) => i < S.collection.histoire.etape && !S.collection.histoire.passees.includes(e.id)).map((e) => e.id);

/**
 * Vérifie les luttes à débloquer et les annonce. `divisionTapis` : la division qu'une montée au classé sur le tapis vient
 * d'atteindre (-1 : aucune). `attenteMs` : laisse d'abord passer la bulle d'une autre annonce (quête réussie…).
 */
export function verifierLuttes(divisionTapis = -1, attenteMs = 0): string[] {
  const c = S.collection, ouvertes = c.luttesOuvertes ?? [];
  const n = nouvellesLuttes(ouvertes, { etapesFaites: etapesFaites(), divisionTapis });
  if (!n.length) return n;
  c.luttesOuvertes = [...ouvertes, ...n];
  sauver(c);
  ficheAOuvrir = n[n.length - 1];
  const titre = n.length === 1 ? L.nouvelle.replace('{nom}', trouverLutte(n[0])?.nom ?? n[0]) : L.nouvelles.replace('{n}', String(n.length));
  const montrer = () => annoncer(titre, L.adresse, L.nouvelleSous);
  if (attenteMs > 0) setTimeout(montrer, attenteMs); else montrer();
  return n;
}
