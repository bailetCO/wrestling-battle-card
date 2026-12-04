// Progrès montrés en fin de combat (audit visuel du 04/12/2026, étape 2) : trois jauges qui se remplissent
// sous le résultat (médailles, quêtes du jour, Pass Lutteur). Même une défaite fait avancer quelque chose.
// Sans affichage : le calcul est ici, le dessin dans src/page/ecrans/fin.ts.
// Chiffres : REGLES.economie (médailles par palier, pièces par palier) et REGLES.pass (points par palier).

import { REGLES } from '../moteur';
import type { Collection } from './collection';
import { palierDe, passDuMois } from './pass';
import { queteDe, quetesDuJour } from './quetes';

// L'état avant le combat, noté juste avant de donner les récompenses.
export interface AvantCombat { medailles: number; pointsPass: number; quetesFaites: number }

export interface JaugeFin {
  cle: 'medailles' | 'quetes' | 'pass';
  titre: string;
  texte: string; // ce qu'il reste à faire
  gain: string; // ce que ce combat a rapporté (vide : rien)
  avant: number; // remplissage avant le combat, de 0 à 1
  apres: number; // remplissage maintenant, de 0 à 1
  lien: string;
}

const quetesFaites = (c: Collection, jour: string) => quetesDuJour(c, jour).filter((q) => q.faite).length;

export function avantCombat(c: Collection, jour: string): AvantCombat {
  return { medailles: c.medailles, pointsPass: passDuMois(c, jour).points, quetesFaites: quetesFaites(c, jour) };
}

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export function jaugesFin(c: Collection, jour: string, av: AvantCombat): JaugeFin[] {
  const E = REGLES.economie;
  const P = REGLES.pass;
  // Médailles : la jauge du prochain palier (5 médailles = des pièces).
  const m = c.medailles % E.medaillesParPalier;
  const gainM = Math.max(0, c.medailles - av.medailles);
  const palierMFranchi = Math.floor(c.medailles / E.medaillesParPalier) > Math.floor(av.medailles / E.medaillesParPalier);
  const reste = E.medaillesParPalier - m;
  const medailles: JaugeFin = {
    cle: 'medailles', titre: 'Médailles', lien: '#collection',
    texte: `Encore ${pluriel(reste, 'médaille')} pour +${E.dollarsParPalier} pièces`,
    gain: gainM ? `+${gainM}${palierMFranchi ? ` · +${E.dollarsParPalier} pièces` : ''}` : '',
    avant: palierMFranchi ? 0 : (av.medailles % E.medaillesParPalier) / E.medaillesParPalier,
    apres: m / E.medaillesParPalier,
  };
  // Quêtes du jour : combien sont réussies, et la prochaine à faire.
  const liste = quetesDuJour(c, jour);
  const faites = liste.filter((q) => q.faite).length;
  const suivante = liste.find((q) => !q.faite);
  const quetes: JaugeFin = {
    cle: 'quetes', titre: 'Quêtes du jour', lien: '#quetes',
    texte: suivante ? `${faites}/${liste.length} · ${queteDe(suivante.id).texte(suivante.param)}` : `${faites}/${liste.length} · toutes réussies !`,
    gain: faites > av.quetesFaites ? `+${faites - av.quetesFaites} réussie${faites - av.quetesFaites > 1 ? 's' : ''}` : '',
    avant: liste.length ? Math.min(av.quetesFaites, faites) / liste.length : 0,
    apres: liste.length ? faites / liste.length : 0,
  };
  // Pass Lutteur : les points vers le palier suivant.
  const points = passDuMois(c, jour).points;
  const palier = palierDe(points);
  const fini = palier >= P.paliers;
  const dansPalier = (x: number) => (palierDe(x) >= P.paliers ? 1 : (x % P.pointsParPalier) / P.pointsParPalier);
  const gainP = Math.max(0, points - av.pointsPass);
  const pass: JaugeFin = {
    cle: 'pass', titre: `${P.nom} · palier ${palier}`, lien: '#pass',
    texte: fini ? 'Dernier palier atteint !' : `Encore ${pluriel(P.pointsParPalier - (points % P.pointsParPalier), 'point')} pour le palier ${palier + 1}`,
    gain: gainP ? `+${pluriel(gainP, 'point')}${palier > palierDe(av.pointsPass) ? ' · palier atteint !' : ''}` : '',
    avant: palier > palierDe(av.pointsPass) ? 0 : dansPalier(av.pointsPass),
    apres: dansPalier(points),
  };
  return [medailles, quetes, pass];
}
