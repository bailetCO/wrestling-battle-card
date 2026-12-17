// Aperçu d'essai du monde ouvert (Corentin, 07/12/2026) : le vrai jeu, avec une partie fictive, coupé du serveur.
// Publié sur claude.ai : la page ne peut joindre aucun autre site (règle de claude.ai), donc ni Firebase ni le relais ;
// sa sauvegarde vit dans le navigateur de l'aperçu, jamais dans le vrai jeu. Rien n'atteint les joueurs ni le serveur.
// Construction : node outils/apercu-jeu/construire.mjs

import './rangement'; // en tout premier : la bêta range ses affaires à part du vrai jeu (même site)
import './garde-reseau'; // ensuite : aucun autre site joignable
import { demarrerPaquets } from './paquets';
import { nouvelleCollection, ouvrirBooster, possede, type Collection } from '../../src/page/collection';
import { equipeDe, placesEquipe } from '../../src/page/mon-equipe';
import { equipeMonde } from '../../src/page/equipe-monde';
import { donnerEquipeDepart } from '../../src/page/depart-beta';
import { creerHasard } from '../../src/moteur/hasard';
import { TUILES, deblocagesOuverts } from '../../src/page/menu';
import { CARTES_BEACH, CARTES_CLASSIQUE, CARTES_NOEL, CARTES_NY, LUTTEURS, REGLES, ouvrirAventuresEssai } from '../../src/moteur';

// Aperçu d'essai : les guichets des aventures en construction (USA Adventure) y sont ouverts ; jamais dans le vrai jeu.
ouvrirAventuresEssai(true);
import { LIEUX } from '../../src/monde/lieux';
import { choixDe, ouvreFenetre } from '../../src/moteur/monde';
import { SCENES, appliquerScene, ouvrirScenes, sceneDe } from './scenes';
const CLE = 'wbc-collection-v1';
const lire = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } };

// Scène d'essai demandée par l'adresse (« #scene=<id> », voir scenes.ts). « neuf » : on efface d'abord la partie fictive.
const scene = sceneDe(/^#scene=([a-z0-9-]+)/.exec(location.hash)?.[1]);
if (scene?.neuf) { try { for (const k of Object.keys(localStorage)) if (k === CLE || k.startsWith('apercu-')) localStorage.removeItem(k); } catch { /* navigation privée */ } }

// Partie fictive : un coach « Testeur » qui a fini le mode histoire (tous les lieux ouverts), avec des pièces.
if (!lire(CLE)) {
  const c = nouvelleCollection();
  c.coach = 'Testeur';
  c.histoire.etape = REGLES.histoire.nbEtapes;
  c.ouverts = [...TUILES, 'fort', 'amis', 'combos', 'enchainement', 'infini', 'equipe'] as typeof c.ouverts;
  c.menusVus = [...TUILES];
  c.deblocagesVus = deblocagesOuverts(c);
  c.dollars = 5000;
  c.carrieres = Math.max(1, c.carrieres); // une carrière finie : le Papa de Coco vient tout de suite (src/moteur/papa-coco.ts)
  c.medailles = 500;
  // Une équipe prête de la série Classique (Corentin, 10/12/2026), seulement pour une partie neuve : une partie de
  // bêta déjà commencée n'est jamais touchée (on est dans « pas de sauvegarde »).
  donnerEquipeDepart(c);
  ecrire(CLE, JSON.stringify(c));
}
// Deux récompenses fictives au Coffre du Vestiaire, une seule fois, pour essayer leur ouverture par-dessus le monde.
const CLE_COFFRE = 'apercu-coffre-v1';
if (!lire(CLE_COFFRE)) {
  try {
    const c = JSON.parse(lire(CLE) ?? '') as Collection;
    const h = creerHasard(8122026);
    c.aOuvrir = [...(c.aOuvrir ?? []), { titre: 'Quête réussie', source: 'quetes', boosters: [ouvrirBooster(c, h, 'classique')] },
      { titre: 'Palier du club', source: 'club', boosters: [ouvrirBooster(c, h, 'rare')] }];
    ecrire(CLE, JSON.stringify(c));
    ecrire(CLE_COFFRE, '1');
  } catch { /* sauvegarde illisible : le jeu s'en occupe */ }
}
// Le Défi du jour demande quelques combats : la partie fictive les a déjà faits (une seule fois).
const CLE_DEFI = 'apercu-defi-v1';
if (!lire(CLE_DEFI)) {
  try {
    const c = JSON.parse(lire(CLE) ?? '') as Collection;
    c.combatsOrdi = Math.max(c.combatsOrdi ?? 0, REGLES.chrono.combatsSansChrono);
    ecrire(CLE, JSON.stringify(c));
    ecrire(CLE_DEFI, '1');
  } catch { /* sauvegarde illisible : le jeu s'en occupe */ }
}
// Mercato saisonnier : la partie fictive a deux cartes de Noël en double (une Légendaire, une Champion du Monde),
// une seule fois, pour essayer l'échange.
const CLE_MERCATO = 'apercu-mercato-v1';
if (!lire(CLE_MERCATO)) {
  try {
    const c = JSON.parse(lire(CLE) ?? '') as Collection;
    for (const r of ['legendaire', 'champion'] as const) {
      const l = CARTES_NOEL.find((x) => x.rarete === r);
      if (l) c.exemplaires[l.id] = Math.max(c.exemplaires[l.id] ?? 0, 3);
    }
    ecrire(CLE, JSON.stringify(c));
    ecrire(CLE_MERCATO, '1');
  } catch { /* sauvegarde illisible : le jeu s'en occupe */ }
}
// Fusion : tri et filtres (signalement de Mathis, 17/12/2026) : des cartes de chaque série, à plusieurs raretés et en
// doubles, une seule fois, pour essayer les filtres de la Forge (rareté, série, nom) et « Tout fusionner ».
const CLE_FUSION = 'apercu-fusion-filtres-v1';
if (!lire(CLE_FUSION)) {
  try {
    const c = JSON.parse(lire(CLE) ?? '') as Collection;
    const lots = [LUTTEURS.slice(0, 18), CARTES_NOEL.slice(0, 4), CARTES_CLASSIQUE.slice(0, 4), CARTES_BEACH.slice(0, 4), CARTES_NY.slice(0, 4)];
    lots.flat().forEach((l, i) => { c.exemplaires[l.id] = Math.max(c.exemplaires[l.id] ?? 0, 1 + (i % 6)); });
    c.dollars = Math.max(c.dollars, 20000);
    ecrire(CLE, JSON.stringify(c));
    ecrire(CLE_FUSION, '1');
  } catch { /* sauvegarde illisible : le jeu s'en occupe */ }
}
// Mon équipe : la partie fictive y met ses premières cartes (une seule fois), pour essayer le choix du lutteur devant
// Cocoach, sur la Route des Nations.
const CLE_EQUIPE = 'apercu-equipe-v1';
if (!lire(CLE_EQUIPE)) {
  try {
    const c = JSON.parse(lire(CLE) ?? '') as Collection;
    if (!equipeDe(c).length) {
      const cartes = Object.keys(c.exemplaires).filter((id) => possede(c, id)).slice(0, placesEquipe(c));
      c.equipe = { ...(c.equipe ?? { coach: null }), lutteurs: cartes };
    }
    ecrire(CLE, JSON.stringify(c));
    ecrire(CLE_EQUIPE, '1');
  } catch { /* sauvegarde illisible : le jeu s'en occupe */ }
}
// L'équipe du monde (cartes à niveaux, 10/12/2026) : la partie fictive est rangée d'avance, une seule fois, et la
// fenêtre qui l'explique est déjà lue (elle se revoit avec la scène « equipe-monde-rangement »).
const CLE_EQUIPE_MONDE = 'apercu-equipe-monde-v1';
if (!lire(CLE_EQUIPE_MONDE)) {
  try {
    const c = JSON.parse(lire(CLE) ?? '') as Collection;
    c.equipeMonde = { ...equipeMonde(c), vu: true };
    ecrire(CLE, JSON.stringify(c));
    ecrire(CLE_EQUIPE_MONDE, '1');
  } catch { /* sauvegarde illisible : le jeu s'en occupe */ }
}
// La scène d'essai : la partie fictive est réglée, puis le monde s'ouvre à l'endroit voulu.
if (scene) {
  try {
    const c = JSON.parse(lire(CLE) ?? '') as Collection;
    appliquerScene(scene, c);
    ecrire(CLE, JSON.stringify(c));
  } catch { /* sauvegarde illisible : le jeu s'en occupe */ }
  location.replace('#monde');
}
const listeDemandee = location.hash === '#scenes';
if (!location.hash || listeDemandee) location.replace('#monde');
window.addEventListener('hashchange', () => { if (location.hash === '#scenes') ouvrirScenes(); });
// Pour les essais automatiques (essai.mjs) : la liste des lieux, de leurs éléments et de leurs choix.
(window as unknown as { __lieux?: unknown }).__lieux = Object.values(LIEUX).map((l) => ({
  id: l.id, objets: l.objets.map((b) => ({ id: b.id, nom: b.nom, porte: b.porte, interieur: b.interieur ?? null, sortie: !!b.sortie, fenetre: ouvreFenetre(b), choix: choixDe(b) })),
}));

// Les personnages se promènent : la place d'un élément en ce moment (la liste ci-dessus garde celle du départ).
(window as unknown as { __porte?: unknown }).__porte = (id: string) => { // d'abord dans le lieu où est le joueur : New York reprend les identifiants de l'archipel
  const ici = (window as unknown as { __monde?: { etat: () => { lieu: string } } }).__monde?.etat().lieu;
  for (const l of [...(ici && LIEUX[ici] ? [LIEUX[ici]] : []), ...Object.values(LIEUX)]) { const b = l.objets.find((o) => o.id === id); if (b) return { x: b.porte.x, z: b.porte.z }; } return null; };
// La place d'un élément en ce moment (où il est, pas l'endroit d'où on lui parle).
(window as unknown as { __place?: unknown }).__place = (id: string) => { for (const l of Object.values(LIEUX)) { const b = l.objets.find((o) => o.id === id); if (b) return { x: b.x, z: b.z }; } return null; };

(window as unknown as { __scenes?: unknown }).__scenes = SCENES.map((s) => ({ id: s.id, lieu: s.lieu ?? null, objet: s.objet ?? null, apres: s.apres ?? null }));

// Le duel éclair en ligne (src/page/ecrans/duel-eclair.ts) : tant que la tuile du Hall n'est pas sur main, l'aperçu le charge lui-même
// (window.__duelEclair l'ouvre).
void demarrerPaquets().then(() => import('../../src/page/main')).then(() => import('../../src/page/ecrans/duel-eclair')).then(() => import('../../src/page/ecrans/personnage')).then((p) => p.remettreCreationPersonnage()).then(() => {
  if (listeDemandee) ouvrirScenes();
  // Scène « carte gagnée » : un booster d'essai s'ouvre dès que le monde est prêt.
  if (scene?.apres !== 'booster') return;
  let essais = 0;
  const attente = window.setInterval(() => {
    const b = (window as unknown as { __booster?: () => void }).__booster;
    if (b) { clearInterval(attente); window.setTimeout(b, 1500); } else if (++essais > 200) clearInterval(attente);
  }, 300);
});
