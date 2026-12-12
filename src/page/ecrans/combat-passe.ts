// Bouton provisoire « Passer (victoire) » de l'aperçu d'essai (Corentin, 09/12/2026) : tant que le mode combat n'a pas
// son nouveau modèle, un combat du monde peut être passé comme s'il était gagné. Mêmes règles et mêmes récompenses
// qu'une vraie victoire (voir fin.ts) ; jamais proposé aux joueurs (le bouton n'existe que dans l'aperçu).
import { finAventureSBH } from './mondes';
import { S } from './commun';
import { nbExemplaires, sauver } from '../collection';
import { gagnerObjet, nomObjet } from '../objets';
import { objetRareCombat, objetRareEvenement } from '../objets-rares';
import { finRival } from '../../moteur/rival';
import { finCoureur } from '../../moteur/coureur';
import { finToto } from '../../moteur/toto';
import { carteMystereIle, fantomesDeLaSemaine, finGardien, finIle, finMalik, gardienDe, lundiDe } from '../../moteur';
import { boosterNoel } from '../noel';
import { jourDe } from '../club';
import { REGLES } from '../../moteur/config';
import type { CombatMonde } from '../../moteur/monde';
import { avisFinCombat, carnetCombatPasse } from './collection-monde';

// Applique la victoire et rend la phrase à montrer (null : rien à passer).
export function passerCombatGagne(combat: CombatMonde, ref: { gardien: string | null; ile: number | null }): string | null {
  const c = S.collection;
  let texte: string | null = null;
  if (combat === 'gardien' && ref.gardien) {
    const g = gardienDe(ref.gardien);
    if (!g) return null;
    const r = finGardien(c.ponts, ref.gardien, true, Math.random);
    c.ponts = r.etat; c.dollars += r.pieces;
    if (r.objet) gagnerObjet(c, r.objet);
    texte = `${g.gardien.nom} est battu : +${r.pieces} pièces${r.objet ? `, et un objet : ${nomObjet(r.objet)}` : ''} ! Le passage est libre.`;
  } else if (combat === 'coureur') {
    const r = finCoureur(c.coureur, true);
    c.coureur = r.etat; c.dollars += r.pieces;
    texte = `${REGLES.coureur.nom} est battu : +${r.pieces} pièces.`;
    if (r.quete) texte += objetRareEvenement(c, 'coureur');
  } else if (combat === 'toto') {
    const r = finToto(c.toto, true);
    c.toto = r.etat;
    if (r.objet) gagnerObjet(c, r.objet);
    texte = `${REGLES.toto.nom} : « ${r.texte} »${r.objet ? ` Objet gagné : ${nomObjet(r.objet)}, l’édition spéciale de Coco !` : ''}`;
    if (r.texte) texte += objetRareEvenement(c, 'toto');
  } else if (combat === 'rivalMonde') {
    const r = finRival(c.rivalMonde, true, Math.random);
    c.rivalMonde = r.etat; c.dollars += r.pieces;
    if (r.objet) gagnerObjet(c, r.objet);
    texte = `${REGLES.rivalMonde.nom} est battu : +${r.pieces} pièces${r.objet ? `, et un objet : ${nomObjet(r.objet)}` : ''} !`;
  } else if (combat === 'ileLutteurs' && ref.ile !== null) {
    const jour = jourDe(), r = finIle(c.ileLutteurs, jour, ref.ile, true);
    c.ileLutteurs = r.etat; c.dollars += r.pieces;
    if (r.cadeau) {
      const carte = carteMystereIle(Math.random), nouvelle = nbExemplaires(c, carte) === 0;
      c.exemplaires[carte] = nbExemplaires(c, carte) + 1;
      const evenement = boosterNoel(c, Math.random);
      c.aOuvrir.push({ titre: 'Île des Lutteurs : les cinq lutteurs battus', source: 'quetes', boosters: [{ type: 'recompense', cartes: [carte], nouvelles: nouvelle ? [carte] : [] }, ...(evenement ? [evenement] : [])] });
    }
    const nom = fantomesDeLaSemaine(lundiDe(jour))[ref.ile]?.pseudo ?? 'Le lutteur';
    texte = `${nom} est battu : +${r.pieces} pièces !${r.cadeau ? ' Les cinq lutteurs de la semaine sont battus : ton cadeau t’attend à la boîte aux lettres.' : ''}`;
    if (r.cadeau) texte += finAventureSBH(jour);
  } else if (combat === 'malik') {
    const r = finMalik(c.malik, jourDe(), true);
    c.malik = r.etat; c.dollars += r.pieces;
    texte = `Victoire contre Malik : +${r.pieces} pièces !`;
  }
  else if (combat === 'avis') texte = avisFinCombat(true) || null;
  // Objet rare de la catégorie Combats (les duels de Toto et du Coureur sont des Événements : voir plus haut).
  if (texte && combat !== 'coureur' && combat !== 'toto') texte += objetRareCombat(c, jourDe(), Math.random);
  // Le Carnet des lutteurs : mêmes notes et même carte gagnée qu'après un vrai combat.
  if (texte) { const plus = carnetCombatPasse(combat, ref); if (plus) texte = `${texte} ${plus}`; }
  if (texte) sauver(c);
  return texte;
}
