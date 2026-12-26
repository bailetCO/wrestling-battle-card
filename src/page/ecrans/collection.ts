import { ID_PERSONNAGE } from '../personnage';
import { actionsAChoisir } from '../personnage-quetes';
import { texteCadre } from '../classement';
// Choix du deck, collection et fusion.

import { CARTES_NY, RARETES_NY, CARTES_BEACH, EVENEMENT_BEACH, RARETES_BEACH, BONUS_GRAND_CHAMPION, CARTES_GRAND_CHAMPION, CARTES_CLASSIQUE, CARTES_MARQUES, EVENEMENT_NEMEA, CARTES_NOEL, CHANCES_CLASSIQUE, SERIE_NOEL, TAILLE_SERIE_NOEL, ACTIONS, CARTES_SPECIALES, CHAMPIONS, LUTTEURS, NATIONS, nomLocal, trouverLutteur, NIVEAUX, etoilesPossibles, verifierDeck, coutAction, actionsDebloquees, TAILLE_DECK, REGLES as R_, AMELIORATION_NOEL as R_N, type DefLutteur, type IdAction, type NiveauCarte } from '../../moteur';
import { ICONE, NOM_FAMILLE, effetAction } from '../textes';
import { NOM_RARETE, ORDRE_RARETE, STYLES_CARTE, activerReflets, carteHTML } from '../carte';
import { accesMonde } from './mondes';
import { ongletMonde } from '../../moteur';
import { apparenceDe } from '../portrait';
import { enFragment, debloquerLegendaire, legendaireDe, niveauCompte, gagnerMedailles, choisirDeck, deckDe, defPossede, etoilesDe, fusionPrete, fusionner, prixFusion, gradeDe, nbEtoiles, nbExemplaires, possede, prochaineFusion, sauver, nbFusions, nbStyles, styleDe, doublesPourMaximum, illustrationsDebloquees, illustrationDe, choisirIllustration, trierCartes, type TriCollection } from '../collection';
import { buffDe, carteConnue, classiqueDevoilee, ouvrirBooster } from '../collection';
import { jourParis } from '../phrases-chargement';
import { maintenant } from '../heure';
import { ameliorationNoel, devoileeLe, etoileNoel, evenementNoelEnCours, evoluerNoel, noterAnnonceVue, prixEtoileNoel, queteNoelDu, texteRecompenseNoel } from '../noel';
import { jourDe } from '../club';
import { evenementNemeaEnCours, marquesVisibles, quetesDeCarte } from '../marques';
import { mentionPub } from '../stats-marques';
import { beachVisible, cartesBeachVisibles, evenementBeachEnCours, finBeach, quetesBeach } from '../beach';
import { estAdmin } from '../dev';
import { NOM_SERIE_FILTRE, LUTTEURS_CLASSIQUES, TOTAL_BASE, TOTAL_BEACH, TOTAL_NY, TOTAL_CLASSIQUE, TOTAL_MARQUES, baseClassique, TOTAL_NOEL, cartesHabillees, gagnerStyle, numeroSerie, poserStyle, refusStyle, serieDe, afficherStylePose, styleDe as styleDeSerie, stylePose, type IdSerie, type IdStyle, dosDe } from '../series';
import { jouer } from '../son';
const IMAGES = import.meta.env?.BASE_URL ?? './';
import { blocQuetesJetons } from './marche-noel';
const IMAGES_NOEL = `${import.meta.env?.BASE_URL ?? './'}ui/noel/`;
const IMAGES_CLASSIQUE = `${import.meta.env?.BASE_URL ?? './'}ui/classique/`;
import { buffsPosables, poserBuff } from '../buffs';
import { nomObjet, totalObjets } from '../objets';
import { blocObjets, brancherObjets, contenuObjets, pastillesObjets, surOuvrirObjets } from './objets';
import { choisirOngletObjets } from './boutique-objets';
import { demanderSection } from './defiler';
import { brancherGlissants, glissant } from './glissant';
import { DEV } from '../dev';
import { avecIllustration, carteJoueur, compteur, defJoueur, niveauDe } from './accueil';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, app, echap, enTete, portrait, vignette } from './commun';
import { blocSkinsCarte, brancherSkinsCarte } from './skins';
import { boutonAide, pastilles } from './aide-ecran';
import { revelerPaquet } from './fin';
import { ouvrirTapisLibre } from './tapis-libre';
import { route } from './navigation';
import { histoire, quete } from './progression';
import { icone } from './icones';
import { faceCarte } from '../carte';
import { puissanceDe } from './filtres';
import { FILTRES_FUSION, corrigerFiltres, filtreActif, filtrerFusion, raretesPresentes, seriesPresentes } from '../fusion-filtres';
import { blocCodeCreateur, brancherCodeCreateur } from './createurs';
import { VERROU, equipeVerrouillee, blocEquipeCarte, blocMonEquipe, brancherEquipeCarte, brancherMonEquipe } from './mon-equipe';
import { coachDe, equipeDe, remplacerEquipe, utiliserCarte } from '../mon-equipe';
import { cartePersonneReelle, lireLiensInstagram } from '../instagram';
import { CARTES_AMIS, chargerCartesAmis } from '../cartes-joueurs';
import { niveauCarte } from '../../moteur';

const ICONE_INSTAGRAM = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';

// ---------- Choix du deck ----------

export function fenetreDeck(base: DefLutteur) {
  const def = defPossede(S.collection, base.id);
  const grade = gradeDe(S.collection, base.id);
  const et = etoilesDe(S.collection, base.id);
  let choix: IdAction[] = [...(deckDe(S.collection, def.id) ?? def.actions)];
  const verrouillees = def.deblocages.filter((a) => !def.actionsPossibles.includes(a));
  // L'action de Champion, débloquée au niveau Champion du Monde (au coût normal de l'action).
  const champion = def.actionChampion && !def.actionsPossibles.includes(def.actionChampion) ? def.actionChampion : null;
  const ligne = (a: IdAction, ouverte: boolean, gradeDeblocage = 0) => {
    const fam = ACTIONS[a].famille;
    const cout = ouverte ? coutAction(def, a) : a === champion ? ACTIONS[a].cout : Math.max(R_.fusion.coutMinimum, ACTIONS[a].cout - R_.fusion.reductionDeblocage);
    const etoiles = et[a] ? `<span class="etoiles-action">${'★'.repeat(et[a]!)}</span>` : '';
    return `
      <button class="deck-action ${ouverte ? '' : 'verrouillee'}" ${ouverte ? `data-a="${a}" aria-pressed="false"` : 'disabled'}>
        <span class="ico f-${fam}">${ICONE[fam]}</span>
        <span class="a-nom">${echap(nomLocal(def.nation, a))} ${etoiles}${fam === def.familleSpeciale ? ' <small class="marque-spe">spéciale</small>' : ''}</span>
        <span class="a-fr">${ouverte ? '' : `Débloquée au niveau ${NOM_RARETE[NIVEAUX[gradeDeblocage - 1]]} · `}${echap(ACTIONS[a].nom)} · ${NOM_FAMILLE[fam].toLowerCase()} · ${effetAction(a)}</span>
        <span class="a-cout">${cout}</span>
      </button>`;
  };
  const f = ouvrirFenetre(`
    <h2>Actions de ${echap(def.nom)}</h2>
    <p>Choisis ${TAILLE_DECK} actions parmi les ${def.actionsPossibles.length} débloquées, dont au moins une de la famille de son action spéciale (${NOM_FAMILLE[def.familleSpeciale].toLowerCase()}). Chaque niveau de rareté donne une action de plus (Champion du Monde : toutes), qui coûte 1 d'endurance de moins. Au niveau Champion du Monde, la carte gagne aussi son <b>action de Champion</b>.</p>
    <div class="deck-liste">
      ${def.actionsPossibles.map((a) => ligne(a, true)).join('')}
      ${verrouillees.map((a) => ligne(a, false, def.deblocages.indexOf(a) + 2)).join('')}
      ${champion ? ligne(champion, false, NIVEAUX.length) : ''}
    </div>
    <p class="deck-etat" aria-live="polite"></p>
    <div class="deck-boutons">
      <button class="principal" data-enregistrer>Enregistrer le deck</button>
      <button class="secondaire" data-defaut>Revenir aux 4 actions de base</button>
      <button class="lien" data-fermer>Annuler</button>
    </div>`, true);
  void grade;
  const maj = () => {
    f.querySelectorAll<HTMLButtonElement>('[data-a]').forEach((b) => {
      const pris = choix.includes(b.dataset.a as IdAction);
      b.classList.toggle('pris', pris);
      b.setAttribute('aria-pressed', String(pris));
    });
    const erreur = verifierDeck(def, choix);
    const etat = f.querySelector<HTMLElement>('.deck-etat')!;
    etat.textContent = `${choix.length}/${TAILLE_DECK} actions choisies.${erreur && choix.length === TAILLE_DECK ? ` ${erreur}` : ''}`;
    f.querySelector<HTMLButtonElement>('[data-enregistrer]')!.disabled = !!erreur;
  };
  f.querySelectorAll<HTMLButtonElement>('[data-a]').forEach((b) =>
    b.addEventListener('click', () => {
      const a = b.dataset.a as IdAction;
      if (choix.includes(a)) choix = choix.filter((x) => x !== a);
      else if (choix.length < TAILLE_DECK) choix.push(a);
      maj();
    }),
  );
  f.querySelector('[data-enregistrer]')!.addEventListener('click', () => {
    if (choisirDeck(S.collection, def.id, choix)) return;
    sauver(S.collection);
    quete({ type: 'deck', lutteur: def.id });
    histoire({ type: 'deck' });
    fermerFenetre();
    route();
  });
  f.querySelector('[data-defaut]')!.addEventListener('click', () => {
    delete S.collection.decks[def.id];
    sauver(S.collection);
    fermerFenetre();
    route();
  });
  maj();
}


// ---------- Collection ----------

export const TRIS: { id: TriCollection; nom: string }[] = [
  { id: 'rarete', nom: 'Rareté de base' }, { id: 'nation', nom: 'Nation' },
  { id: 'fusions', nom: 'Fusions' }, { id: 'niveau', nom: 'Rareté actuelle' },
];

// Toutes les cartes qu'un joueur peut posséder : les 120 lutteurs, les 12 Champions du Monde et la
// carte secrète de Darius.
// Toutes les cartes, y compris les cartes spéciales ajoutées en cours de partie (cartes des créateurs).
export const cartes = (): DefLutteur[] => [...LUTTEURS, ...CHAMPIONS, ...CARTES_SPECIALES];

// Les groupes de cartes de la collection, selon le tri choisi.
// Sans aucun Champion du Monde, leur groupe est tout en bas ; dès le premier, il remonte en haut (tris
// par rareté seulement). Dans chaque groupe, les cartes à gagner sont cachées derrière « Voir plus »
// (sauf le groupe « À gagner » du tri par fusions, qui n'a que celles-là).
export const groupesDeplies = new Set<string>();
const TITRE_PERSONNAGE = 'Mon lutteur'; // section de ma carte, dans l'onglet « Personnage » (04/12/2026)
const FAMILLES = ['Créateurs', 'Teams', 'Coachs renommés'];
export function groupesCollection(): { titre: string; liste: DefLutteur[]; replie: boolean }[] {
  // Retours de Corentin du 28/11/2026 : les 12 Champions du Monde sont rangés à leur place, en tête,
  // dans les tris par rareté (même sans en posséder) ; les cartes de créateurs et la carte secrète de
  // Darius (n'apparaît qu'une fois gagnée) ont leur propre section, « Créateurs ».
  const speciales = CARTES_SPECIALES.filter((l) => possede(S.collection, l.id) && l.id !== ID_PERSONNAGE);
  // Familles de l'onglet Créateurs (02/12/2026) : créateurs de contenu, clubs (« Team »), coachs renommés (« Coach »).
  const famille = (l: DefLutteur) => (l.origine.startsWith('Team') ? 'Teams' : l.origine.startsWith('Coach') ? 'Coachs renommés' : 'Créateurs');
  const createurs = ['Créateurs', 'Teams', 'Coachs renommés'].map((t) => ({ titre: t, liste: speciales.filter((l) => famille(l) === t) })).filter((g) => g.liste.length);
  // La carte Personnage (29/11/2026) a sa section, tout en haut, quel que soit le tri.
  const perso = CARTES_SPECIALES.filter((l) => l.id === ID_PERSONNAGE && possede(S.collection, l.id));
  const monLutteur = perso.length ? [{ titre: TITRE_PERSONNAGE, liste: perso }] : [];
  const champions = { titre: 'Champions du Monde', liste: [...CHAMPIONS] };
  const tri = S.collection.tri;
  let groupes: { titre: string; liste: DefLutteur[] }[];
  if (tri === 'niveau') {
    // Rareté actuelle : les cartes montées en Champion du Monde rejoignent les 12 Champions, en tête.
    const base = groupesBase();
    const fusionnes = base.find((g) => g.titre === NOM_RARETE.champion)?.liste ?? [];
    groupes = [{ titre: 'Champions du Monde', liste: [...fusionnes, ...CHAMPIONS] }, ...createurs, ...base.filter((g) => g.titre !== NOM_RARETE.champion)];
  } else if (tri === 'rarete') groupes = [champions, ...createurs, ...groupesBase()];
  else groupes = [...groupesBase(), champions, ...createurs];
  // Dans chaque section (retour de Corentin du 29/11/2026) : les cartes possédées d'abord, de la plus
  // puissante à la moins puissante (puissance à leur rareté actuelle), puis les cartes à gagner, aussi
  // par puissance. Une carte fusionnée reste dans la section de sa rareté de départ.
  if (tri !== 'fusions') for (const g of groupes) g.liste = trierParPuissance(g.liste);
  groupes = [...monLutteur, ...groupes];
  return groupes.map((g) => ({ ...g, replie: g.titre !== 'À gagner' && !groupesDeplies.has(g.titre) }));
}

export function trierParPuissance(liste: DefLutteur[]): DefLutteur[] {
  return trierCartes(liste, (l) => possede(S.collection, l.id), (l) => puissanceDe(l, possede(S.collection, l.id) ? niveauDe(l.id) : l.rarete));
}

export function groupesBase(): { titre: string; liste: DefLutteur[] }[] {
  const tri = S.collection.tri;
  const rangBase = (l: DefLutteur) => ORDRE_RARETE.indexOf(l.rarete);
  if (tri === 'nation') {
    return NATIONS.map((n) => ({ titre: n.nom, liste: LUTTEURS.filter((l) => l.nation === n.id).sort((a, b) => rangBase(a) - rangBase(b)) }));
  }
  if (tri === 'niveau') {
    return [...NIVEAUX].reverse().map((niv) => ({
      titre: NOM_RARETE[niv],
      liste: LUTTEURS.filter((l) => (possede(S.collection, l.id) ? niveauDe(l.id) : l.rarete) === niv),
    })).filter((g) => g.liste.length);
  }
  if (tri === 'fusions') {
    const miens = LUTTEURS.filter((l) => possede(S.collection, l.id))
      .sort((a, b) => nbFusions(S.collection, b.id) - nbFusions(S.collection, a.id) || rangBase(a) - rangBase(b));
    const autres = LUTTEURS.filter((l) => !possede(S.collection, l.id));
    return [{ titre: 'Les plus fusionnées', liste: miens }, { titre: 'À gagner', liste: autres }].filter((g) => g.liste.length);
  }
  return ORDRE_RARETE.map((r) => ({ titre: NOM_RARETE[r], liste: LUTTEURS.filter((l) => l.rarete === r) }));
}

// ---------- Séries (étape 2, 02/12/2026) : un onglet par série en haut de la Collection ----------
// null : pas encore choisi ; la Collection s'ouvre alors sur l'onglet par défaut (voir ongletsSeries).
let ongletSerie: IdSerie | 'objets' | null = null;
export function choisirSerie(s: IdSerie) { ongletSerie = s; collectionOuverte = true; }
surOuvrirObjets(() => { ongletSerie = 'objets'; collectionOuverte = true; });
// Mon équipe en haut (étape 3, 04/12/2026) : la collection se dévoile avec un bouton sous l'équipe et le coach.
// Prime Time (famille Collection, 18/12/2026) : couché, Mon équipe tient sur une ligne ; la collection est ouverte d'emblée.
// Dans le monde et le Hall (Or & Émail), elle reste repliée sous Mon équipe comme avant.
let collectionOuverte = typeof document !== 'undefined' && !document.body.classList.contains('dans-monde') && !document.body.classList.contains('dans-hall');
const ILLUS_BASE = () => cartes().filter((l) => serieDe(l.id) === 'base' && !baseClassique(l.id));
// Illustrations obtenues d'une liste de cartes : de la rareté de départ à la rareté atteinte.
function illustrationsObtenues(liste: DefLutteur[]): number {
  let n = 0;
  for (const l of liste) {
    if (!possede(S.collection, l.id) || S.collection.toutDebloque) continue;
    const max = NIVEAUX.indexOf(niveauDe(l.id));
    for (let i = NIVEAUX.indexOf(l.rarete); i <= max; i++) if (numeroSerie(l.id, NIVEAUX[i])) n++;
  }
  return n;
}
// Compteurs des collections (Profil › Statistiques et onglets de la Collection, 04/12/2026) : illustrations
// obtenues sur le total, pour chaque collection qui en compte.
export function compteCollections(): { id: IdSerie; nom: string; n: number; total: number }[] {
  return [
    { id: 'classique', nom: 'Classique', n: illustrationsObtenues([...CARTES_CLASSIQUE, ...LUTTEURS_CLASSIQUES]), total: TOTAL_CLASSIQUE },
    { id: 'noel', nom: 'Noël', n: illustrationsObtenues(CARTES_NOEL), total: TOTAL_NOEL },
    { id: 'base', nom: 'Série de base', n: illustrationsObtenues(ILLUS_BASE()), total: TOTAL_BASE },
    ...(marquesOuvertes() ? [{ id: 'marques' as IdSerie, nom: 'Marques & Sponsors', n: illustrationsObtenues(CARTES_MARQUES), total: TOTAL_MARQUES }] : []),
    ...(beachOuverte() ? [{ id: 'beach' as IdSerie, nom: 'Beach Wrestling Summer', n: illustrationsObtenues(CARTES_BEACH), total: TOTAL_BEACH }] : []),
    ...(nyOuverte() ? [{ id: 'ny' as IdSerie, nom: 'New York', n: illustrationsObtenues(CARTES_NY), total: TOTAL_NY }] : []),
  ];
}
// Série Beach Wrestling Summer (07/12/2026) : visible dès le début de l'événement (aperçu pour l'administrateur), et pour
// toujours dès qu'une de ses cartes est gagnée.
const beachOuverte = () => beachVisible(jourDe(), estAdmin()) || CARTES_BEACH.some((l) => possede(S.collection, l.id));
// Série New York : l'onglet apparaît dès que Darius a appelé le joueur vers New York (mi-parcours de Saint-Barth,
// src/moteur/mondes.ts), ou dès qu'une de ses cartes est gagnée ; toujours pour l'administrateur.
const nyOuverte = () => estAdmin() || ongletMonde(accesMonde('usa')) || CARTES_NY.some((l) => possede(S.collection, l.id));
// Collection Marques & Sponsors (05/12/2026) : visible dès le début de l'événement Nemea (aperçu pour l'administrateur),
// et pour toujours dès qu'une de ses cartes est gagnée.
const marquesOuvertes = () => marquesVisibles(jourDe(), estAdmin()) || CARTES_MARQUES.some((l) => possede(S.collection, l.id));
// Doubles de toutes les collections (exemplaires en plus du premier).
export const doublesToutes = () => [...new Map([...cartes(), ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_MARQUES, ...CARTES_BEACH].map((l) => [l.id, l])).keys()]
  .reduce((n, id) => n + Math.max(0, nbExemplaires(S.collection, id) - 1), 0);
function ongletsSeries(): string {
  const persos = groupesCollection().some((g) => g.titre === TITRE_PERSONNAGE) || CARTES_AMIS.length > 0;
  // Du plus récent au plus ancien (Corentin, 03/12/2026).
  const liste: { id: IdSerie | 'objets'; nom: string; info: string; ico?: string }[] = [
    // Édition Grand Champion (07/12/2026) : pour l'instant, seulement pour l'administrateur.
    ...(estAdmin() ? [{ id: 'grandchampion' as IdSerie, nom: 'Grand Champion', ico: 'createur', info: 'admin' }] : []),
    ...(nyOuverte() ? [{ id: 'ny' as IdSerie, nom: 'New York', info: `${illustrationsObtenues(CARTES_NY)}/${String(TOTAL_NY).padStart(3, '0')}` }] : []),
    ...(beachOuverte() ? [{ id: 'beach' as IdSerie, nom: 'Beach', ico: 'beach', info: `${illustrationsObtenues(CARTES_BEACH)}/${String(TOTAL_BEACH).padStart(3, '0')}` }] : []),
    ...(marquesOuvertes() ? [{ id: 'marques' as IdSerie, nom: 'Marques & Sponsors', ico: 'marques', info: `${illustrationsObtenues(CARTES_MARQUES)}/${String(TOTAL_MARQUES).padStart(3, '0')}` }] : []),
    ...(() => { const [cl, no] = compteCollections(); return [
      { id: cl.id, nom: 'Classique', ico: 'serie-classique', info: `${cl.n}/${String(cl.total).padStart(3, '0')}` },
      { id: no.id, nom: 'Noël', ico: 'serie-noel', info: `${no.n}/${String(no.total).padStart(3, '0')}` }]; })(),
    ...(persos ? [{ id: 'personnage' as IdSerie, nom: 'Personnage', ico: 'personnage-rouge', info: CARTES_AMIS.length ? `${CARTES_AMIS.length} ami${CARTES_AMIS.length > 1 ? 's' : ''}` : '' }] : []),
    { id: 'createurs', nom: 'Créateurs', ico: 'createur', info: '' }, // toujours là : on y entre un code créateur (02/12/2026)
    { id: 'base', nom: 'Série de base', ico: 'serie-base', info: `${compteCollections()[2].n}/${TOTAL_BASE}` },
    // Objets de lutteur (05/12/2026) : l'inventaire, dès qu'un objet est gagné.
    ...(totalObjets(S.collection) ? [{ id: 'objets' as const, nom: 'Objets', ico: 'objet-maillot-attaque', info: `${totalObjets(S.collection)}` }] : []),
  ];
  // Onglet par défaut : la collection de l'événement en cours, sinon le premier à gauche (Corentin, 03/12/2026).
  if (!liste.some((o) => o.id === ongletSerie)) ongletSerie = evenementBeachEnCours(jourParis(maintenant())) && beachOuverte() ? 'beach' : evenementNemeaEnCours(jourParis(maintenant())) && marquesOuvertes() ? 'marques' : evenementNoelEnCours(jourParis(maintenant())) ? 'noel' : liste[0].id;
  return `<nav class="onglets-classement onglets-series marge" role="tablist" aria-label="Séries">${liste.map((o) => `<button type="button" role="tab" class="${ongletSerie === o.id ? 'actif' : ''}" aria-selected="${ongletSerie === o.id}" data-serie="${o.id}">${o.ico ? `<span>${icone(o.ico)} ${o.nom}</span>` : o.nom}${o.info ? `<small>${o.info}</small>` : ''}</button>`).join('')}</nav>`;
}

// Quête de Noël de la semaine (02/12/2026) : objectif, progression, récompense.
// Onglet Créateurs : les créateurs débloqués par un code, et le chemin vers leurs défis (leur carte se gagne
// en les battant dans « Challenge ton Créateur »).
function blocCreateursDebloques(): string {
  const crs = S.collection.createurs;
  if (!crs.length) return '<p class="note marge">Entre le code d\'un créateur pour débloquer ses défis : bats-le pour gagner sa carte.</p>';
  const sans = crs.filter((cr) => !possede(S.collection, `createur-${cr.code.toLowerCase()}`));
  return `<section class="bloc"><p>Créateurs débloqués : <b>${crs.map((cr) => echap(cr.nom)).join(', ')}</b>.${sans.length ? ` Bats ${sans.map((cr) => echap(cr.nom)).join(', ')} pour gagner ${sans.length > 1 ? 'leurs cartes' : 'sa carte'}.` : ''}</p>
    <a class="principal lien-bouton" href="#challenges">Relever leurs défis</a></section>`;
}

export function blocQueteNoel(): string {
  const q = queteNoelDu(jourDe());
  if (!q) return '';
  const fait = S.collection.noel.faites.includes(q.id);
  const n = Math.min(q.but, S.collection.noel.progres[q.id] ?? 0);
  const fin = new Date(`${q.fin}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  return `<div class="quete-noel${fait ? ' faite' : ''}" style="background-image:linear-gradient(90deg, rgba(6,17,39,.92) 0%, rgba(6,17,39,.7) 45%, rgba(6,17,39,0) 75%), url('${IMAGES_NOEL}quete-semaine.webp')"><small>❄ Quête de Noël de la semaine · jusqu'au ${fin}</small>
    <b>${echap(q.titre)}</b>
    <span class="qn-jauge"><i style="width:${Math.round((n / q.but) * 100)}%"></i></span>
    <span>${fait ? '✓ Réussie' : `${n}/${q.but}`} · récompense : ${texteRecompenseNoel(q.recompense)}</span></div>`;
}

// Améliorer ses cartes de la série Noël avec des pièces (02/12/2026) : évolution en Champion du Monde,
// ou une étoile sur une action (en plus de la fusion avec des doubles).
// Aussi pour la collection classique (Corentin, 03/12/2026 : mêmes prix).
function blocAmeliorerNoel(serie: DefLutteur[] = CARTES_NOEL): string {
  const miennes = serie.filter((l) => possede(S.collection, l.id));
  if (!miennes.length) return '';
  const lignes = miennes.map((l) => {
    const a = ameliorationNoel(S.collection, l.id);
    const niv = niveauDe(l.id);
    const bouton = !a ? '<small>Au maximum ✓</small>'
      : a.type === 'champion' ? `<button class="${S.collection.dollars >= a.prix ? 'principal' : 'secondaire'} petit-bouton" data-evoluer-noel="${l.id}" ${S.collection.dollars >= a.prix ? '' : 'disabled'}>Champion · ${a.prix} pièces</button>`
      : `<button class="secondaire petit-bouton" data-etoile-noel="${l.id}">Étoile · dès ${Math.min(...a.actions.map((x) => prixEtoileNoel(S.collection, l.id, x) ?? Infinity))} pièces</button>`;
    return `<li class="fusion-ligne"><span class="fusion-info"><b>${echap(l.nom)}</b><em>${NOM_RARETE[niv]} · ★${nbEtoiles(S.collection, l.id)}</em></span>${bouton}</li>`;
  }).join('');
  return `<section class="groupe ameliorer-noel"><h2>Améliorer avec des pièces <small>${S.collection.dollars} pièces</small></h2>
    <p class="note">Une Légendaire devient Champion du Monde pour ${R_N.prixChampion} pièces. Un Champion gagne une étoile (−1 au coût d'une action) pour ${R_N.prixEtoiles.join(', ')} pièces (1re, 2e, 3e étoile de l'action). La fusion avec des doubles reste possible.</p>
    <ul class="fusion-liste">${lignes}</ul></section>`;
}

// Onglet de la série Noël : ses cartes (possédées ou à gagner), les cartes à venir, les styles à poser
// et les cartes habillées du style Noël (à la fin de la série).
function contenuNoel(): string {
  noterAnnonceVue(S.collection, 'evt-noel'); // le joueur a vu l'événement : plus d'écran d'annonce
  const st = S.collection.stylesSerie;
  const stock = st.stock.noel ?? 0;
  const aVenir = TAILLE_SERIE_NOEL - SERIE_NOEL.filter((x) => x.illustree && devoileeLe(x.id, jourDe())).length;
  const habillees = cartesHabillees(st, 'noel').filter((id) => carteConnue(id));
  return `
    <section class="groupe serie-noel">
      <h2><img class="titre-serie" src="${IMAGES_NOEL}serie-noel.webp" alt=""> Série Noël <small>${CARTES_NOEL.filter((l) => possede(S.collection, l.id)).length}/${TAILLE_SERIE_NOEL} cartes</small></h2>
      <p class="note">Les versions Noël des cartes créateurs. Elles se gagnent pendant l'événement de Noël (cadeaux, quêtes, boutique, booster du 24 décembre).</p>
      ${blocQueteNoel()}
      ${blocQuetesJetons(jourDe())}
      ${stock ? `<div class="bandeau-bonus style-a-poser"><span>Tu as <b>${stock}</b> style${stock > 1 ? 's' : ''} Noël à poser sur la carte de ton choix.</span><button class="principal" data-habiller="noel">Habiller une carte</button></div>` : ''}
      ${glissant('col:noel', [...CARTES_NOEL.filter((l) => devoileeLe(l.id, jourDe()) || possede(S.collection, l.id)).map((l) => miniCarteCollection(l)), ...(aVenir > 0 ? [`<div class="mini-carte a-venir" style="background-image:url('${IMAGES_NOEL}a-venir.webp')"><b>${aVenir}</b><small>carte${aVenir > 1 ? 's' : ''} à venir</small></div>`] : [])])}
    </section>
    ${blocAmeliorerNoel()}
    <section class="groupe">
      <h2>Cartes habillées <small>${habillees.length}</small></h2>
      ${habillees.length ? glissant('col:habillees', habillees.map((id) => miniCarteCollection(trouverLutteur(id))))
        : '<p class="note">Les cartes que tu habilles du style Noël (neige et père Noël) apparaissent aussi ici. Elles restent dans leur série.</p>'}
    </section>`;
}

// Onglet de la collection classique (Corentin, 03/12/2026) : les 12 cartes (possédées ou à gagner), toute l'année
// dans les boosters, et l'amélioration avec des pièces.
// Épiques et légendaires de la série de base, au modèle classique (Corentin, 03/12/2026) : elles se gagnent
// comme avant (boosters, fusion) ; celles à gagner sont derrière « Voir plus », comme dans la série de base.
const TITRE_BASE_CLASSIQUE = 'Série de base';
function groupeBaseClassique(): string {
  const n = LUTTEURS_CLASSIQUES.filter((l) => possede(S.collection, l.id)).length;
  const liste = trierParPuissance(LUTTEURS_CLASSIQUES);
  const aGagner = liste.filter((l) => !possede(S.collection, l.id));
  // Menu glissant (06/12/2026) : toutes les cartes, celles gagnées d'abord ; plus de « Voir plus ».
  const triees = [...liste.filter((l) => possede(S.collection, l.id)), ...aGagner];
  return `<section class="groupe serie-classique"><h2>${TITRE_BASE_CLASSIQUE} <small>${n}/${LUTTEURS_CLASSIQUES.length} cartes</small></h2>
    <p class="note">Les épiques et légendaires de la série de base, au modèle classique. Elles se gagnent toujours dans les boosters et par la fusion.</p>
    ${glissant('col:base-classique', triees.map((l) => miniCarteCollection(l)))}</section>`;
}

// Onglet Marques & Sponsors (05/12/2026) : les cartes des marques partenaires et, pendant l'événement Nemea, les
// 5 quêtes de chaque carte (une quête réussie = un exemplaire ; 5 exemplaires = Champion du Monde par la fusion).
const IMAGES_MARQUES = `${import.meta.env?.BASE_URL ?? './'}marques/`;
// Bannières des fondateurs de Nemea (Corentin, 06/12/2026) : en haut du bloc de quêtes de leur carte.
export const BANNIERES_FONDATEURS: Record<string, string> = { 'marque-nemea-marwan': 'nemea-marwan', 'marque-nemea-johnny': 'nemea-johnny' };
const dateCourte = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');
function contenuMarques(): string {
  const jour = jourDe();
  const enCours = evenementNemeaEnCours(jour);
  const avant = jour < EVENEMENT_NEMEA.debut;
  const n = CARTES_MARQUES.filter((l) => possede(S.collection, l.id)).length;
  const periode = `du ${dateCourte(EVENEMENT_NEMEA.debut)} au ${dateCourte(EVENEMENT_NEMEA.fin)}`;
  const etat = enCours ? `Événement en cours, ${periode}.` : avant ? `Événement ${periode}${estAdmin() ? ' (aperçu administrateur : les joueurs ne voient pas encore cet onglet)' : ''}.` : `L'événement est terminé (${periode}) : les cartes gagnées restent à toi.`;
  const blocs = glissant('col:marques', CARTES_MARQUES.map((l) => {
    const qs = quetesDeCarte(S.collection, l.id);
    const faites = qs.filter((q) => q.faite).length;
    const banniere = BANNIERES_FONDATEURS[l.id];
    return `<div class="marque-carte">
      ${banniere ? `<img class="marque-banniere" src="${IMAGES}ui/evenements/${banniere}.webp" alt="${echap(l.nom)}, fondateur de Nemea" loading="lazy" decoding="async">` : ''}
      <div class="grille-mini miniatures">${miniCarteCollection(l)}</div>
      <div class="marque-quetes"><h3>${echap(l.nom)} <small>${faites}/${qs.length} quêtes</small></h3>
        <ul>${qs.map((q) => `<li class="${q.faite ? 'faite' : ''}"><i>${q.faite ? '✓' : '•'}</i>${echap(q.titre)}${q.faite ? '' : ` <small>${q.progres}/${q.but}</small>`}${EVENEMENT_NEMEA.objets.quetes[q.id] ? ` <small class="q-objet">+ ${nomObjet(EVENEMENT_NEMEA.objets.quetes[q.id])}</small>` : ''}</li>`).join('')}</ul>
      </div></div>`;
  }), { parPage: 1, classe: 'marque-page' });
  return `
    <section class="groupe serie-marques">
      <h2><img class="titre-serie" src="${IMAGES_MARQUES}nemea-logo.webp" alt=""> Marques &amp; Sponsors <small>${n}/${CARTES_MARQUES.length} cartes</small></h2>
      ${mentionPub('nemea')}
      <p class="note">Les cartes de nos marques partenaires. <b>Nemea</b> : ${etat} Chaque quête réussie donne un exemplaire de sa carte et un objet Nemea ; avec les 5, ta carte monte Champion du Monde par la fusion.</p>
      ${blocs}
      ${enCours || (avant && estAdmin()) ? `<div class="stand-nemea"><p><span class="badge-nemea">Nemea</span> <b>Stand Nemea</b> : objets Nemea I (${EVENEMENT_NEMEA.objets.stand[1]} pièces) et II (${EVENEMENT_NEMEA.objets.stand[2]} pièces), jusqu'au ${dateCourte(EVENEMENT_NEMEA.fin)}, dans la Boutique (Objets de lutteur, onglet Nemea). Chaque quête donne aussi un objet Nemea.${avant ? ' <small>(aperçu administrateur)</small>' : ''}</p><button class="achat" data-stand-nemea>Ouvrir le stand</button></div>` : ''}
    </section>`;
}

// Série Beach Wrestling Summer (07/12/2026) : les cartes rangées par rareté (une bande par rareté), les quêtes de
// l'événement et les moyens de gagner les cartes.
// Onglet New York : les cinq champions de quartier, l'Épique puis la Légendaire ; les cartes gagnées d'abord.
function contenuNY(): string {
  const n = CARTES_NY.filter((l) => possede(S.collection, l.id)).length;
  const bandes = RARETES_NY.map((r) => {
    const liste = CARTES_NY.filter((l) => l.rarete === r);
    const triees = [...liste.filter((l) => possede(S.collection, l.id)), ...liste.filter((l) => !possede(S.collection, l.id))];
    return `<h3 class="beach-rarete">${NOM_RARETE[r]} <small>${liste.filter((l) => possede(S.collection, l.id)).length}/${liste.length}</small></h3>
      ${glissant(`col:ny:${r}`, triees.map((l) => miniCarteCollection(l)))}`;
  }).join('');
  return `
    <section class="groupe serie-ny">
      <h2>New York <small>${n}/${CARTES_NY.length} cartes</small></h2>
      <p class="note">Les cinq champions de quartier de New York. L'Épique se gagne en battant le champion dans son arène, la Légendaire à son étage de la grande montée de la Tour des Champions.</p>
      ${bandes}
    </section>`;
}
function contenuBeach(): string {
  const jour = jourDe();
  const enCours = evenementBeachEnCours(jour);
  const avant = jour < EVENEMENT_BEACH.debut;
  const pc = (x: number) => `${Math.round(x * 100)} %`;
  const visibles = [...new Map([...cartesBeachVisibles(jour, estAdmin()), ...CARTES_BEACH.filter((l) => possede(S.collection, l.id))].map((l) => [l.id, l])).values()];
  const n = visibles.filter((l) => possede(S.collection, l.id)).length;
  const debut = dateCourte(EVENEMENT_BEACH.debut);
  const etat = enCours ? `Événement en cours depuis le ${debut}.` : avant ? `Événement à partir du ${debut}${estAdmin() ? ' (aperçu administrateur : les joueurs ne voient pas encore cet onglet)' : ''}.`
    : `L'événement est terminé${finBeach() ? ` (le ${dateCourte(finBeach()!)})` : ''} : les cartes gagnées restent à toi.`;
  const bandes = RARETES_BEACH.map((r) => {
    const liste = visibles.filter((l) => l.rarete === r);
    if (!liste.length) return '';
    const triees = [...liste.filter((l) => possede(S.collection, l.id)), ...liste.filter((l) => !possede(S.collection, l.id))];
    return `<h3 class="beach-rarete">${NOM_RARETE[r]} <small>${liste.filter((l) => possede(S.collection, l.id)).length}/${liste.length}</small></h3>
      ${glissant(`col:beach:${r}`, triees.map((l) => miniCarteCollection(l)))}`;
  }).join('');
  const qs = quetesBeach(S.collection, jour);
  const D = EVENEMENT_BEACH.dansBoosters.chances;
  const B = EVENEMENT_BEACH.boosters;
  return `
    <section class="groupe serie-beach">
      <h2>Beach Wrestling Summer <small>${n}/${visibles.length} cartes</small></h2>
      <p class="note">${etat} 5 cartes par personne, une par rareté : chaque carte garde sa rareté (pas de montée par la fusion). ${enCours || (avant && estAdmin()) ? `Pour les gagner : dans les boosters (classique ${pc(D.classique)}, rare ${pc(D.rare)}, épique ${pc(D.epique)} de chances d'y trouver une carte Beach), avec les quêtes ci-dessous, ou avec les boosters Beach de la Boutique (${B.classique.prix}, ${B.rare.prix} et ${B.epique.prix} pièces).` : ''}</p>
      ${bandes}
      ${enCours || (avant && estAdmin()) ? `<div class="beach-quetes"><h3>Quêtes de l'événement <small>${qs.filter((q) => q.faite).length}/${qs.length}</small></h3>
        <ul>${qs.map((q) => `<li class="${q.faite ? 'faite' : ''}"><i>${q.faite ? '✓' : '•'}</i>${echap(q.titre)} <small>${q.faite ? '' : q.ouverte ? `${q.progres}/${q.but} · ` : `dès le ${dateCourte(q.des)} · `}carte ${NOM_RARETE[q.rarete].toLowerCase()}</small></li>`).join('')}</ul></div>` : ''}
    </section>`;
}

// Édition Grand Champion (07/12/2026) : aperçu administrateur ; les moyens de les gagner viendront dans une prochaine étape.
function contenuGrandChampion(): string {
  return `
    <section class="groupe serie-grand-champion">
      <h2>Édition Grand Champion <small>${CARTES_GRAND_CHAMPION.filter((l) => possede(S.collection, l.id)).length}/${CARTES_GRAND_CHAMPION.length} cartes</small></h2>
      <p class="note">Aperçu administrateur : les joueurs ne voient pas encore cet onglet. Les champions de MMA de la Team Boxing Squad, au-dessus des Champions du Monde (+${Math.round(BONUS_GRAND_CHAMPION * 100)} %).</p>
      ${glissant('col:grandchampion', CARTES_GRAND_CHAMPION.map((l) => miniCarteCollection(l)))}
    </section>`;
}

function contenuClassique(): string {
  const pc = (x: number) => `${Math.round(x * 100)} %`;
  // Cartes dévoilées avec leur carte Noël (04/12/2026) : les autres « à venir », sauf celles déjà gagnées.
  const visibles = CARTES_CLASSIQUE.filter((l) => classiqueDevoilee(l.id, jourDe()) || possede(S.collection, l.id) || estAdmin()); // l'administrateur voit aussi les cartes cachées (07/12/2026)
  const aVenir = CARTES_CLASSIQUE.length - visibles.length;
  const n = visibles.filter((l) => possede(S.collection, l.id)).length;
  const triees = [...visibles.filter((l) => possede(S.collection, l.id)), ...visibles.filter((l) => !possede(S.collection, l.id))];
  return `
    <section class="groupe serie-classique">
      <h2><img class="titre-serie" src="${IMAGES_CLASSIQUE}serie-classique.webp" alt=""> Collection classique <small>${n}/${visibles.length} cartes</small></h2>
      <p class="note">Les créateurs et lutteurs de la communauté, dans l'arène WBC. Toute l'année, chaque booster peut en contenir une : classique ${pc(CHANCES_CLASSIQUE.classique)}, rare ${pc(CHANCES_CLASSIQUE.rare)}, épique ${pc(CHANCES_CLASSIQUE.epique)}.</p>
      ${glissant('col:classique', [...triees.map((l) => miniCarteCollection(l)), ...(aVenir > 0 ? [`<div class="mini-carte a-venir" style="background-image:url('${IMAGES_CLASSIQUE}a-venir.webp')"><b>${aVenir}</b><small>carte${aVenir > 1 ? 's' : ''} à venir</small></div>`] : [])])}
    </section>
    ${groupeBaseClassique()}
    ${blocAmeliorerNoel(CARTES_CLASSIQUE)}`;
}

// Choix de la carte à habiller : toutes les cartes possédées, sauf celles de la série du style et les
// cartes déjà habillées. Pose définitive, après confirmation.
export function fenetreHabiller(style: IdStyle) {
  const st = S.collection.stylesSerie;
  const candidates = [...cartes(), ...CARTES_NOEL, ...CARTES_CLASSIQUE].filter((l) => possede(S.collection, l.id) && !S.collection.toutDebloque && !refusStyle(st, style, l.id, true));
  const f = ouvrirFenetre(`
    <h2>Habiller une carte</h2>
    <p>Choisis la carte qui reçoit le style Noël : neige qui tombe et badge du père Noël. <b>C'est pour toujours</b> (un style par carte).</p>
    ${candidates.length ? `<div class="grille-mini miniatures habiller">${candidates.map((l) => `<button class="mini-carte nouvelle" data-habiller-carte="${l.id}" aria-label="Habiller ${echap(l.nom)}">${faceCarte(avecIllustration(l), niveauDe(l.id), { mini: true, puissance: puissanceDe(l, niveauDe(l.id)) })}<span class="mc-bas">${echap(l.nom)}</span></button>`).join('')}</div>`
      : '<p class="note">Aucune carte à habiller pour l\'instant.</p>'}
    <div class="barre-habiller">
      <button class="principal" data-habiller-ok disabled>Touche une carte pour la choisir</button>
      <button class="secondaire" data-fermer>Fermer</button>
    </div>`, true);
  // Un toucher choisit la carte ; le bouton « Habiller » collé en bas valide (Corentin, 04/12/2026 :
  // toucher deux fois la carte n'était pas intuitif, et « Fermer » était caché tout en bas).
  const ok = f.querySelector<HTMLButtonElement>('[data-habiller-ok]')!;
  let choisie = '';
  const habiller = (id: string) => {
    const pb = poserStyle(st, style, id, possede(S.collection, id));
    fermerFenetre();
    if (!pb) sauver(S.collection);
    ongletSerie = 'noel';
    ecranCollection();
    if (pb) ouvrirFenetre(`<h2>Impossible</h2><p>${echap(pb)}</p><button class="principal" data-fermer>OK</button>`, true);
    else fenetreCarteCollection(trouverLutteur(id));
  };
  f.querySelectorAll<HTMLButtonElement>('[data-habiller-carte]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.habillerCarte!;
    if (choisie === id) { habiller(id); return; }
    f.querySelectorAll<HTMLButtonElement>('.a-confirmer').forEach((x) => x.classList.remove('a-confirmer'));
    b.classList.add('a-confirmer');
    choisie = id;
    ok.disabled = false;
    ok.textContent = `✨ Habiller ${trouverLutteur(id).nom}`;
  }));
  ok.addEventListener('click', () => { if (choisie) habiller(choisie); });
}

// Cartes Personnage collectionnables de mes amis (Corentin, 04/12/2026) : vues seulement.
function blocCartesAmis(): string {
  if (!CARTES_AMIS.length) return '<p class="note marge">Quand un ami rend sa carte Personnage collectionnable, elle apparaît ici, toujours à jour.</p>';
  const cartes = CARTES_AMIS.map((c) => {
    const def = trouverLutteur(c.id);
    const niv = niveauCarte(def, c.grade);
    return `<button class="mini-carte" data-rarete="${niv}" data-ami="${c.id}" aria-label="Carte de ${echap(c.pseudo)}, ${NOM_RARETE[niv].toLowerCase()} : voir la carte">${faceCarte(def, niv, { mini: true, puissance: puissanceDe(def, niv) })}<span class="mc-bas">${echap(c.pseudo)}</span></button>`;
  });
  return `<section class="groupe"><h2>Cartes de mes amis <small>${CARTES_AMIS.length}</small></h2>${glissant('col:amis', cartes)}</section>`;
}
function fenetreCarteAmi(id: string) {
  const c = CARTES_AMIS.find((x) => x.id === id);
  if (!c) return;
  const def = trouverLutteur(id);
  const niv = niveauCarte(def, c.grade);
  ouvrirFenetre(`<div class="fenetre-carte">${faceCarte(def, niv, { puissance: puissanceDe(def, niv) })}</div>
    <p class="note">La carte Personnage de <b>${echap(c.pseudo)}</b>, de tes amis. Elle se met à jour toute seule à chacun de ses progrès.</p>
    <button class="principal" data-fermer>Fermer</button>`, true);
}

// « Changer » une carte de l'équipe (Corentin, 04/12/2026) : la fiche se ferme, l'écran descend aux cartes de la
// collection et un bandeau guide : 1er appui sur une carte = la choisir (surbrillance), 2e appui = valider.
let echangeEquipe: { ancien: string; choisi: string | null; message: string } | null = null;
window.addEventListener('hashchange', () => { echangeEquipe = null; utilisation = null; });

// « Infos / Utiliser » (05/12/2026, demande de Corentin, façon Clash Royale) : le 1er toucher sur une carte
// de la collection (hors équipe et coach) ne montre que deux boutons sous elle ; « Utiliser » passe en mode
// « Sélectionne une carte à remplacer » (l'équipe et le coach bougent, la carte choisie en bas de l'écran).
let utilisation: string | null = null;
// Retour de Corentin (18/12/2026) : « Ma collection » n'affiche que la collection ; Mon équipe (coach et 5 places du Tournoi
// par équipe) passe derrière le lien « Mon équipe ▸ » de l'en-tête. Dans le monde et le Hall, rien ne change.
let voirEquipe = false;
const horsMonde = () => typeof document !== 'undefined' && !document.body.classList.contains('dans-monde') && !document.body.classList.contains('dans-hall');
function fermerChoixCarte() {
  document.querySelectorAll('.choix-carte').forEach((x) => x.remove());
  document.querySelectorAll('.mini-carte.carte-choisie').forEach((x) => x.classList.remove('carte-choisie'));
}
document.addEventListener('click', (ev) => {
  const t = ev.target as HTMLElement;
  if (!t.closest('.choix-carte, .mini-carte.carte-choisie')) fermerChoixCarte();
}, true);
function montrerChoixCarte(b: HTMLButtonElement) {
  const deja = b.classList.contains('carte-choisie');
  fermerChoixCarte();
  if (deja) return;
  const id = b.dataset.carte!;
  b.classList.add('carte-choisie');
  const pop = document.createElement('div');
  pop.className = 'choix-carte';
  pop.innerHTML = '<button class="secondaire" data-choix-infos>Infos</button><button class="principal" data-choix-utiliser>Utiliser</button>';
  pop.style.left = `${b.offsetLeft + b.offsetWidth / 2}px`;
  pop.style.top = `${b.offsetTop + b.offsetHeight * 0.62}px`;
  b.parentElement!.append(pop);
  pop.querySelector('[data-choix-infos]')!.addEventListener('click', () => { fermerChoixCarte(); fenetreCarteCollection(trouverLutteur(id)); });
  pop.querySelector('[data-choix-utiliser]')!.addEventListener('click', () => { fermerChoixCarte(); commencerUtilisation(id); });
}
function commencerUtilisation(id: string) {
  fermerFenetre();
  if (equipeVerrouillee()) { ouvrirFenetre(`<h2>Équipe engagée</h2><p>${VERROU}</p><a class="secondaire lien-bouton" href="#championnat" data-fermer>Voir le championnat</a><button class="principal" data-fermer>OK</button>`, true); return; }
  echangeEquipe = null;
  utilisation = id;
  ecranCollection();
  // L'équipe et le coach en haut de l'écran (sous la barre du haut), au-dessus de la carte choisie.
  const t = app.querySelector('.eq-utiliser-titre');
  window.scrollTo(0, t ? Math.max(0, t.getBoundingClientRect().top + window.scrollY - 76) : 0);
}
function poserCarte(place: string | 'coach' | null) {
  const id = utilisation!;
  const ancien = place === 'coach' ? coachDe(S.collection) : place;
  const erreur = utiliserCarte(S.collection, id, place);
  if (erreur) { ouvrirFenetre(`<h2>Impossible</h2><p>${echap(erreur)}</p><button class="principal" data-fermer>OK</button>`, true); return; }
  sauver(S.collection);
  utilisation = null;
  ecranCollection();
  window.scrollTo(0, 0);
  const nom = echap(trouverLutteur(id).nom);
  ouvrirFenetre(`<h2>${place === 'coach' ? 'Nouveau coach' : 'Équipe changée'}</h2><p>${place === 'coach' ? `<b>${nom}</b> devient ton coach` : `<b>${nom}</b> entre dans ton équipe`}${ancien ? ` à la place de <b>${echap(trouverLutteur(ancien).nom)}</b>, qui retourne dans ta collection` : ''}.</p><button class="principal" data-fermer>OK</button>`, true);
}
function barreUtilisation(): string {
  const l = trouverLutteur(utilisation!);
  return `<div class="barre-utiliser" role="region" aria-label="Carte à placer">
    <div class="bu-carte">${faceCarte(avecIllustration(l), niveauDe(l.id), { mini: true, puissance: puissanceDe(l, niveauDe(l.id)) })}</div>
    <div class="bu-texte"><b>${echap(l.nom)}</b><small>Touche une place de ton équipe ou ton coach.</small>
    <button class="secondaire petit-bouton" data-utiliser-annuler>Annuler</button></div></div>`;
}
// La liste des cartes défile dans sa zone (une page, 19/12/2026) : on garde aussi sa position.
function rafraichirSurPlace() {
  const y = window.scrollY, z = app.querySelector<HTMLElement>('.col-contenu')?.scrollTop ?? 0;
  ecranCollection(); window.scrollTo(0, y);
  const c = app.querySelector<HTMLElement>('.col-contenu'); if (c) c.scrollTop = z;
}
function commencerEchange(ancien: string) {
  fermerFenetre();
  echangeEquipe = { ancien, choisi: null, message: '' };
  collectionOuverte = true;
  ecranCollection();
  app.querySelector('.onglets-series')?.scrollIntoView({ block: 'start' });
}
function bandeauEchange(): string {
  const e = echangeEquipe!;
  const texte = e.choisi
    ? `Touche encore <b>${echap(trouverLutteur(e.choisi).nom)}</b> pour valider l'échange.`
    : `Choisis la carte qui remplace <b>${echap(trouverLutteur(e.ancien).nom)}</b> : touche-la une fois pour la choisir, puis une deuxième fois pour valider.`;
  return `<div class="bandeau-echange-equipe" role="status"><p>${texte}${e.message ? `<br><span class="alerte">${echap(e.message)}</span>` : ''}</p><button class="secondaire petit-bouton" data-echange-annuler>Annuler</button></div>`;
}
function choixEchange(id: string, refus?: string) {
  const e = echangeEquipe!;
  if (refus) { e.choisi = null; e.message = refus; return rafraichirSurPlace(); }
  if (e.choisi !== id) {
    const eq = equipeDe(S.collection);
    e.message = id === e.ancien ? 'C\'est la carte que tu remplaces : choisis-en une autre.'
      : eq.includes(id) ? 'Cette carte est déjà dans ton équipe.' : id === coachDe(S.collection) ? 'C\'est ton coach : il ne peut pas aussi lutter dans l\'équipe.' : '';
    e.choisi = e.message ? null : id;
    return rafraichirSurPlace();
  }
  const erreur = remplacerEquipe(S.collection, e.ancien, id);
  if (erreur) { e.choisi = null; e.message = erreur; return rafraichirSurPlace(); }
  sauver(S.collection);
  const ancien = trouverLutteur(e.ancien).nom, nouveau = trouverLutteur(id).nom;
  echangeEquipe = null;
  ecranCollection();
  ouvrirFenetre(`<h2>Équipe changée</h2><p><b>${echap(nouveau)}</b> prend la place de <b>${echap(ancien)}</b> dans ton équipe.</p><button class="principal" data-fermer>OK</button>`, true);
}

export function ecranCollection() {
  S.partie = null;
  const onglets = ongletsSeries();
  const groupes = ongletSerie === 'objets' ? contenuObjets() : ongletSerie === 'noel' ? contenuNoel() : ongletSerie === 'classique' ? contenuClassique() : ongletSerie === 'marques' ? contenuMarques() : ongletSerie === 'beach' ? contenuBeach() : ongletSerie === 'ny' ? contenuNY() : ongletSerie === 'grandchampion' ? contenuGrandChampion() : groupesCollection().filter((g) => (ongletSerie === 'personnage' ? g.titre === TITRE_PERSONNAGE
    : ongletSerie === 'createurs' ? FAMILLES.includes(g.titre) : g.titre !== TITRE_PERSONNAGE && !FAMILLES.includes(g.titre)))
    // Série de base : sans ses épiques et légendaires, rangées dans l'onglet Classique (03/12/2026).
    .map((g) => (ongletSerie === 'base' ? { ...g, liste: g.liste.filter((l) => !baseClassique(l.id)) } : g)).filter((g) => g.liste.length).map(({ titre, liste }) => {
    // Les cartes secrètes (Darius, Cocoach) ne comptent pas dans le total : « 2/12 + 2 cartes secrètes ».
    const speciales = liste.filter((l) => CARTES_SPECIALES.includes(l)).length;
    const n = liste.filter((l) => possede(S.collection, l.id)).length - speciales;
    const total = liste.length - speciales;
    const secretes = speciales ? ` · ${speciales} secrète${speciales > 1 ? 's' : ''}` : '';
    // Les cartes possédées d'abord, celles à gagner ensuite (l'ordre du tri est gardé dans chaque partie).
    const aGagner = liste.filter((l) => !possede(S.collection, l.id));
    // Menu glissant (06/12/2026) : toutes les cartes dans la bande, celles gagnées d'abord ; plus de « Voir plus ».
    const triees = [...liste.filter((l) => possede(S.collection, l.id)), ...aGagner];
    const cartes = glissant(`col:${ongletSerie}:${titre}`, triees.map((l) => miniCarteCollection(l)));
    if (titre === TITRE_PERSONNAGE) return `<section class="groupe"><h2>${titre} <a class="lien" href="#personnage">Ses quêtes et sa progression ›</a></h2>${cartes}</section>`;
    // Créateurs : leurs cartes comptent parmi les cartes à part ; on affiche simplement combien on en a.
    const compte = FAMILLES.includes(titre) ? `${n + speciales} carte${n + speciales > 1 ? 's' : ''}` : `${n}/${total}${secretes}`;
    return `<section class="groupe"><h2>${titre} <small>${compte}</small></h2>${cartes}</section>`;
  }).join('');
  // Onglet Créateurs (Corentin, 02/12/2026) : le champ du code créateur en haut, puis les cartes débloquées.
  // Onglet Personnage (04/12/2026) : ma carte, puis les cartes collectionnables de mes amis.
  const groupesTexte = ongletSerie === 'createurs' ? `${groupes}${blocCreateursDebloques()}${blocCodeCreateur()}`
    : ongletSerie === 'personnage' ? `${groupes}${blocCartesAmis()}` : groupes; // code créateur sous les cartes (Corentin, 02/12/2026)
  const tris = TRIS.map((t) => `<button class="puce ${S.collection.tri === t.id ? 'actif' : ''}" data-tri="${t.id}" aria-pressed="${S.collection.tri === t.id}">${t.nom}</button>`).join('');
  app.innerHTML = `
    <main class="galerie${horsMonde() && collectionOuverte && !utilisation ? ' col-une-page' : ''}">
      ${enTete('Collection', compteur())}
      <div class="col-nav">
      ${horsMonde() && !utilisation ? `<button type="button" class="lien-equipe" data-voir-equipe aria-expanded="${voirEquipe}">${voirEquipe ? 'Masquer mon équipe' : 'Mon équipe ▸'}</button>` : ''}
      ${collectionOuverte && !utilisation ? `${onglets}
      ${ongletSerie === 'base' ? `<nav class="puces tri" aria-label="Trier la collection"><span>Trier par</span>${tris}</nav>` : ''}` : ''}
      </div>
      <div class="col-contenu">
      ${!horsMonde() || utilisation || voirEquipe ? blocMonEquipe(collectionOuverte, utilisation) : ''}
      ${collectionOuverte && !utilisation ? `<p class="note marge">Touche une de tes cartes pour régler ses actions ou la fusionner. Boosters : classique (3 cartes) ou rare (5 cartes, 1 fois sur 4). Les communes sortent plus souvent que les légendaires.</p>
      ${groupesTexte}` : ''}
      <section class="groupe reglages">
        <h2>Réglages</h2>
        ${DEV ? `<p class="note">Mode développeur · tu as ${S.collection.medailles} médaille${S.collection.medailles > 1 ? 's' : ''} et ${S.collection.dollars} pièces.</p>
        <div class="boutons-test">
          <button class="secondaire" data-medailles-test>+10 médailles (test)</button>
          <button class="secondaire" data-dollars-test>+50 pièces (test)</button>
          <button class="secondaire" data-noel-test>+1 style Noël et les cartes Noël (test)</button>
        </div>
        <button class="secondaire" data-booster-test>Ouvrir un booster (test)</button>
        <button class="secondaire" data-doubles-test>Doubles pour tout monter au maximum (test)</button>
        <button class="secondaire" data-test>${S.collection.toutDebloque ? 'Revenir à ma vraie collection' : 'Débloquer toutes les cartes (mode test)'}</button>` : ''}
      </section>
      </div>
      ${echangeEquipe ? bandeauEchange() : ''}
      ${utilisation ? barreUtilisation() : ''}
    </main>`;
  if (utilisation) {
    app.querySelectorAll<HTMLButtonElement>('.mode-utiliser [data-eq-carte]').forEach((b) => b.addEventListener('click', () => poserCarte(b.dataset.eqCarte!)));
    app.querySelectorAll<HTMLButtonElement>('.mode-utiliser [data-eq-ajouter]').forEach((b) => b.addEventListener('click', () => poserCarte(null)));
    app.querySelector('.mode-utiliser [data-eq-coach]')?.addEventListener('click', () => poserCarte('coach'));
    app.querySelector('[data-utiliser-annuler]')?.addEventListener('click', () => { const id = utilisation; utilisation = null; ecranCollection(); app.querySelector(`[data-carte="${id}"]`)?.scrollIntoView({ block: 'center' }); });
    return;
  }
  brancherMonEquipe(app, () => { const y = window.scrollY; ecranCollection(); window.scrollTo(0, y); }, (id) => fenetreCarteCollection(trouverLutteur(id)),
    () => { collectionOuverte = !collectionOuverte; const y = window.scrollY; ecranCollection(); window.scrollTo(0, y); });
  app.querySelectorAll<HTMLButtonElement>('[data-verrou]').forEach((b) =>
    b.addEventListener('click', () => (echangeEquipe ? choixEchange(b.dataset.verrou!, 'Tu ne possèdes pas encore cette carte.') : fenetreCarteVerrouillee(trouverLutteur(b.dataset.verrou!)))));
  // Le stand Nemea est dans la Boutique, onglet Nemea des objets de lutteur (06/12/2026).
  app.querySelector('[data-stand-nemea]')?.addEventListener('click', () => { choisirOngletObjets('nemea'); demanderSection('[data-boutique-objets]'); location.hash = '#boutique'; });
  app.querySelectorAll<HTMLButtonElement>('[data-carte]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.carte!;
      if (echangeEquipe) return choixEchange(id);
      // Les cartes de l'équipe et le coach s'ouvrent directement ; les autres montrent « Infos / Utiliser ».
      if (equipeDe(S.collection).includes(id) || coachDe(S.collection) === id) return fenetreCarteCollection(trouverLutteur(id));
      montrerChoixCarte(b);
    }),
  );
  if (echangeEquipe?.choisi) app.querySelectorAll(`[data-carte="${echangeEquipe.choisi}"]`).forEach((x) => x.classList.add('eq-choisie'));
  app.querySelector('[data-echange-annuler]')?.addEventListener('click', () => { echangeEquipe = null; rafraichirSurPlace(); });
  brancherGlissants(app);
  if (ongletSerie === 'createurs') brancherCodeCreateur(app, () => ecranCollection());
  app.querySelectorAll<HTMLButtonElement>('[data-ami]').forEach((b) => b.addEventListener('click', () => fenetreCarteAmi(b.dataset.ami!)));
  // Cartes des amis : rechargées à l'ouverture de la Collection (au plus une fois par minute), toujours à jour.
  void chargerCartesAmis(Object.keys(S.collection.amis)).then((change) => {
    if (change && app.querySelector('.galerie [data-serie]')) { const y = window.scrollY; ecranCollection(); window.scrollTo(0, y); }
  }).catch(() => { /* pas de réseau : rien à montrer */ });
  // On reste au niveau des séries (Corentin, 04/12/2026 : l'écran remontait tout en haut).
  app.querySelectorAll<HTMLButtonElement>('[data-serie]').forEach((b) => b.addEventListener('click', () => { const y = window.scrollY; ongletSerie = b.dataset.serie as IdSerie; ecranCollection(); window.scrollTo(0, y); }));
  app.querySelectorAll<HTMLButtonElement>('[data-evoluer-noel]').forEach((b) => b.addEventListener('click', () => fenetreEvoluerNoel(b.dataset.evoluerNoel!)));
  app.querySelectorAll<HTMLButtonElement>('[data-etoile-noel]').forEach((b) => b.addEventListener('click', () => fenetreEtoile(b.dataset.etoileNoel!, true)));
  app.querySelector('[data-habiller]')?.addEventListener('click', () => fenetreHabiller('noel'));
  app.querySelector('[data-noel-test]')?.addEventListener('click', () => {
    gagnerStyle(S.collection.stylesSerie, 'noel');
    for (const l of CARTES_NOEL) S.collection.exemplaires[l.id] = Math.max(1, S.collection.exemplaires[l.id] ?? 0);
    sauver(S.collection);
    ongletSerie = 'noel';
    ecranCollection();
  });
  app.querySelector('[data-voir-equipe]')?.addEventListener('click', () => { voirEquipe = !voirEquipe; ecranCollection(); });
  app.querySelectorAll<HTMLButtonElement>('[data-tri]').forEach((b) =>
    b.addEventListener('click', () => {
      S.collection.tri = b.dataset.tri as TriCollection;
      sauver(S.collection);
      ecranCollection();
    }),
  );
  // Test : des médailles comme si on les avait gagnées (10 pièces par palier de 5, niveau de compte, Mon Club).
  app.querySelector('[data-medailles-test]')?.addEventListener('click', () => {
    const g = gagnerMedailles(S.collection, 10);
    sauver(S.collection);
    histoire({ type: 'etat' });
    ecranCollection();
    ouvrirFenetre(`<h2>+10 médailles</h2><p>Tu as maintenant ${S.collection.medailles} médailles${g.dollars ? `, et ${g.dollars} pièces de paliers en plus` : ''} (niveau de compte ${niveauCompte(S.collection)}).</p><button class="principal" data-fermer>OK</button>`, true);
  });
  app.querySelector('[data-dollars-test]')?.addEventListener('click', () => {
    S.collection.dollars += 50;
    sauver(S.collection);
    ecranCollection();
    ouvrirFenetre(`<h2>+50 pièces</h2><p>Tu as maintenant ${S.collection.dollars} pièces.</p><button class="principal" data-fermer>OK</button>`, true);
  });
  app.querySelector('[data-test]')?.addEventListener('click', () => {
    S.collection.toutDebloque = !S.collection.toutDebloque;
    sauver(S.collection);
    ecranCollection();
  });
  app.querySelector('[data-doubles-test]')?.addEventListener('click', () => {
    const n = doublesPourMaximum(S.collection);
    sauver(S.collection);
    ecranCollection();
    ouvrirFenetre(`<h2>Doubles ajoutés</h2><p>${n ? `${n} doubles ajoutés : tu peux monter chacune de tes cartes jusqu'à Champion du Monde et lui donner toutes ses étoiles dans Fusion.` : 'Tes cartes ont déjà assez de doubles.'}</p>
      <a class="principal lien-bouton" href="#fusion" data-fermer>Aller à la fusion</a><button class="lien" data-fermer>Fermer</button>`, true);
  });
  app.querySelector('[data-booster-test]')?.addEventListener('click', () => {
    const b = ouvrirBooster(S.collection, Math.random);
    sauver(S.collection);
    revelerPaquet({ titre: 'Booster de test', boosters: [b], ouvert: false }, () => ecranCollection());
  });
  // Bouton « Remettre la collection à zéro » retiré (Corentin, 02/12/2026) : il ne sert plus.
  activerReflets(app);
  window.scrollTo(0, 0);
}

// Refonte v1 (étape 5) : sous chaque carte, la barre de progression vers la prochaine fusion
// (doubles disponibles / doubles nécessaires), verte avec « Fusion ! » quand c'est possible.
function barreFusion(id: string): string {
  const f = prochaineFusion(S.collection, id);
  if (!f) return `<span class="mc-fusion max"><i style="width:100%"></i><b>${trouverLutteur(id).rareteFixe && trouverLutteur(id).rarete !== 'champion' ? 'Rareté fixe' : 'Max'}</b></span>`;
  const pct = Math.min(100, Math.round((f.doublesDispo / Math.max(1, f.doublesNecessaires)) * 100));
  const prete = f.doublesDispo >= f.doublesNecessaires;
  return `<span class="mc-fusion${prete ? ' prete' : ''}"><i style="width:${pct}%"></i><b>${prete ? 'Fusion !' : `${f.doublesDispo}/${f.doublesNecessaires}`}</b></span>`;
}

// Petite carte pour la grille de la collection : portrait, nom, nation, grade, exemplaires.
export function miniCarteCollection(l: DefLutteur): string {
  const a = possede(S.collection, l.id);
  const g = gradeDe(S.collection, l.id);
  const n = nbExemplaires(S.collection, l.id);
  const et = nbEtoiles(S.collection, l.id);
  const etoiles = et ? `<span class="mc-grade">★${et}</span>` : '';
  const niv = niveauDe(l.id);
  if (!a) {
    return `
      <button class="mini-carte nouvelle verrouillee" data-rarete="${l.rarete}" data-verrou="${l.id}" aria-label="${echap(l.nom)}, carte ${NOM_RARETE[l.rarete].toLowerCase()} à gagner : voir la carte">
        ${faceCarte(l, l.rarete, { mini: true, puissance: puissanceDe(l, l.rarete) })}
        <span class="mc-bas">${icone('cadenas')} À gagner</span>
      </button>`;
  }
  return `
    <button class="mini-carte${S.collection.classement.cadreCartes[l.id] ? ` cadre-saison d-${S.collection.classement.cadreCartes[l.id].startsWith('createur:') ? 'createur' : S.collection.classement.cadreCartes[l.id].split(':')[1]}` : ''}" data-rarete="${niv}" data-carte="${l.id}" aria-label="${echap(l.nom)}, ${NOM_RARETE[niv].toLowerCase()}${g > 1 ? ' (fusionnée)' : ''}, ${n} exemplaire${n > 1 ? 's' : ''} : voir et régler">
      ${faceCarte(avecIllustration(l), niv, { mini: true, puissance: puissanceDe(l, niv) })}
      ${n > 1 ? `<span class="pastille nombre mc-nombre">×${n}</span>` : ''}
      ${buffDe(S.collection, l.id) ? `<span class="pastille buff mc-buff" title="Buff +${buffDe(S.collection, l.id)} % (contre l'ordinateur)">+${String(buffDe(S.collection, l.id)).replace('.', ',')} %</span>` : ''}
      ${pastillesObjets(l.id)}
      ${barreFusion(l.id)}
      <span class="mc-bas">${n} exemplaire${n > 1 ? 's' : ''} ${etoiles}</span>
    </button>`;
}

// Style de série (Noël) dans la fiche de la carte (Corentin, 02/12/2026) : « Équiper le style Noël » quand
// le joueur en a un à poser (deux appuis, c'est pour toujours), ou « ✓ habillée » si c'est déjà fait.
export function blocStyleSerie(def: DefLutteur): string {
  if (!possede(S.collection, def.id)) return '';
  const st = S.collection.stylesSerie;
  if (stylePose(st, def.id) === 'noel' && serieDe(def.id) !== 'noel') {
    // Style Noël posé : il fait partie des styles de la carte ; on peut le remettre ou en choisir un autre.
    const actif = styleDeSerie(st, def.id) === 'noel';
    const champion = niveauDe(def.id) === 'champion';
    return `<div class="styles-carte"><p class="note">Style d'événement · <b>❄ Noël</b> à cette carte pour toujours.${champion ? ' Tu peux aussi choisir un de ses styles de Champion ci-dessous.' : ''}</p>
      <div class="puces"><button class="puce style-noel-puce${actif ? ' actif' : ''}" data-noel-afficher="1" aria-pressed="${actif}">❄ Noël</button>${champion ? '' : `<button class="puce${actif ? '' : ' actif'}" data-noel-afficher="0" aria-pressed="${!actif}">Sans style</button>`}</div></div>`;
  }
  const stock = st.stock.noel ?? 0;
  if (!stock || refusStyle(st, 'noel', def.id, true)) return '';
  return `<div class="styles-carte"><p class="note">Style de série · tu as <b>${stock}</b> style${stock > 1 ? 's' : ''} Noël à poser.</p>
    <div class="puces"><button class="puce style-noel-puce" data-equiper-noel>❄ Équiper le style Noël</button></div></div>`;
}

// Champion du Monde : choix du style de carte parmi ceux débloqués par les étoiles.
export function blocStyles(def: DefLutteur): string {
  if (nbExemplaires(S.collection, def.id) === 0 || niveauDe(def.id) !== 'champion') return '';
  const n = nbStyles(S.collection, def.id);
  const choisi = styleDe(S.collection, def.id);
  const noelAffiche = styleDeSerie(S.collection.stylesSerie, def.id) !== null; // le style d'événement passe devant
  const palier = etoilesPossibles(def) / R_.fusion.stylesCarte;
  const et = nbEtoiles(S.collection, def.id);
  const suite = n < R_.fusion.stylesCarte
    ? `Prochain style à ${Math.ceil(palier * (n + 1))} étoiles (tu en as ${et}).`
    : 'Tous les styles sont débloqués.';
  const boutons = STYLES_CARTE.map((nom, i) => i <= n
    ? `<button class="puce ${i === choisi && !noelAffiche ? 'actif' : ''}" data-style="${i}" aria-pressed="${i === choisi && !noelAffiche}">${nom}</button>`
    : `<button class="puce" disabled>${icone('cadenas')} ${nom}</button>`).join('');
  return `<div class="styles-carte"><p class="note">Style de la carte · ${n}/${R_.fusion.stylesCarte} débloqués. ${suite}</p><div class="puces">${boutons}</div></div>`;
}

// Illustration de la carte (29/11/2026) : une par rareté atteinte par fusion ; le joueur choisit
// celle qui s'affiche partout (collection, deck, combat, et chez l'adversaire en combat entre amis).
export function blocIllustrations(def: DefLutteur): string {
  const images = apparenceDe(def).images ?? {};
  const dispo = illustrationsDebloquees(S.collection, def.id).filter((n) => images[n]);
  if (dispo.length < 2) return '';
  const choisie = illustrationDe(S.collection, def.id) ?? niveauDe(def.id);
  const boutons = dispo.map((n) => `<button class="ill-choix ${n === choisie ? 'actif' : ''}" data-illustration="${n}" aria-pressed="${n === choisie}" aria-label="Illustration ${NOM_RARETE[n]}">
      <img src="${images[n]}" alt="" loading="lazy" decoding="async"><span>${NOM_RARETE[n]}</span></button>`).join('');
  return `<div class="styles-carte"><p class="note">Illustration de la carte · ${dispo.length} débloquée${dispo.length > 1 ? 's' : ''}. Fusionne pour en gagner d'autres.</p><div class="ill-choix-liste">${boutons}</div></div>`;
}

// Cadres de saison (28/11/2026) : gagnés en fin de saison, posés sur une carte au choix.
export function blocCadres(def: DefLutteur): string {
  const k = S.collection.classement;
  if (nbExemplaires(S.collection, def.id) === 0 || !k.cadres.length) return '';
  const actuel = k.cadreCartes[def.id] ?? '';
  const puces = [`<button class="puce ${actuel ? '' : 'actif'}" data-cadre="">Aucun</button>`,
    ...k.cadres.map((cd) => `<button class="puce ${cd === actuel ? 'actif' : ''}" data-cadre="${cd}">${texteCadre(cd)}</button>`)].join('');
  return `<div class="styles-carte"><p class="note">Cadre de saison</p><div class="puces">${puces}</div></div>`;
}

// Où obtenir une carte qu'on n'a pas encore (28/11/2026).
export function ouObtenir(def: DefLutteur): string {
  if (serieDe(def.id) === 'classique') return `Collection classique : toute l'année dans les boosters (classique ${Math.round(CHANCES_CLASSIQUE.classique * 100)} %, rare ${Math.round(CHANCES_CLASSIQUE.rare * 100)} %, épique ${Math.round(CHANCES_CLASSIQUE.epique * 100)} %).`;
  if (serieDe(def.id) === 'ny') return 'Série New York : l\'Épique en battant le champion dans son arène de New York, la Légendaire à son étage de la grande montée de la Tour des Champions.';
  if (serieDe(def.id) === 'beach') return `Beach Wrestling Summer : pendant l'événement (dès le ${dateCourte(EVENEMENT_BEACH.debut)}), dans les boosters, avec les quêtes de l'événement et avec les boosters Beach de la Boutique.`;
  if (serieDe(def.id) === 'marques') return `Marques & Sponsors : quêtes de l'événement Nemea, du ${dateCourte(EVENEMENT_NEMEA.debut)} au ${dateCourte(EVENEMENT_NEMEA.fin)} (5 quêtes par carte).`;
  if (serieDe(def.id) === 'noel') return 'Série Noël : pendant l\'événement de Noël (cadeaux d\'événement, quêtes, boutique, booster du 24 décembre).';
  if (CHAMPIONS.includes(def)) return 'Récompense de fin de saison sportive.';
  if (CARTES_SPECIALES.includes(def)) return 'Carte secrète : elle se gagne par un exploit.';
  const nation = NATIONS.find((n) => n.id === def.nation)?.nom ?? '';
  switch (def.rarete) {
    case 'commune': return 'Dans tous les boosters (classique, rare, épique), surtout les classiques.';
    case 'rare': return 'Dans tous les boosters ; plus souvent dans les boosters rares et épiques (3 rares garanties dans un booster épique).';
    case 'epique': return 'Dans les boosters, surtout les boosters épiques (1 épique garantie).';
    default: return `Très rare dans les boosters. Ou avec ${R_.collection.fragmentsPourLegendaire} fragments de légende${nation ? ` de la nation ${nation}` : ''} (page Fusion : tes doubles de cette nation deviennent des fragments). Ou directement en Champion du Monde dans la Boutique, les jours où elle y est (${R_.saison.prixChampion} pièces).`;
  }
}

// Compte Instagram d'une personne réelle (03/12/2026) : petit bouton sous la carte, seulement si l'administrateur
// a posé un lien (reglages/instagram). Ouvre le compte dans un nouvel onglet.
function remplirInstagram(fenetre: HTMLElement, id: string) {
  if (!cartePersonneReelle(id)) return;
  void lireLiensInstagram().then((liens) => {
    const zone = fenetre.querySelector<HTMLElement>('.zone-instagram');
    const lien = liens[id];
    if (!zone || !zone.isConnected || !lien) return;
    zone.innerHTML = `<a class="bouton-instagram" href="${lien}" target="_blank" rel="noopener noreferrer">${ICONE_INSTAGRAM} Voir son Instagram</a>`;
  });
}

// Carte pas encore gagnée : on la voit en entier, grisée, avec l'endroit où l'obtenir.
export function fenetreCarteVerrouillee(def: DefLutteur) {
  const f = ouvrirFenetre(`
    <div class="fenetre-carte carte-grisee"><span class="cadenas" aria-hidden="true">${icone('cadenas')}</span>${carteJoueur(def)}</div>
    <p class="note"><b>Pas encore dans ta collection</b> · ${NOM_RARETE[def.rarete]}</p>
    <p class="note"><b>Où l'obtenir :</b> ${ouObtenir(def)}</p>
    <div class="zone-instagram"></div>
    <div class="deck-boutons"><button class="lien" data-fermer>Fermer</button></div>`, true);
  activerReflets(f);
  remplirInstagram(f, def.id);
}

// Buffs (lot D) : le buff posé sur la carte, et ceux de l'inventaire qui tiennent sous le plafond.
export function blocBuffs(def: DefLutteur): string {
  if (!(S.collection.exemplaires[def.id] > 0)) return '';
  const pose = buffDe(S.collection, def.id);
  const posables = buffsPosables(S.collection, def.id);
  const stock = R_.buffs.tailles.reduce((n, t) => n + (S.collection.buffs[String(t)] ?? 0), 0);
  if (!pose && !stock) return '';
  return `<section class="bloc-buffs">
    <h3>Buffs ${pose ? `<span class="pastille buff">+${String(pose).replace('.', ',')} %</span>` : ''}</h3>
    <p class="note">${pose ? `Cette carte a +${String(pose).replace('.', ',')} % (endurance, force, récupération), en plus de sa fusion. ` : ''}Maximum +${String(R_.buffs.plafond).replace('.', ',')} % par carte. Les buffs comptent contre l'ordinateur, jamais en ligne.</p>
    ${posables.length ? `<div class="buffs-choix">${posables.map((t) => `<button class="secondaire" data-buff="${t}">${icone(`buff-${t}`, 'buff-ico')} Poser +${t} % (×${S.collection.buffs[String(t)]})</button>`).join('')}</div>` : stock ? '<p class="note">Tes buffs ne tiennent plus sous le maximum de cette carte.</p>' : ''}
  </section>`;
}

/** `monde` : la fiche est ouverte depuis le monde ouvert (le tapis de l'équipe, le présentoir de la collection) ; ce
 * qui change sur la carte redessine alors le monde, pas l'ancienne page Collection. */
export interface FicheMonde { rafraichir: () => void; changer: (id: string) => void; utiliser: (id: string) => void }
export function fenetreCarteCollection(def: DefLutteur, monde?: FicheMonde) {
  const refaire = () => { if (monde) return monde.rafraichir(); const y = window.scrollY; ecranCollection(); window.scrollTo(0, y); };
  const f = prochaineFusion(S.collection, def.id);
  const n = nbExemplaires(S.collection, def.id);
  const f2 = ouvrirFenetre(`
    <div class="fenetre-carte">${carteJoueur(def)}</div>
    <div class="zone-instagram"></div>
    <p class="note">${n > 0 ? `${n} exemplaire${n > 1 ? 's' : ''} · ${NOM_RARETE[niveauDe(def.id)]}${niveauDe(def.id) !== def.rarete ? ` (au départ ${NOM_RARETE[def.rarete].toLowerCase()})` : ''}` : 'Carte du mode test'}${f ? (f.doublesDispo >= f.doublesNecessaires ? ` · fusion possible (${f.type === 'grade' ? NOM_RARETE[f.niveau] : 'étoile'})` : ` · ${f.type === 'grade' ? NOM_RARETE[f.niveau] : 'étoile'} : ${f.doublesDispo}/${f.doublesNecessaires} doubles`) : ''}</p>
    ${blocIllustrations(def)}
    ${blocStyleSerie(def)}
    ${blocStyles(def)}
    ${blocCadres(def)}
    ${blocSkinsCarte(def, !monde)}
    ${blocBuffs(def)}
    ${blocObjets(def)}
    ${blocEquipeCarte(def)}
    <div class="deck-boutons">
      <button class="principal" data-regler>Régler les actions</button>
      ${f ? `<a class="secondaire lien-bouton" href="#fusion" data-fermer>Aller à la fusion</a>` : ''}
      <button class="lien" data-fermer>Fermer</button>
    </div>`, true);
  activerReflets(f2);
  remplirInstagram(f2, def.id);
  f2.querySelector('[data-regler]')!.addEventListener('click', () => fenetreDeck(def));
  brancherObjets(f2, def, () => { refaire(); fenetreCarteCollection(def, monde); });
  brancherEquipeCarte(f2, () => { refaire(); fenetreCarteCollection(def, monde); }, monde?.changer ?? commencerEchange, monde?.utiliser ?? commencerUtilisation);
  brancherReglagesCarte(f2, def, refaire, () => fenetreCarteCollection(def, monde));
  // « Lutter avec Malik » : le skin est mis, le combat s'ouvre ; en le quittant, on revient à la Collection.
  brancherSkinsCarte(f2, () => fenetreCarteCollection(def, monde), () => { fermerFenetre(); ouvrirTapisLibre('libre', undefined, () => { if (location.hash === '#collection') ecranCollection(); else location.hash = '#collection'; }); });
}

/** Les réglages d'une carte (style de série, buffs, cadre, illustration, style de Champion) : leurs boutons.
 * `refaire` redessine ce qu'il y a derrière, `rouvrir` réaffiche la fiche. Sert à l'ancienne fiche et à la fiche du monde. */
export function brancherReglagesCarte(f2: HTMLElement, def: DefLutteur, refaire: () => void, rouvrir: () => void) {
  f2.querySelectorAll<HTMLButtonElement>('[data-noel-afficher]').forEach((b) => b.addEventListener('click', () => {
    afficherStylePose(S.collection.stylesSerie, def.id, b.dataset.noelAfficher === '1');
    sauver(S.collection);
    refaire();
    rouvrir();
  }));
  const equiper = f2.querySelector<HTMLButtonElement>('[data-equiper-noel]');
  equiper?.addEventListener('click', () => {
    if (!equiper.dataset.confirme) { equiper.dataset.confirme = '1'; equiper.textContent = '❄ Pour toujours ? Touche encore pour équiper'; return; }
    const pb = poserStyle(S.collection.stylesSerie, 'noel', def.id, possede(S.collection, def.id));
    if (pb) { equiper.textContent = pb; return; }
    sauver(S.collection);
    refaire();
    rouvrir();
  });
  // Buffs : le premier appui prévient (c'est définitif), le second pose le buff.
  f2.querySelectorAll<HTMLButtonElement>('button[data-buff]').forEach((b) =>
    b.addEventListener('click', () => {
      const t = Number(b.dataset.buff);
      if (!b.dataset.confirme) {
        b.dataset.confirme = '1';
        b.textContent = `Poser +${t} % pour toujours ? Touche encore`;
        return;
      }
      const erreur = poserBuff(S.collection, def.id, t);
      if (erreur) { b.textContent = erreur; return; }
      sauver(S.collection);
      refaire();
      rouvrir();
    }),
  );
  f2.querySelectorAll<HTMLButtonElement>('button[data-cadre]').forEach((b) =>
    b.addEventListener('click', () => {
      const cd = b.dataset.cadre ?? '';
      if (cd) S.collection.classement.cadreCartes[def.id] = cd; else delete S.collection.classement.cadreCartes[def.id];
      sauver(S.collection);
      refaire();
      rouvrir();
    }));
  f2.querySelectorAll<HTMLButtonElement>('button[data-illustration]').forEach((b) =>
    b.addEventListener('click', () => {
      if (!choisirIllustration(S.collection, def.id, b.dataset.illustration as NiveauCarte)) return;
      sauver(S.collection);
      refaire();
      rouvrir();
    }),
  );
  f2.querySelectorAll<HTMLButtonElement>('button[data-style]').forEach((b) =>
    b.addEventListener('click', () => {
      S.collection.styles[def.id] = Number(b.dataset.style);
      afficherStylePose(S.collection.stylesSerie, def.id, false); // un style de Champion choisi : le style d'événement est rangé
      sauver(S.collection);
      refaire();
      rouvrir();
    }),
  );
}


// ---------- Fusion ----------

export function statsTexte(d: DefLutteur): string {
  return `Endurance ${d.enduranceMax} · force ${d.force} · récupération ${Math.round(d.recuperation * 100)} %`;
}

// Fragments de légende : chaque double d'une nation peut devenir un fragment de sa légendaire.
export function sectionFragments(): string {
  const N = R_.collection.fragmentsPourLegendaire;
  const lignes = NATIONS.map((n) => {
    const leg = legendaireDe(n.id);
    if (!leg) return '';
    const frag = S.collection.fragments[n.id] ?? 0;
    // Le double proposé : celui de la nation qu'on a en plus grand nombre (jamais le dernier exemplaire).
    const double = LUTTEURS.filter((l) => l.nation === n.id && nbExemplaires(S.collection, l.id) >= 2)
      .sort((a, b) => nbExemplaires(S.collection, b.id) - nbExemplaires(S.collection, a.id))[0];
    if (!frag && !double) return '';
    return `<li class="fragment-ligne">
      <span class="vignette">${vignette(leg, 'legendaire')}</span>
      <span class="fusion-info"><b>${echap(n.nom)} · ${echap(leg.nom)}</b>
        <small>${frag}/${N} fragments${possede(S.collection, leg.id) ? ' · déjà dans ta collection (un exemplaire de plus)' : ''}</small>
        <span class="jauge"><i style="width:${Math.min(100, (frag / N) * 100)}%"></i></span></span>
      ${frag >= N
        ? `<button class="principal petit-bouton" data-legende="${n.id}">Débloquer</button>`
        : double ? `<button class="secondaire petit-bouton" data-fragment="${double.id}" title="Transformer un double de ${echap(double.nom)}">+1 fragment<small>${echap(double.nom.split(' ')[0])} ×${nbExemplaires(S.collection, double.id)}</small></button>` : ''}
    </li>`;
  }).join('');
  return `<section class="bloc"><h2>Fragments de légende</h2>
    <p>Transforme un double d'une nation en 1 fragment de sa légendaire. ${N} fragments la débloquent.</p>
    ${lignes ? `<ul class="fusion-liste">${lignes}</ul>` : '<p class="note">Il te faut des doubles pour gagner des fragments.</p>'}</section>`;
}

export function ecranFusion(message = '') {
  const E = R_.fusion.exemplairesParNiveau;
  S.partie = null;
  const miens = [...cartes(), ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_BEACH, ...CARTES_NY].filter((l) => nbExemplaires(S.collection, l.id) > 0) // série Noël aussi (02/12/2026)
    .sort((a, b) => {
      return Number(fusionPrete(S.collection, b.id)) - Number(fusionPrete(S.collection, a.id))
        || nbExemplaires(S.collection, b.id) - nbExemplaires(S.collection, a.id);
    });
  // Filtres (signalement de Mathis, 10/12/2026) : rareté actuelle, série, nom. Gardés jusqu'à la fermeture du jeu.
  const F = FILTRES_FUSION, niv_ = (l: DefLutteur) => niveauDe(l.id), serie_ = (l: DefLutteur) => serieDe(l.id);
  const raretes = raretesPresentes(miens, niv_), series = seriesPresentes(miens, serie_);
  corrigerFiltres(F, raretes, series);
  const vues = () => filtrerFusion(miens, F, niv_, serie_);
  const lignes = miens.map((l) => {
    const f = prochaineFusion(S.collection, l.id);
    const niv = niveauDe(l.id);
    // Les 5 niveaux de Commune à Champion du Monde ; remplis jusqu'au niveau atteint.
    const rangAtteint = NIVEAUX.indexOf(niv);
    const etoiles = NIVEAUX.map((_, i) => `<i class="${i <= rangAtteint ? 'plein' : ''}"></i>`).join('');
    const prix = prixFusion(f);
    const assezDoubles = !!f && f.doublesDispo >= f.doublesNecessaires;
    const pret = assezDoubles && S.collection.dollars >= prix;
    const prog = f ? Math.min(100, (f.doublesDispo / f.doublesNecessaires) * 100) : 100;
    return `
      <li class="fusion-ligne ${pret ? 'pret' : ''}" data-rarete="${niv}" data-id="${l.id}">
        <span class="fusion-image">${portrait(l, niv)}</span>
        <span class="fusion-info">
          <b>${echap(l.nom)}</b>
          <span class="grades" aria-label="${NOM_RARETE[niv]}, niveau ${rangAtteint + 1} sur ${NIVEAUX.length}">${etoiles}<em>${NOM_RARETE[niv]}</em></span>
          <small>${f ? `${f.type === 'grade' ? `Vers ${NOM_RARETE[f.niveau]}` : `Étoile (★${nbEtoiles(S.collection, l.id)})`} : ${Math.min(f.doublesDispo, f.doublesNecessaires)}/${f.doublesNecessaires} double${f.doublesNecessaires > 1 ? 's' : ''} · ${prix} pièces${assezDoubles && !pret ? ' (pas assez de pièces)' : ''}` : 'Maximum atteint : toutes les actions ont 3 étoiles'}</small>
          <span class="jauge"><i style="width:${prog}%"></i></span>
        </span>
        <button class="${pret ? 'principal' : 'secondaire'} petit-bouton" data-fusion="${l.id}" ${pret ? '' : 'disabled'}>${f?.type === 'etoile' ? 'Étoile' : 'Fusionner'}${f ? `<small>${prix} ${icone('piece', 'prix-ico')}</small>` : ''}</button>
      </li>`;
  }).join('');
  // « Tout fusionner » (retour de Corentin du 28/11/2026) : seulement les fusions de rareté ; depuis le 17/12/2026,
  // seulement celles des cartes gardées par les filtres (choix de Corentin).
  const pretesGrade = (liste: DefLutteur[]) => liste.filter((l) => { const f = prochaineFusion(S.collection, l.id); return f?.type === 'grade' && f.doublesDispo >= f.doublesNecessaires; });
  // Le prix total des fusions de « Tout fusionner » (seulement celles qu'on peut payer, dans l'ordre).
  const lotPayable = (liste: DefLutteur[]) => { let reste = S.collection.dollars; return pretesGrade(liste).filter((l) => { const p = prixFusion(prochaineFusion(S.collection, l.id)); if (p > reste) return false; reste -= p; return true; }); };
  const puce = (attr: string, v: string, texte: string, actif: boolean) => `<button type="button" class="puce${actif ? ' actif' : ''}" ${attr}="${v}" aria-pressed="${actif}">${texte}</button>`;
  const barre = miens.length > 1 ? `<div class="barre-filtres marge fusion-filtres">
      <input type="search" class="fusion-recherche" data-f-recherche value="${echap(F.recherche)}" placeholder="Chercher un nom" aria-label="Chercher une carte par son nom" enterkeyhint="search" autocomplete="off" spellcheck="false">
      ${raretes.length > 1 ? `<div class="puces filtres-rarete" role="group" aria-label="Filtrer par rareté">${puce('data-f-rarete', 'toutes', 'Toutes', F.rarete === 'toutes')}${raretes.map((n) => puce('data-f-rarete', n, n === 'champion' ? 'Champion' : NOM_RARETE[n], F.rarete === n)).join('')}</div>` : ''}
      ${series.length > 1 ? `<div class="puces filtres-serie" role="group" aria-label="Filtrer par série">${puce('data-f-serie', 'toutes', 'Toutes', F.serie === 'toutes')}${series.map((x) => puce('data-f-serie', x, NOM_SERIE_FILTRE[x] ?? x, F.serie === x)).join('')}</div>` : ''}
      <p class="note filtres-vide" hidden>Aucune carte avec ces filtres.</p>
    </div>` : '';
  app.innerHTML = `
    <main class="sous-menu fusion-ecran">
      ${enTete('Fusion', 'Monte tes cartes d\'une rareté, puis gagne des étoiles.', '#', boutonAide('fusion', 'La fusion', `<p>Chaque fusion fait monter la carte d'une rareté, jusqu'à Champion du Monde. Plus la carte est commune, plus il faut d'exemplaires : ${E.commune} pour passer de Commune à Rare, ${E.rare} de Rare à Épique, ${E.epique} d'Épique à Légendaire, ${E.legendaire} de Légendaire à Champion du Monde. Chaque niveau gagné : +${Math.round(R_.fusion.bonus[2] * 100)} % sur les stats (+${Math.round((R_.fusion.bonus[5] - R_.fusion.bonus[4]) * 100)} % pour le 4e) et une action débloquée ; Champion du Monde, toutes les actions sont ouvertes. Ensuite, ${R_.fusion.doublesParEtoile + 1} exemplaires (${R_.fusion.doublesParEtoile} doubles) pour une étoile (−1 d'endurance sur l'action choisie, 3 par action) ; chaque quart des étoiles débloque un style de carte. Chaque fusion coûte aussi des pièces : ${R_.fusion.prixPieces.rare} vers Rare, ${R_.fusion.prixPieces.epique} vers Épique, ${R_.fusion.prixPieces.legendaire} vers Légendaire, ${R_.fusion.prixPieces.champion} vers Champion du Monde, ${R_.fusion.prixPieces.etoile} pour une étoile.</p><p>Les filtres (nom, rareté, série) gardent seulement certaines cartes ; « Tout fusionner » ne fusionne alors que celles-là.</p>`))}
      <div class="fu-cote">
      <div class="marge">${pastilles([
        { texte: `Rare · ${E.commune} cartes · ${R_.fusion.prixPieces.rare} pièces` },
        { texte: `Épique · ${E.rare} · ${R_.fusion.prixPieces.epique} pièces`, ton: 'bleu' },
        { texte: `Légendaire · ${E.epique} · ${R_.fusion.prixPieces.legendaire} pièces`, ton: 'violet' },
        { texte: `Champion · ${E.legendaire} · ${R_.fusion.prixPieces.champion} pièces`, ton: 'or' },
        { texte: `★ Étoile · ${R_.fusion.doublesParEtoile} doubles · ${R_.fusion.prixPieces.etoile} pièces`, ton: 'vert' },
      ])}</div>
      ${barre}
      ${sectionFragments()}
      </div>
      <div class="fu-liste">
      ${message}
      <div data-zone-tout></div>
      ${miens.length ? `<ul class="fusion-liste fusion-grille">${lignes}</ul>` : '<p class="note marge">Tu n\'as encore aucune carte.</p>'}
      </div>
    </main>`;
  // Montre les cartes gardées par les filtres et refait le bouton « Tout fusionner » pour elles, sans redessiner l'écran
  // (le clavier du téléphone reste ouvert pendant la recherche).
  const majVue = () => {
    const gardees = vues(), ids = new Set(gardees.map((l) => l.id));
    app.querySelectorAll<HTMLElement>('.fusion-ligne[data-id]').forEach((li) => { li.hidden = !ids.has(li.dataset.id!); });
    const vide = app.querySelector<HTMLElement>('.fusion-filtres .filtres-vide');
    if (vide) vide.hidden = gardees.length > 0;
    app.querySelectorAll<HTMLButtonElement>('[data-f-rarete]').forEach((b) => { const a = b.dataset.fRarete === F.rarete; b.classList.toggle('actif', a); b.setAttribute('aria-pressed', String(a)); });
    app.querySelectorAll<HTMLButtonElement>('[data-f-serie]').forEach((b) => { const a = b.dataset.fSerie === F.serie; b.classList.toggle('actif', a); b.setAttribute('aria-pressed', String(a)); });
    const lot = lotPayable(gardees), prixLot = lot.reduce((t, l) => t + prixFusion(prochaineFusion(S.collection, l.id)), 0);
    const zone = app.querySelector<HTMLElement>('[data-zone-tout]')!;
    zone.className = lot.length ? 'marge' : '';
    zone.innerHTML = lot.length ? `<button class="principal" data-tout-fusionner>Tout fusionner (${lot.length} carte${lot.length > 1 ? 's' : ''} · ${prixLot} pièces)</button>
      <p class="note">${filtreActif(F) ? '<b>Seulement les cartes affichées par tes filtres.</b> ' : ''}Fait les fusions de rareté prêtes que tes pièces (${S.collection.dollars}) peuvent payer. Les étoiles se choisissent une par une.</p>` : '';
  };
  majVue();
  const recherche = app.querySelector<HTMLInputElement>('[data-f-recherche]');
  recherche?.addEventListener('input', () => { F.recherche = recherche.value; majVue(); });
  recherche?.addEventListener('keydown', (e) => { if (e.key === 'Enter') recherche.blur(); }); // la touche « Rechercher » ferme le clavier
  app.querySelectorAll<HTMLButtonElement>('[data-f-rarete]').forEach((b) => b.addEventListener('click', () => { F.rarete = b.dataset.fRarete as NiveauCarte | 'toutes'; majVue(); }));
  app.querySelectorAll<HTMLButtonElement>('[data-f-serie]').forEach((b) => b.addEventListener('click', () => { F.serie = b.dataset.fSerie as IdSerie | 'toutes'; majVue(); }));
  app.querySelector('[data-zone-tout]')?.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('[data-tout-fusionner]')) return;
    // Les cartes affichées au moment de l'appui : une carte qui change de rareté en route continue de monter.
    const cartesDuLot = vues();
    const faites: string[] = [];
    for (let tour = 0; tour < 10; tour++) {
      const lot = pretesGrade(cartesDuLot);
      if (!lot.length) break;
      for (const l of lot) {
        if (fusionner(S.collection, l.id)) continue;
        faites.push(l.id);
        quete({ type: 'fusion', etoile: false });
        histoire({ type: 'fusion', id: l.id });
      }
    }
    sauver(S.collection);
    ecranFusion();
    const uniques = [...new Set(faites)];
    ouvrirFenetre(`<h2 class="onomato rouge">FUSION !</h2>
      <p>${faites.length} fusion${faites.length > 1 ? 's' : ''} faite${faites.length > 1 ? 's' : ''} :</p>
      <ul class="liste-fusions">${uniques.map((id) => `<li><b>${echap(trouverLutteur(id).nom)}</b> → ${NOM_RARETE[niveauDe(id)]}</li>`).join('')}</ul>
      ${actionsAChoisir(S.collection) > 0 ? '<a class="secondaire lien-bouton" href="#personnage" data-fermer>Choisir la nouvelle action de ton lutteur</a>' : ''}
      <button class="principal" data-fermer>Continuer</button>`, true);
  });
  app.querySelectorAll<HTMLButtonElement>('[data-fragment]').forEach((b) =>
    b.addEventListener('click', () => {
      const erreur = enFragment(S.collection, b.dataset.fragment!);
      if (erreur) return ecranFusion(`<p class="alerte">${echap(erreur)}</p>`);
      sauver(S.collection);
      histoire({ type: 'fragment' });
      // 0.70.0 : le fragment obtenu s'ouvre comme une récompense.
      const l = trouverLutteur(b.dataset.fragment!);
      const leg = legendaireDe(l.nation);
      const n = S.collection.fragments[l.nation] ?? 0;
      const objet = { icone: 'fragment', titre: 'Fragment de légende', texte: `${Math.min(n, R_.collection.fragmentsPourLegendaire)}/${R_.collection.fragmentsPourLegendaire} pour ${leg ? leg.nom : 'la légendaire'}` };
      revelerPaquet({ titre: 'Double transformé', boosters: [{ type: 'recompense', cartes: [], nouvelles: [], objets: [objet] }], ouvert: false, sansRecap: true }, () => ecranFusion());
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-legende]').forEach((b) =>
    b.addEventListener('click', () => {
      const nation = b.dataset.legende!;
      const erreur = debloquerLegendaire(S.collection, nation);
      if (erreur) return ecranFusion(`<p class="alerte">${echap(erreur)}</p>`);
      sauver(S.collection);
      quete({ type: 'fragments' });
      ecranFusion();
      const leg = legendaireDe(nation)!;
      const f = ouvrirFenetre(`<h2 class="onomato rouge">LÉGENDE !</h2><div class="fenetre-carte eclat-fusion">${carteJoueur(leg)}</div>
        <p><b>${echap(leg.nom)}</b> rejoint ta collection.</p><button class="principal" data-fermer>Continuer</button>`, true);
      activerReflets(f);
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-fusion]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.fusion!;
      if (prochaineFusion(S.collection, id)?.type === 'etoile') return fenetreEtoile(id);
      const def = trouverLutteur(id);
      const avant = defJoueur(def);
      const carteAvant = carteHTML(avant, '', { grade: gradeDe(S.collection, id), etoiles: etoilesDe(S.collection, id), style: styleDe(S.collection, id) });
      const gradeAvant = gradeDe(S.collection, id);
      const nivAvant = niveauDe(id);
      const nbDoubles = Math.min(6, prochaineFusion(S.collection, id)?.doublesNecessaires ?? 0);
      const erreur = fusionner(S.collection, id);
      if (erreur) return ecranFusion(`<p class="alerte">${echap(erreur)}</p>`);
      sauver(S.collection);
      quete({ type: 'fusion', etoile: false });
      histoire({ type: 'fusion', id });
      const apres = defJoueur(def);
      ecranFusion();
      // Mise en scène (audit visuel du 04/12/2026, étape 3) : les doubles glissent vers la carte, la lueur passe
      // de la matière de l'ancienne rareté à la nouvelle, flash or, puis « +3 % » et la nouvelle action.
      const nivApres = niveauDe(id);
      const gain = Math.round(((R_.fusion.bonus[gradeDe(S.collection, id)] ?? 0) - (R_.fusion.bonus[gradeAvant] ?? 0)) * 100);
      const nouvelle = actionsDebloquees(def, gradeDe(S.collection, id)).slice(-1)[0];
      const f = ouvrirFenetre(`
        <h2 class="onomato rouge fusion-titre">FUSION !</h2>
        <div class="fusion-anim mat-de-${nivAvant} mat-vers-${nivApres}" data-anim-fusion role="button" tabindex="0" aria-label="Passer l'animation">
          <div class="fa-lueur" aria-hidden="true"></div>
          <div class="fenetre-carte fa-avant" aria-hidden="true">${carteAvant}</div>
          <div class="fa-doubles" aria-hidden="true">${Array.from({ length: nbDoubles }, (_, k) => `<img src="${IMAGES}${dosDe(id)}" alt="" style="--k:${k};--n:${nbDoubles}">`).join('')}</div>
          <div class="fa-eclair" aria-hidden="true"></div>
          <div class="fenetre-carte fa-apres">${carteJoueur(def)}</div>
        </div>
        <div class="fa-badges">${gain > 0 ? `<span class="fa-gain">+${gain} %</span>` : ''}${nouvelle && id !== ID_PERSONNAGE ? `<span class="fa-action f-${ACTIONS[nouvelle].famille}">${ICONE[ACTIONS[nouvelle].famille]} ${echap(nomLocal(def.nation, nouvelle))}</span>` : ''}</div>
        ${id === ID_PERSONNAGE && actionsAChoisir(S.collection) > 0 ? `<p class="fa-texte"><b>${echap(def.nom)}</b> devient <b>${NOM_RARETE[niveauDe(id)]}</b> ! Il peut apprendre une nouvelle action : à toi de la choisir.</p><a class="principal lien-bouton" href="#personnage" data-fermer>Choisir sa nouvelle action</a>` : `<p class="fa-texte"><b>${echap(def.nom)}</b> devient <b>${NOM_RARETE[niveauDe(id)]}</b> ! Nouvelle action débloquée : <b>${echap(nomLocal(def.nation, actionsDebloquees(def, gradeDe(S.collection, id)).slice(-1)[0] ?? def.actions[0]))}</b> (coût ${coutAction(defPossede(S.collection, id), actionsDebloquees(def, gradeDe(S.collection, id)).slice(-1)[0] ?? def.actions[0])}).</p>`}
        <p class="note fa-texte">Avant : ${statsTexte(avant)}<br>Après : ${statsTexte(apres)}</p>
        <button class="principal fa-texte" data-fermer>Continuer</button>`, true);
      activerReflets(f);
      // Animation de fusion (29/11/2026) : l'ancienne carte s'illumine, éclair, la nouvelle illustration
      // apparaît. Un appui la termine tout de suite.
      const anim = f.querySelector<HTMLElement>('[data-anim-fusion]')!;
      f.classList.add('fusion-en-cours');
      jouer('booster');
      const son = setTimeout(() => jouer(nivApres), 1300);
      const finir = () => { clearTimeout(son); f.classList.remove('fusion-en-cours'); anim.classList.add('finie'); };
      const t = setTimeout(finir, 2600);
      anim.addEventListener('click', () => { clearTimeout(t); finir(); });
    }),
  );
  window.scrollTo(0, 0);
}

// Évolution d'une Légendaire de la série Noël en Champion du Monde contre des pièces (deux temps).
function fenetreEvoluerNoel(id: string) {
  const def = trouverLutteur(id);
  const f = ouvrirFenetre(`<h2>${echap(def.nom)} en Champion du Monde ?</h2>
    <div class="fenetre-carte">${carteJoueur(def)}</div>
    <p>Pour <b>${R_N.prixChampion} pièces</b> (tu en as ${S.collection.dollars}), la carte devient Champion du Monde : nouvelle illustration, meilleures statistiques, toutes ses actions.</p>
    <button class="principal" data-confirmer-evolution>Faire évoluer · ${R_N.prixChampion} pièces</button>
    <button class="lien" data-fermer>Annuler</button>`, true);
  activerReflets(f);
  f.querySelector('[data-confirmer-evolution]')!.addEventListener('click', () => {
    const erreur = evoluerNoel(S.collection, id);
    f.closest('.voile')?.remove();
    if (erreur) { ecranCollection(); ouvrirFenetre(`<p class="alerte">${echap(erreur)}</p><button class="principal" data-fermer>OK</button>`, true); return; }
    sauver(S.collection);
    ecranCollection();
    const ok = ouvrirFenetre(`<h2 class="onomato rouge">CHAMPION DU MONDE !</h2><div class="fenetre-carte eclat-fusion">${carteJoueur(def)}</div>
      <p><b>${echap(def.nom)}</b> est maintenant Champion du Monde.</p><button class="principal" data-fermer>Continuer</button>`, true);
    activerReflets(ok);
  });
}

// Étoile (Champion du Monde) : choisir l'action dont le coût baisse de 1.
export function fenetreEtoile(id: string, enPieces = false) {
  const f = prochaineFusion(S.collection, id);
  if (!f || f.type !== 'etoile') return;
  // enPieces (série Noël, 02/12/2026) : l'étoile s'achète avec des pièces au lieu de doubles.
  const prixDe = (a: IdAction) => prixEtoileNoel(S.collection, id, a);
  const def = defPossede(S.collection, id);
  const et = etoilesDe(S.collection, id);
  const fe = ouvrirFenetre(`
    <h2>Étoile pour ${echap(def.nom)}</h2>
    <p>${enPieces ? `Avec tes pièces (${S.collection.dollars}) : 500, 1 000 puis 1 500 pièces pour la 1re, 2e et 3e étoile d'une action.` : `${R_.fusion.doublesParEtoile} doubles pour une étoile :`} Choisis l'action dont le coût baisse de 1 (3 étoiles maximum par action, coût minimum ${R_.fusion.coutMinimum}).</p>
    <div class="deck-liste">${def.actionsPossibles.map((a) => {
      const fam = ACTIONS[a].famille;
      const ok = f.actions.includes(a);
      const c = coutAction(def, a);
      return `
        <button class="deck-action" ${ok ? `data-etoile="${a}"` : 'disabled'}>
          <span class="ico f-${fam}">${ICONE[fam]}</span>
          <span class="a-nom">${echap(nomLocal(def.nation, a))} <span class="etoiles-action">${'★'.repeat(et[a] ?? 0)}${'☆'.repeat(R_.fusion.etoilesMaxParAction - (et[a] ?? 0))}</span></span>
          <span class="a-fr">${ok ? `Coût ${c} → ${Math.max(R_.fusion.coutMinimum, c - 1)}${enPieces ? ` · ${prixDe(a)} pièces` : ''}` : 'Déjà 3 étoiles'}</span>
          <span class="a-cout">${c}</span>
        </button>`;
    }).join('')}</div>
    <p class="note" data-choix-etoile>Touche une action, puis confirme.</p>
    <button class="principal" data-confirmer-etoile disabled>Confirmer l'étoile</button>
    <button class="lien" data-fermer>Annuler</button>`, true);
  // Deux temps (retour de Corentin du 28/11/2026) : l'action touchée est d'abord seulement choisie,
  // l'étoile n'est donnée qu'avec « Confirmer » (une étoile était partie sur une action touchée trop vite).
  let choisie: IdAction | null = null;
  const confirmer = fe.querySelector<HTMLButtonElement>('[data-confirmer-etoile]')!;
  fe.querySelectorAll<HTMLButtonElement>('[data-etoile]').forEach((b) =>
    b.addEventListener('click', () => {
      choisie = b.dataset.etoile as IdAction;
      fe.querySelectorAll('[data-etoile]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      fe.querySelector('[data-choix-etoile]')!.innerHTML = `Étoile sur <b>${echap(nomLocal(def.nation, choisie))}</b>${(deckDe(S.collection, id) ?? def.actions).includes(choisie) ? '' : ' · <b>attention</b> : cette action n\'est pas dans tes 4 actions de combat'}.`;
      confirmer.disabled = false;
      confirmer.textContent = `Confirmer l'étoile sur ${nomLocal(def.nation, choisie)}`;
    }));
  confirmer.addEventListener('click', () => {
      if (!choisie) return;
      const a = choisie;
      const stylesAvant = nbStyles(S.collection, id);
      const erreur = enPieces ? etoileNoel(S.collection, id, a) : fusionner(S.collection, id, a);
      fe.closest('.voile')?.remove();
      if (erreur) {
        if (!enPieces) return ecranFusion(`<p class="alerte">${echap(erreur)}</p>`);
        ecranCollection(); ouvrirFenetre(`<p class="alerte">${echap(erreur)}</p><button class="principal" data-fermer>OK</button>`, true); return;
      }
      sauver(S.collection);
      if (!enPieces) quete({ type: 'fusion', etoile: true });
      if (enPieces) ecranCollection(); else ecranFusion();
      const nouveau = nbStyles(S.collection, id) > stylesAvant;
      const ok = ouvrirFenetre(`
        <h2 class="onomato rouge">${nouveau ? 'NOUVEAU STYLE !' : 'ÉTOILE !'}</h2>
        <div class="fenetre-carte eclat-fusion">${carteJoueur(trouverLutteur(id))}</div>
        <p><b>${echap(nomLocal(def.nation, a))}</b> coûte maintenant ${coutAction(defPossede(S.collection, id), a)} d'endurance.</p>
        ${nouveau ? `<p>Style débloqué : <b>${STYLES_CARTE[nbStyles(S.collection, id)]}</b>. Tu peux changer de style dans la Collection.</p>` : ''}
        <button class="principal" data-fermer>Continuer</button>`, true);
      activerReflets(ok);
  });
}
