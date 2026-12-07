// Aperçu d'essai du monde ouvert (Corentin, 07/12/2026) : le vrai jeu, avec une partie fictive, coupé du serveur.
// Publié sur claude.ai : la page ne peut joindre aucun autre site (règle de claude.ai), donc ni Firebase ni le relais ;
// sa sauvegarde vit dans le navigateur de l'aperçu, jamais dans le vrai jeu. Rien n'atteint les joueurs ni le serveur.
// Construction : node outils/apercu-jeu/construire.mjs

import './garde-reseau'; // en premier : aucun autre site joignable
import { demarrerPaquets } from './paquets';
import { nouvelleCollection } from '../../src/page/collection';
import { TUILES, deblocagesOuverts } from '../../src/page/menu';
import { REGLES } from '../../src/moteur';
import { LIEUX } from '../../src/monde/lieux';
import { choixDe, ouvreFenetre } from '../../src/moteur/monde';

const CLE = 'wbc-collection-v1';
const lire = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } };

// Partie fictive : un coach « Testeur » qui a fini le mode histoire (tous les lieux ouverts), avec des pièces.
if (!lire(CLE)) {
  const c = nouvelleCollection();
  c.coach = 'Testeur';
  c.histoire.etape = REGLES.histoire.nbEtapes;
  c.ouverts = [...TUILES, 'fort', 'amis', 'combos', 'enchainement', 'infini', 'equipe'] as typeof c.ouverts;
  c.menusVus = [...TUILES];
  c.deblocagesVus = deblocagesOuverts(c);
  c.dollars = 5000;
  c.medailles = 500;
  ecrire(CLE, JSON.stringify(c));
}
if (!location.hash) location.replace('#monde');
// Pour les essais automatiques (essai.mjs) : la liste des lieux, de leurs éléments et de leurs choix.
(window as unknown as { __lieux?: unknown }).__lieux = Object.values(LIEUX).map((l) => ({
  id: l.id, objets: l.objets.map((b) => ({ id: b.id, nom: b.nom, porte: b.porte, interieur: b.interieur ?? null, sortie: !!b.sortie, fenetre: ouvreFenetre(b), choix: choixDe(b) })),
}));

void demarrerPaquets().then(() => import('../../src/page/main')).then(() => import('../../src/page/ecrans/personnage')).then((p) => p.remettreCreationPersonnage());
