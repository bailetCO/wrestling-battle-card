// Les présentoirs du monde ouvert (étape C de la refonte, Corentin 10/12/2026) : ce que montre chaque section quand
// elle s'affiche sur le monde (un élément en grand au centre, on glisse pour passer au suivant). Ici : le contenu de
// chaque présentoir (ses articles, leurs prix, ce que fait l'achat). L'affichage est dans monde.ts
// (fenetrePresentoir), les règles du glissement dans src/moteur/presentoir.ts. Chaque rayon garde son fonctionnement.
import { CARTES_MERCATO_CHOIX, EVENEMENT_NEMEA, EVENEMENT_NOEL, REGLES, apercuMercato, doublesMercato, echangesRestants, trouverLutteur } from '../../moteur';
import { acheterBooster, acheterChampion, chancesRarete, joindreObjets, nbExemplaires, objetBuff, objetLutteurGagne, ouvrirBooster, pourcentChance, prochaineFusion, type Booster } from '../collection';
import { acheterObjetClassique, objetClassiquePris, objetsDuJour, prixObjetClassique } from '../boutique-objets';
import { acheterBuff, nbBuffs } from '../buffs';
import { versionApercu } from '../canal';
import { acheterCarteDuJour, acheterOffre, carteDuJourPrise, cartesDuJour, championsDuJour, echangerAuMercato, jourDe, offreDuJour, offrePrise } from '../club';
import { jetonsDe } from '../noel';
import { boutiqueNoelOuverte } from '../noel-en-ligne';
import { effetObjet, nbObjets, nomObjet, reglesSerie, reglesSerieNemea } from '../objets';
import { acheterEditionNemea, acheterObjetStand, afficheNemea, editionNemeaPrise, objetsAuStand, prixEditionNemea, prixObjetNemea } from '../objets-nemea';
import { acheterObjetMarche, objetsAuMarche, prixObjetMarche } from '../objets-noel';
import { passActif } from '../pass';
import { STAND_YALOUZ, acheterObjetYalouz, objetsYalouz, prixObjetYalouz } from '../stand-yalouz';
import { fenetreAchat, paiementsFermes, prixTexte } from './achat';
import { modeNemea } from './boutique-objets';
import { NIVEAUX, CARTES_NY, CARTES_BEACH, CARTES_CLASSIQUE, CARTES_GRAND_CHAMPION, CARTES_MARQUES, CARTES_NOEL, type DefLutteur, type NiveauCarte } from '../../moteur';
import { libererPlace, recruter } from '../collection';
import { palierDe, passDuMois, reclamer, recompenseGratuite, recompensePremium, texteRecompensePass } from '../pass';
import { etatRecompense, visuelPass } from './pass-monde';
import { possede, sauver, debloquerLegendaire, defPossede, enFragment, etoilesDe, fusionPrete, fusionner, legendaireDe, nbEtoiles, prixFusion } from '../collection';
import { ACTIONS, LUTTEURS, NATIONS, coutAction, nomLocal, type IdAction } from '../../moteur';
import { ICONE } from '../textes';
import { acheterVehicule, aLeQuad, equipementsVides, garageDe, garageEssai, lieuPermis, offreStand } from '../../moteur';
import { histoire, quete } from './progression';
import { ajouterEquipe, choisirCoach, coachDe, equipeDe, remplacerEquipe } from '../mon-equipe';
import { NOM_SERIE_FILTRE, SERIES_ORDRE, serieDe, type IdSerie } from '../series';
import { cartes } from './collection';
import { puissanceDe } from './filtres';
import { FILTRES_FUSION, corrigerFiltres, filtreActif, filtrerFusion, raretesPresentes, seriesPresentes } from '../fusion-filtres';
import { vignette } from './commun';
import { NOM_RARETE } from '../carte';
import { JETON } from './marche-noel';
import { iconeObjet } from './objets';
import { CARTES_AMIS } from '../cartes-joueurs';
import { EMPLACEMENTS, EMPLACEMENT_DE, TOUS_LES_OBJETS, demandeCase, lireObjet, niveauCarte, estObjetQuete, iconeObjetCollection, nomObjetCollection, nouveauxObjetsCollection, texteLudo, reprendreDuCoffre, toutDeposer, totalCollection } from '../../moteur';
import { NOM_EMPLACEMENT, poserObjet } from '../objets';
import { defJouee, objetsDe } from '../collection';
import { S } from './commun';
import { niveauDe } from './accueil';
import { miniCarteLutteur, notesChances } from './club';
import { visuelPaquet } from './fin';
import { icone } from './icones';
import type { MarquePartenaire } from '../stats-marques';
import { noterAchatStand } from './stats';

/** Ce que donne l'appui sur le bouton d'un article : un refus (une phrase) ; ce qui s'ouvre comme une récompense ;
 * `suite` : un autre présentoir (étape suivante) ; `confirmer` : une question avant de faire (`oui`) ;
 * `dehors` : on quitte le présentoir pour autre chose (le paiement en euros). */
export type Achat = string | { titre: string; boosters: Booster[]; echange?: boolean } | { suite: string } | { confirmer: string; bouton: string; oui: () => Achat } | { dehors: () => void } | { fiche: string };
/** Un article : `etiquette` remplace le prix sur le bouton (prix barré, « Achetée », « Choisir »…) ; `pris` : bouton
 * fermé (déjà acheté aujourd'hui, en rupture…) ; `libre` : pas de prix en monnaie du jeu (le bouton porte l'étiquette) ;
 * `mini` : sa petite image dans le ruban. */
export interface ArticlePresentoir { id: string; nom: string; sous: string; visuel: string; prix: number; etiquette?: string; pris?: boolean; libre?: boolean; mini?: string; acheter: () => Achat }
/** `monnaie` : ce qui paie ici quand ce ne sont pas les pièces (les jetons de Noël). `vide` : rien à montrer, la phrase à dire. */
/** Un filtre du présentoir : une rangée de pastilles à toucher (une seule allumée). */
export interface FiltrePresentoir { groupe: string; nom: string; choix: { val: string; nom: string; on: boolean }[] }
export interface Presentoir {
  titre: string; articles: ArticlePresentoir[]; pastilles: string; aide: string; monnaie?: { solde: number; ico: string; nom: string }; vide?: string;
  /** `ruban` : un ruban de petites images en bas, pour aller vite quand il y a beaucoup d'éléments. `retour` : où ramène la
   * croix (un autre présentoir, ou « equipe » : le tapis), au lieu du monde. `sansSolde` : on n'achète rien ici. */
  ruban?: boolean; retour?: string; sansSolde?: boolean; filtres?: FiltrePresentoir[]; filtrer?: (groupe: string, val: string) => void;
  /** `classeur` : un petit bouton montre les mêmes éléments en pages de classeur (monde.ts, fenetreClasseur). */
  classeur?: boolean;
  /** `recherche` : un champ « Chercher un nom » sous les filtres (la Forge, 17/12/2026) ; `chercher` reçoit le texte quand on
   * valide (touche « Rechercher » du clavier, ou en quittant le champ). `videFiltres` : les filtres ne laissent rien ;
   * le présentoir s'ouvre quand même, avec cette phrase à la place des cartes, pour pouvoir changer de filtre. */
  recherche?: string; chercher?: (texte: string) => void; videFiltres?: string;
  /** `voirEnGrand` : le présentoir s'ouvre en classeur, et toucher une case montre la carte en grand (le mur des amis). */
  voirEnGrand?: boolean;
  /** `pub` : le stand d'une marque partenaire (mention « Publicité », visites et achats comptés). */
  pub?: MarquePartenaire;
}

const R = REGLES;
const piece = () => icone('piece', 'prix-ico');
const sachet = (t: 'classique' | 'rare' | 'epique') => visuelPaquet({ type: t, cartes: Array(R.collection.boosters[t].cartes).fill(''), nouvelles: [] });
const NOM_BOOSTER = { classique: 'Booster classique', rare: 'Booster rare', epique: 'Booster épique' } as const;
const pastille = (nom: string, valeur: string, classe = '') => `<span class="mp-pastille ${classe}">${nom}<b>${valeur}</b></span>`;

// Les boosters : les trois sachets, les chances par carte.
function boosters(): Presentoir {
  const C = chancesRarete(), nom = { commune: 'Commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire' };
  return {
    titre: 'Boosters',
    articles: (['classique', 'rare', 'epique'] as const).map((t) => ({
      id: t, nom: NOM_BOOSTER[t], sous: `${R.collection.boosters[t].cartes} cartes`, prix: R.economie.prixBooster[t], visuel: sachet(t),
      acheter: () => { const r = acheterBooster(S.collection, t, Math.random); return typeof r === 'string' ? r : { titre: 'Booster acheté', boosters: [r] }; },
    })),
    pastilles: (['commune', 'rare', 'epique', 'legendaire'] as const).filter((r) => (C[r] ?? 0) > 0).map((r) => pastille(nom[r], pourcentChance(C[r] ?? 0), `ch-${r}`)).join(''),
    aide: `<h3>Chances d'obtention (par carte)</h3>${notesChances()}`,
  };
}

// Les buffs : un par taille. Le buff acheté s'ouvre comme une récompense ; on le pose ensuite depuis la Collection.
function buffs(): Presentoir {
  const B = R.buffs, plafond = String(B.plafond).replace('.', ',');
  return {
    titre: 'Buffs',
    articles: B.tailles.map((t) => ({
      id: `buff-${t}`, nom: `Buff +${t} %`, sous: `Tu en as ${nbBuffs(S.collection, t)}`, prix: B.prixPieces[t], visuel: `<span class="mp-objet">${icone(`buff-${t}`, 'mp-ico')}</span>`,
      acheter: () => acheterBuff(S.collection, t) ?? { titre: 'Buff acheté', boosters: joindreObjets([], [objetBuff(t)]) },
    })),
    pastilles: pastille('Par carte', `jusqu'à +${plafond} %`) + pastille('En ligne', 'ne compte pas'),
    aide: `<h3>Les buffs</h3><p class="note">Un buff améliore une carte (endurance, force, récupération) pour toujours, jusqu'à +${plafond} % par carte. Il compte contre l'ordinateur, jamais en ligne.</p><p class="note">Une fois acheté, pose-le depuis la Collection : touche une carte.</p>`,
  };
}

// Les Légendaires vendues en Champion du Monde : celles du jour, les mêmes pour tous.
function champions(): Presentoir {
  const prix = R.saison.prixChampion, enVente = championsDuJour(jourDe());
  return {
    titre: 'Champions',
    articles: enVente.map((id) => {
      const l = trouverLutteur(id), n = nbExemplaires(S.collection, l.id);
      const sous = !n ? 'Nouvelle carte' : niveauDe(l.id) === 'champion' ? `Tu en as ${n} : un double pour ses étoiles` : 'Ta Légendaire passe Champion';
      return { id, nom: l.nom, sous, prix, visuel: miniCarteLutteur(l, '', '', 'champion'),
        acheter: () => { const r = acheterChampion(S.collection, id, enVente); return typeof r === 'string' ? r : { titre: 'Légendaire en Champion du Monde', boosters: [r] }; } };
    }),
    pastilles: pastille('Niveau', 'Champion du Monde', 'ch-legendaire') + pastille('Nouvelles cartes', 'demain'),
    aide: `<h3>Légendaires en Champion du Monde</h3><p class="note">Chaque jour, ${R.saison.championsParJour} Légendaires de la série de base, vendues directement au niveau Champion du Monde, les mêmes pour tous.</p><p class="note">Déjà Légendaire chez toi : elle passe Champion. Déjà Champion : un double pour ses étoiles. De nouvelles Légendaires demain.</p>`,
  };
}

// L'offre du jour (un booster à prix réduit, une fois) puis les cartes du jour (une fois chacune).
function offreJour(): Presentoir {
  const jour = jourDe(), o = offreDuJour(jour), prise = offrePrise(S.collection, jour), remise = Math.round(R.economie.offreDuJour.reduction * 100);
  const offre: ArticlePresentoir = {
    id: 'offre', nom: `${NOM_BOOSTER[o.type]} −${remise} %`, sous: 'Une fois aujourd’hui', prix: o.prix, visuel: sachet(o.type), pris: !!prise,
    etiquette: prise ? 'Acheté !' : `<s>${o.avant}</s> ${o.prix} ${piece()}`,
    acheter: () => { const r = acheterOffre(S.collection, jour); return r !== 'classique' && r !== 'rare' && r !== 'epique' ? r : { titre: 'Offre du jour', boosters: [ouvrirBooster(S.collection, Math.random, r)] }; },
  };
  const cartes: ArticlePresentoir[] = cartesDuJour(jour).map((k) => {
    const l = trouverLutteur(k.id), pris = !!carteDuJourPrise(S.collection, jour, k.id), f = prochaineFusion(S.collection, k.id);
    const sous = f ? `${Math.min(f.doublesDispo, f.doublesNecessaires)}/${f.doublesNecessaires} doubles avant la fusion` : nbExemplaires(S.collection, k.id) ? 'Déjà au maximum' : 'Nouvelle carte';
    return { id: k.id, nom: l.nom, sous, prix: k.prix, visuel: miniCarteLutteur(l, '', '', l.rarete), pris, etiquette: pris ? 'Achetée' : undefined,
      acheter: () => { const r = acheterCarteDuJour(S.collection, jour, k.id); return typeof r === 'string' ? r : { titre: 'Carte du jour', boosters: [{ type: 'recompense', cartes: [k.id], nouvelles: r.nouvelle ? [k.id] : [] }] }; } };
  });
  return {
    titre: 'Offres du jour',
    articles: [offre, ...cartes],
    pastilles: pastille('Offre', `−${remise} %`, 'ch-legendaire') + pastille('Cartes du jour', String(cartes.length)) + pastille('Nouveautés', 'demain'),
    aide: `<h3>Offres du jour</h3><p class="note">Un booster à −${remise} %, une fois aujourd'hui. Nouvelle offre demain.</p><p class="note">Chaque carte du jour s'achète une fois aujourd'hui. De nouvelles cartes demain.</p>`,
  };
}

// ---------- Les objets de lutteur : le rayon de tous les jours et les stands d'événement ----------
const visuelObjet = (id: string) => `<span class="mp-objet">${iconeObjet(id, 'obj-ico mp-obj')}</span>`;
const sousObjet = (id: string) => `${effetObjet(id)}${nbObjets(S.collection, id) ? ` · tu en as ${nbObjets(S.collection, id)}` : ''}`;
const objetAchete = (pb: string | null, id: string): Achat => pb ?? { titre: 'Objet acheté', boosters: joindreObjets([], [objetLutteurGagne(id)]) };
const AIDE_OBJET = '<p class="note">Un objet acheté va dans ton inventaire : pose-le depuis la fiche d’une carte (Collection).</p>';
const dateCourte = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');

// Un achat au stand d'une marque partenaire : compté (avec l'accord du joueur).
const objetMarqueAchete = (pb: string | null, id: string): Achat => { if (!pb) noterAchatStand(id); return objetAchete(pb, id); };

// Les objets du jour, en pièces : un achat par objet (3 par jour, 6 avec le Pass Lutteur).
function objets(): Presentoir {
  const jour = jourDe(), pass = passActif(S.collection), B = R.objets.boutique;
  return {
    titre: 'Objets',
    articles: objetsDuJour(jour, pass).map((id) => {
      const pris = objetClassiquePris(S.collection, jour, id);
      return { id, nom: nomObjet(id), sous: sousObjet(id), prix: prixObjetClassique(id)!, visuel: visuelObjet(id), pris, etiquette: pris ? 'Acheté' : undefined,
        acheter: () => objetAchete(acheterObjetClassique(S.collection, jour, id, pass), id) };
    }),
    pastilles: pastille('Aujourd’hui', `${pass ? B.parJourPass : B.parJour} objets`) + (pass ? '' : pastille('Avec le Pass', `${B.parJourPass} objets`, 'ch-legendaire')) + pastille('Nouveaux objets', 'demain'),
    aide: `<h3>Objets de lutteur</h3><p class="note">${B.parJour} objets par jour, ${B.parJourPass} avec le Pass Lutteur. Chacun s'achète une fois. Nouveaux objets demain.</p><p class="note">Les objets III se gagnent avec les événements.</p>${AIDE_OBJET}`,
  };
}

// Le stand Nemea pendant l'événement : ses objets I et II en pièces.
function standNemea(): Presentoir {
  const jour = jourDe();
  if (modeNemea(jour) !== 'stand') return { titre: 'Stand Nemea', articles: [], pastilles: '', aide: '', vide: 'Le stand Nemea est fermé pour l’instant.' };
  return {
    titre: 'Stand Nemea', pub: 'nemea',
    articles: objetsAuStand().map((id) => ({ id, nom: nomObjet(id), sous: sousObjet(id), prix: prixObjetNemea(id)!, visuel: visuelObjet(id),
      acheter: () => objetMarqueAchete(acheterObjetStand(S.collection, id, jour), id) })),
    pastilles: pastille('Jusqu’au', dateCourte(EVENEMENT_NEMEA.fin)) + pastille('Objets III', 'quêtes Nemea'),
    aide: `<h3>Stand Nemea</h3><p class="note">Ouvert jusqu'au ${dateCourte(EVENEMENT_NEMEA.fin)}. Bonus de série : ${reglesSerieNemea()}.</p><p class="note">Les objets III se gagnent avec les quêtes Nemea.</p>${AIDE_OBJET}`,
  };
}

// L'édition limitée Nemea, après l'événement : quelques objets par semaine, au prix doublé, certains en rupture.
function editionNemea(): Presentoir {
  const jour = jourDe(), E = EVENEMENT_NEMEA.objets.editionLimitee;
  if (modeNemea(jour) !== 'edition') return { titre: 'Édition limitée', articles: [], pastilles: '', aide: '', vide: 'L’édition limitée Nemea n’est pas ouverte pour l’instant.' };
  return {
    titre: 'Édition limitée', pub: 'nemea',
    articles: afficheNemea(jour).map((o) => {
      const achete = editionNemeaPrise(S.collection, jour, o.id);
      return { id: o.id, nom: nomObjet(o.id), sous: sousObjet(o.id), prix: prixEditionNemea(o.id) ?? 0, visuel: visuelObjet(o.id), pris: !o.enVente || achete,
        etiquette: !o.enVente ? 'En rupture' : achete ? 'Acheté' : undefined,
        acheter: () => objetMarqueAchete(acheterEditionNemea(S.collection, o.id, jour, versionApercu), o.id) };
    }),
    pastilles: pastille('Par semaine', `${E.aLaffiche} objets`) + pastille('Prix', 'doublé', 'ch-legendaire') + pastille('Nouveaux objets', 'lundi'),
    aide: `<h3>Édition limitée Nemea</h3><p class="note">Les derniers objets de l'événement, ${E.aLaffiche} par semaine, au prix doublé. Certains sont en rupture selon les jours : repasse demain !</p><p class="note">Un exemplaire de chaque par semaine, nouveaux objets lundi.</p>${AIDE_OBJET}`,
  };
}

// Le stand Yalouz : ses objets I et II en pièces.
function standYalouz(): Presentoir {
  const jour = jourDe();
  return {
    titre: 'Stand Yalouz', pub: 'yalouz',
    articles: objetsYalouz().map((id) => ({ id, nom: nomObjet(id), sous: sousObjet(id), prix: prixObjetYalouz(id)!, visuel: visuelObjet(id),
      acheter: () => objetMarqueAchete(acheterObjetYalouz(S.collection, id, jour, versionApercu), id) })),
    pastilles: pastille('Du', dateCourte(STAND_YALOUZ.debut)) + pastille('Au', `${dateCourte(STAND_YALOUZ.fin)} inclus`),
    aide: `<h3>Stand Yalouz</h3><p class="note">Du ${dateCourte(STAND_YALOUZ.debut)} au ${dateCourte(STAND_YALOUZ.fin)} inclus. Bonus de série : ${reglesSerie('yalouz')}.</p>${AIDE_OBJET}`,
  };
}

// Le Marché de Noël : ses objets en jetons de Noël, quand le Marché est ouvert (on le lit en ligne).
async function marcheNoel(): Promise<Presentoir> {
  const jour = jourDe(), solde = jetonsDe(S.collection);
  if (!(await boutiqueNoelOuverte())) return { titre: 'Marché de Noël', articles: [], pastilles: '', aide: '', vide: 'Les objets de Noël arrivent avec l’ouverture du Marché de Noël.' };
  return {
    titre: 'Marché de Noël',
    monnaie: { solde, ico: JETON, nom: 'jetons' },
    articles: objetsAuMarche().map((id) => ({ id, nom: nomObjet(id), sous: sousObjet(id), prix: prixObjetMarche(id)!, visuel: visuelObjet(id),
      acheter: () => objetAchete(acheterObjetMarche(S.collection, id, jour, true), id) })),
    pastilles: pastille('Jusqu’au', dateCourte(EVENEMENT_NOEL.fin)) + pastille('Objets III', 'quêtes de la semaine'),
    aide: `<h3>Marché de Noël</h3><p class="note">En jetons de Noël, jusqu'au ${dateCourte(EVENEMENT_NOEL.fin)}. Bonus de série : ${reglesSerie('noel')}.</p><p class="note">Les objets III se gagnent avec les quêtes de la semaine.</p>${AIDE_OBJET}`,
  };
}

// ---------- Les pièces (achat en euros) : fermé tant que les paiements ne sont pas ouverts ----------
function pieces(): Presentoir {
  const ferme = paiementsFermes(), ICO = ['bourse', 'sac-pieces', 'malle-pieces', 'malle-pieces'];
  return {
    titre: 'Pièces',
    articles: Object.values(R.boutiqueEuros).filter((p) => !p.pass).map((p, k) => ({
      id: p.id, nom: `${p.pieces.toLocaleString('fr-FR')} pièces`, sous: p.bonus ? `+${p.bonus} % offerts` : 'Ajoutées à ton compte', prix: 0, libre: true, pris: ferme,
      visuel: `<span class="mp-objet">${icone(ICO[k] ?? 'sac-pieces', 'mp-ico')}</span>`,
      etiquette: ferme ? 'Bientôt disponible' : prixTexte(p.centimes),
      acheter: () => ({ dehors: () => fenetreAchat(p.id) }),
    })),
    pastilles: ferme ? pastille('Achats en euros', 'au lancement du jeu') : pastille('Paiement', 'sécurisé'),
    aide: `<h3>Pièces</h3><p class="note">${ferme ? 'Les achats en euros ouvriront au lancement officiel du jeu. En attendant, tout se gagne en jouant !' : 'Paiement sécurisé, pièces ajoutées à ton compte.'}</p>`,
  };
}

// ---------- Le Mercato saisonnier : 1) le double de Noël qu'on donne, 2) la carte Classique qu'on reçoit ----------
let mercatoDonne: string | null = null;
const AIDE_MERCATO = '<h3>Mercato saisonnier</h3><p class="note">Donne un double d’une carte de la collection Noël et choisis une carte Classique : elle arrive au niveau de ton double.</p><p class="note">Un échange par jour, et tu gardes toujours un exemplaire de ta carte.</p>';
const PASTILLES_MERCATO = () => pastille('Par jour', `${R.mercato.parJour} échange${R.mercato.parJour > 1 ? 's' : ''}`) + pastille('Ta carte', 'tu en gardes une');
function mercato(): Presentoir {
  const doubles = doublesMercato(S.collection), base = { titre: 'Mercato', pastilles: PASTILLES_MERCATO(), aide: AIDE_MERCATO };
  mercatoDonne = null;
  if (echangesRestants(S.collection.mercato, jourDe()) <= 0) return { ...base, articles: [], vide: 'Échange du jour fait. Le Mercato rouvre demain.' };
  if (!doubles.length) return { ...base, articles: [], vide: 'Aucun double de la collection Noël pour l’instant. Reviens avec une carte de Noël en double.' };
  return { ...base,
    articles: doubles.map((l) => ({ id: l.id, nom: l.nom, sous: `Ton double de Noël · ${nbExemplaires(S.collection, l.id) - 1} en trop`, prix: 0, libre: true, etiquette: 'Donner ce double',
      visuel: miniCarteLutteur(l, '', '', niveauDe(l.id)), acheter: () => { mercatoDonne = l.id; return { suite: 'mercato-choix' }; } })) };
}
function mercatoChoix(): Presentoir {
  const jour = jourDe(), donne = mercatoDonne && doublesMercato(S.collection).some((l) => l.id === mercatoDonne) ? trouverLutteur(mercatoDonne) : null;
  if (!donne || echangesRestants(S.collection.mercato, jour) <= 0) return mercato();
  const EFFET = { nouvelle: 'Nouvelle carte', monte: 'Elle monte', exemplaire: '+1 exemplaire' };
  return {
    titre: 'Carte reçue', aide: AIDE_MERCATO, retour: 'mercato', sansSolde: true,
    pastilles: pastille('Tu donnes', `un double de ${donne.nom}`) + pastille('Niveau reçu', NOM_RARETE[donne.rarete], `ch-${donne.rarete}`),
    articles: CARTES_MERCATO_CHOIX.map((l) => {
      const a = apercuMercato(S.collection, donne, l);
      const quoi = a.effet === 'nouvelle' ? `tu reçois ${l.nom} en ${NOM_RARETE[a.niveau]}` : a.effet === 'monte' ? `ta carte ${l.nom} monte en ${NOM_RARETE[a.niveau]}` : `tu reçois un exemplaire de plus de ${l.nom}`;
      return { id: l.id, nom: l.nom, sous: `${EFFET[a.effet]} · ${NOM_RARETE[a.niveau]}`, prix: 0, libre: true, etiquette: 'Échanger', visuel: miniCarteLutteur(l, '', '', a.niveau),
        acheter: () => ({ bouton: 'Échanger', confirmer: `Contre un double de ${donne.nom}, ${quoi}. Un seul échange par jour.`,
          oui: () => {
            const r = echangerAuMercato(S.collection, jour, donne.id, l.id);
            if (typeof r === 'string') return r;
            mercatoDonne = null;
            return { titre: 'Transfert !', echange: true, boosters: [{ type: 'recompense', cartes: [l.id], nouvelles: r.effet === 'nouvelle' ? [l.id] : [] }] };
          } }) };
    }),
  };
}

// ---------- Le choix d'un lutteur pour l'équipe (une place vide, le coach, ou à la place d'un autre) ----------
export type PourEquipe = 'equipe' | 'coach' | { remplacer: string };
let pourEquipe: PourEquipe = 'equipe';
const FILTRE_EQ: { serie: IdSerie | 'toutes'; rarete: NiveauCarte | 'toutes' } = { serie: 'toutes', rarete: 'toutes' };
/** À appeler avant d'ouvrir le présentoir « equipe-choix » : pour quoi on choisit. */
export const preparerChoixEquipe = (pour: PourEquipe) => { pourEquipe = pour; };
/** Toutes les cartes du jeu, toutes collections confondues, une fois chacune. */
export const toutesLesCartes = (): DefLutteur[] => [...new Map([...cartes(), ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_MARQUES, ...CARTES_BEACH, ...CARTES_NY, ...CARTES_GRAND_CHAMPION].map((l) => [l.id, l])).values()];
const miniDe = (l: DefLutteur) => `<span class="vignette">${vignette(l, niveauDe(l.id))}</span>`;
function equipeChoix(): Presentoir {
  const pour = pourEquipe, eq = equipeDe(S.collection), coach = coachDe(S.collection);
  const libres = toutesLesCartes().filter((l) => possede(S.collection, l.id) && !eq.includes(l.id) && l.id !== coach)
    .sort((a, b) => (puissanceDe(b, niveauDe(b.id)) ?? 0) - (puissanceDe(a, niveauDe(a.id)) ?? 0));
  const liste = pour === 'coach' ? [...libres, ...eq.map((id) => trouverLutteur(id))] : libres;
  const titre = pour === 'coach' ? 'Mon coach' : pour === 'equipe' ? 'Ajouter' : `Remplacer ${trouverLutteur(pour.remplacer).nom}`;
  const bouton = pour === 'coach' ? 'Choisir comme coach' : pour === 'equipe' ? 'Ajouter à mon équipe' : 'Le mettre à sa place';
  const series = SERIES_ORDRE.filter((x) => liste.some((l) => serieDe(l.id) === x)), raretes = NIVEAUX.filter((n) => liste.some((l) => niveauDe(l.id) === n));
  if (FILTRE_EQ.serie !== 'toutes' && !series.includes(FILTRE_EQ.serie)) FILTRE_EQ.serie = 'toutes';
  if (FILTRE_EQ.rarete !== 'toutes' && !raretes.includes(FILTRE_EQ.rarete)) FILTRE_EQ.rarete = 'toutes';
  let vues = liste.filter((l) => (FILTRE_EQ.serie === 'toutes' || serieDe(l.id) === FILTRE_EQ.serie) && (FILTRE_EQ.rarete === 'toutes' || niveauDe(l.id) === FILTRE_EQ.rarete));
  if (!vues.length && liste.length) { FILTRE_EQ.rarete = 'toutes'; vues = liste.filter((l) => FILTRE_EQ.serie === 'toutes' || serieDe(l.id) === FILTRE_EQ.serie); }
  return {
    titre, retour: 'equipe', ruban: true, sansSolde: true,
    vide: 'Toutes tes cartes sont déjà prises. Ouvre des boosters pour en avoir d’autres.',
    filtres: liste.length ? [
      { groupe: 'serie', nom: 'Collection', choix: [{ val: 'toutes', nom: 'Toutes', on: FILTRE_EQ.serie === 'toutes' }, ...series.map((x) => ({ val: x, nom: NOM_SERIE_FILTRE[x], on: FILTRE_EQ.serie === x }))] },
      { groupe: 'rarete', nom: 'Rareté', choix: [{ val: 'toutes', nom: 'Toutes', on: FILTRE_EQ.rarete === 'toutes' }, ...raretes.map((n) => ({ val: n, nom: NOM_RARETE[n], on: FILTRE_EQ.rarete === n }))] }] : [],
    filtrer: (groupe, val) => { if (groupe === 'serie') FILTRE_EQ.serie = val as IdSerie | 'toutes'; else FILTRE_EQ.rarete = val as NiveauCarte | 'toutes'; },
    articles: vues.map((l) => ({
      id: l.id, nom: l.nom, sous: `${l.origine} · ${NOM_RARETE[niveauDe(l.id)]}`, prix: 0, libre: true, etiquette: bouton, mini: miniDe(l),
      visuel: miniCarteLutteur(l, '', '', niveauDe(l.id)),
      acheter: () => {
        const erreur = pour === 'coach' ? choisirCoach(S.collection, l.id) : pour === 'equipe' ? ajouterEquipe(S.collection, l.id) : remplacerEquipe(S.collection, pour.remplacer, l.id);
        if (erreur) return erreur;
        sauver(S.collection);
        return { suite: 'equipe' };
      },
    })),
    pastilles: pour === 'coach' ? pastille('Le coach', 'joue tes combats solo') : '',
    aide: pour === 'coach' ? '<h3>Mon coach</h3><p class="note">Il jouera tous tes combats solo. Une carte de l’équipe choisie comme coach quitte l’équipe.</p>'
      : '<h3>Mon équipe</h3><p class="note">Glisse, ou touche une petite carte du ruban, pour voir tes lutteurs un par un. Les filtres du haut gardent une collection ou une rareté.</p>',
  };
}

// ---------- Ma collection (Corentin, 10/12/2026) : le présentoir à ruban, et son petit bouton « classeur » ----------
// Toutes les cartes du jeu : celles du joueur d'abord (les plus fortes en tête), puis celles qui lui manquent (grisées).
// Le bouton d'une carte ouvre sa fiche « carte équipée » (monde.ts, fenetreFiche), dont la croix ramène ici.
type VoirCollection = 'toutes' | 'miennes' | 'manquantes';
const FILTRE_COL: { serie: IdSerie | 'toutes'; rarete: NiveauCarte | 'toutes'; voir: VoirCollection } = { serie: 'toutes', rarete: 'toutes', voir: 'toutes' };
function collection(): Presentoir {
  const toutes = toutesLesCartes(), mien = (l: DefLutteur) => possede(S.collection, l.id);
  const niveau = (l: DefLutteur) => (mien(l) ? niveauDe(l.id) : l.rarete);
  const liste = [...toutes.filter(mien).sort((a, b) => (puissanceDe(b, niveauDe(b.id)) ?? 0) - (puissanceDe(a, niveauDe(a.id)) ?? 0)), ...toutes.filter((l) => !mien(l))];
  const series = SERIES_ORDRE.filter((x) => liste.some((l) => serieDe(l.id) === x)), raretes = NIVEAUX.filter((n) => liste.some((l) => niveau(l) === n));
  const F = FILTRE_COL;
  if (F.serie !== 'toutes' && !series.includes(F.serie)) F.serie = 'toutes';
  if (F.rarete !== 'toutes' && !raretes.includes(F.rarete)) F.rarete = 'toutes';
  const garde = (l: DefLutteur) => (F.serie === 'toutes' || serieDe(l.id) === F.serie) && (F.rarete === 'toutes' || niveau(l) === F.rarete) && (F.voir === 'toutes' || mien(l) === (F.voir === 'miennes'));
  let vues = liste.filter(garde);
  // Des filtres qui ne laissent rien : on relâche la rareté, puis tout le reste, plutôt que de montrer un présentoir vide.
  if (!vues.length) { F.rarete = 'toutes'; vues = liste.filter(garde); }
  if (!vues.length) { F.voir = 'toutes'; vues = liste.filter(garde); }
  const nb = toutes.filter(mien).length;
  return {
    titre: 'Ma collection', ruban: true, classeur: true, sansSolde: true,
    vide: 'Aucune carte à montrer pour l’instant.',
    filtres: [
      { groupe: 'serie', nom: 'Collection', choix: [{ val: 'toutes', nom: 'Toutes', on: F.serie === 'toutes' }, ...series.map((x) => ({ val: x, nom: NOM_SERIE_FILTRE[x], on: F.serie === x }))] },
      { groupe: 'rarete', nom: 'Rareté', choix: [{ val: 'toutes', nom: 'Toutes', on: F.rarete === 'toutes' }, ...raretes.map((n) => ({ val: n, nom: NOM_RARETE[n], on: F.rarete === n }))] },
      { groupe: 'voir', nom: 'Cartes', choix: [{ val: 'toutes', nom: 'Toutes', on: F.voir === 'toutes' }, { val: 'miennes', nom: 'Mes cartes', on: F.voir === 'miennes' }, { val: 'manquantes', nom: 'Il me manque', on: F.voir === 'manquantes' }] }],
    filtrer: (groupe, val) => { if (groupe === 'serie') F.serie = val as IdSerie | 'toutes'; else if (groupe === 'rarete') F.rarete = val as NiveauCarte | 'toutes'; else F.voir = val as VoirCollection; },
    articles: vues.map((l) => {
      const a = mien(l), n = niveau(l), ex = a ? nbExemplaires(S.collection, l.id) : 0;
      return {
        id: l.id, nom: l.nom, prix: 0, libre: true, etiquette: 'Voir la fiche',
        sous: a ? `${l.origine} · ${NOM_RARETE[n]}${ex > 1 ? ` · ×${ex}` : ''}` : `${l.origine} · pas encore dans ta collection`,
        mini: a ? miniDe(l) : `<span class="vignette mp-manquante">${vignette(l, n)}</span>`,
        visuel: miniCarteLutteur(l, '', a ? '' : 'data-manquante', n),
        acheter: () => ({ fiche: l.id }),
      };
    }),
    pastilles: pastille('Mes cartes', `${nb} / ${toutes.length}`),
    aide: '<h3>Ma collection</h3><p class="note">Glisse, ou touche une petite carte du ruban, pour voir tes cartes une par une. Le petit bouton à carreaux, en haut, les range en classeur : 9 cartes par page, on tourne les pages.</p><p class="note">Les cartes grisées te manquent encore. « Voir la fiche » ouvre la carte, ses objets et ses réglages.</p>',
  };
}

// ---------- Le coffre-fort de la Maison du lutteur (Corentin, 10/12/2026) : les objets à collectionner ----------
// Chaque sorte d'objet trouvée, en grand : combien au coffre, combien dans le Sac. Le premier élément vide le Sac dans
// le coffre. Ces objets n'ont aucun effet : ils se collectionnent (règles : src/moteur/objets-collection.ts).
export const visuelCollection = (id: string) => `<span class="mp-objet">${icone(iconeObjetCollection(id), 'mp-ico')}</span>`;
function coffreFort(): Presentoir {
  const e = S.collection.objetsCollection ?? nouveauxObjetsCollection(), aDeposer = e.sac.filter((x) => !estObjetQuete(x));
  const sortes = [...new Set([...Object.keys(e.coffre), ...aDeposer])];
  const total = Object.keys(REGLES.collectionObjets.noms).length;
  return {
    titre: 'Mon coffre-fort', ruban: true, sansSolde: true,
    vide: 'Ton coffre-fort est vide. Les objets que tu trouves vont dans ton Sac (' + REGLES.collectionObjets.sac + ' objets à échanger au plus), puis ici. La Maman de Coco, près de la Maison de Corentin, en cherche un chaque jour.',
    articles: [
      ...(aDeposer.length ? [{
        id: '@deposer', nom: 'Vider mon Sac', prix: 0, libre: true, etiquette: `Déposer ${aDeposer.length} objet${aDeposer.length > 1 ? 's' : ''}`,
        sous: `Ton Sac porte ${aDeposer.length} objet${aDeposer.length > 1 ? 's' : ''} rare${aDeposer.length > 1 ? 's' : ''}, souvenirs compris`,
        mini: icone('sac-pieces', 'obj-ico mini'), visuel: `<span class="mp-objet">${icone('sac-pieces', 'mp-ico')}</span>`,
        acheter: (): Achat => { S.collection.objetsCollection = toutDeposer(e); sauver(S.collection); return { suite: 'coffre-fort' }; },
      }] : []),
      ...sortes.map((x) => {
        const auCoffre = e.coffre[x] ?? 0, auSac = aDeposer.filter((y) => y === x).length;
        return { id: x, nom: nomObjetCollection(x), prix: 0, libre: true, pris: true, etiquette: auCoffre ? 'Reprendre dans mon Sac' : 'Objet rare',
          sous: [auCoffre ? `×${auCoffre} au coffre` : '', auSac ? `×${auSac} dans ton Sac` : ''].filter(Boolean).join(' · '),
          mini: icone(iconeObjetCollection(x), 'obj-ico mini'), visuel: visuelCollection(x), acheter: (): Achat => {
            const r = auCoffre ? reprendreDuCoffre(e, x) : null;
            if (!r) return auCoffre ? 'Ton Sac est plein : ' + texteLudo('sacRegle') : 'Cet objet est déjà dans ton Sac.';
            S.collection.objetsCollection = r; sauver(S.collection); return { suite: 'coffre-fort' };
          } };
      }),
    ],
    pastilles: pastille('Sortes trouvées', `${sortes.length} / ${total}`) + pastille('Objets', String(totalCollection(e))),
    aide: `<h3>Mon coffre-fort</h3><p class="note">Les objets rares n’ont aucun effet en combat : on les garde. Ton Sac porte ${REGLES.collectionObjets.sac} objets à échanger au plus (Exploration, Combats) ; un de plus, et le plus ancien vient ici tout seul. Les souvenirs des personnages et des événements n’ont pas de limite. Tu peux vider ton Sac d’un coup, ou toucher un objet du coffre pour le reprendre. ${texteLudo('sacRegle')} Il puise aussi dans ce coffre-fort : inutile d’y reprendre tes objets pour lui. Il change d’île chaque semaine.</p>`,
  };
}

// ---------- Le Râtelier des objets, dans la Forge (Corentin, 10/12/2026) ----------
// Un objet en grand (combien j'en ai, son effet, les cartes qui en portent) ; « Poser sur une carte » ouvre le choix de
// la carte (« ratelier-carte »), puis, pour un maillot, le choix de la case (« ratelier-case ») ; la fiche de la carte
// s'ouvre ensuite, avec l'objet posé. Mêmes règles qu'avant (poserObjet).
let objetChoisi: string | null = null, carteChoisie: string | null = null;
const porteurs = (id: string) => Object.entries(S.collection.objetsCartes).filter(([c, ob]) => (S.collection.exemplaires[c] ?? 0) > 0 && Object.values(ob ?? {}).includes(id)).map(([c]) => c);
function ratelier(): Presentoir {
  const ids = TOUS_LES_OBJETS.filter((x) => nbObjets(S.collection, x) > 0 || porteurs(x).length);
  return {
    titre: 'Mes objets', ruban: true, sansSolde: true,
    vide: 'Aucun objet pour l’instant : ils s’achètent à la Boutique (rayon Objets) et se gagnent pendant les événements.',
    articles: ids.map((x) => {
      const n = nbObjets(S.collection, x), sur = porteurs(x);
      return {
        id: x, nom: nomObjet(x), prix: 0, libre: true, pris: !n, etiquette: n ? 'Poser sur une carte' : 'Tous posés',
        sous: `${effetObjet(x)} · ${NOM_EMPLACEMENT[EMPLACEMENT_DE[lireObjet(x)!.sorte]]} · ${n ? `×${n} dans le râtelier` : 'aucun libre'}${sur.length ? ` · porté par ${sur.map((c) => trouverLutteur(c).nom).join(', ')}` : ''}`,
        mini: iconeObjet(x, 'obj-ico mini'), visuel: visuelObjet(x),
        acheter: (): Achat => { objetChoisi = x; return { suite: 'ratelier-carte' }; },
      };
    }),
    pastilles: pastille('Objets', String(ids.reduce((t, x) => t + nbObjets(S.collection, x), 0))),
    aide: '<h3>Mes objets</h3><p class="note">Un objet par emplacement et par carte : un maillot, un casque ou des écouteurs, un outil d’entraînement… Il compte partout, en ligne aussi, et se retire quand tu veux depuis la fiche de la carte. Trois objets identiques : Tony, le forgeron, en fait un meilleur.</p>',
  };
}
function ratelierCarte(): Presentoir {
  const x = objetChoisi ?? '', e = lireObjet(x) ? EMPLACEMENT_DE[lireObjet(x)!.sorte] : EMPLACEMENTS[0];
  const miennes = cartes().filter((l) => possede(S.collection, l.id)).sort((a, b) => (puissanceDe(b, niveauDe(b.id)) ?? 0) - (puissanceDe(a, niveauDe(a.id)) ?? 0));
  return {
    titre: lireObjet(x) ? nomObjet(x) : 'Mes objets', ruban: true, sansSolde: true, retour: 'ratelier',
    vide: 'Aucune carte à équiper pour l’instant.',
    articles: miennes.map((l) => {
      const deja = objetsDe(S.collection, l.id)?.[e];
      return {
        id: l.id, nom: l.nom, prix: 0, libre: true, pris: deja === x, etiquette: deja === x ? 'Déjà posé' : deja ? 'Remplacer' : 'Poser ici',
        sous: `${NOM_EMPLACEMENT[e]} : ${deja ? nomObjet(deja) : 'libre'}`, mini: miniDe(l), visuel: miniCarteLutteur(l, '', '', niveauDe(l.id)),
        acheter: (): Achat => {
          if (demandeCase(lireObjet(x)!)) { carteChoisie = l.id; return { suite: 'ratelier-case' }; }
          const pb = poserObjet(S.collection, l.id, x);
          if (pb) return pb;
          sauver(S.collection);
          return { fiche: l.id };
        },
      };
    }),
    pastilles: pastille('Objet', nomObjet(x)),
    aide: '<h3>Poser un objet</h3><p class="note">Choisis la carte qui portera l’objet. L’objet déjà posé à cet emplacement revient dans ton râtelier.</p>',
  };
}
function ratelierCase(): Presentoir {
  const x = objetChoisi ?? '', id = carteChoisie ?? '', def = trouverLutteur(id), jouee = defJouee(S.collection, id);
  return {
    titre: nomObjet(x), sansSolde: true, retour: 'ratelier-carte',
    articles: jouee.actions.slice(0, 4).map((a, k) => ({
      id: String(k), nom: `Case ${k + 1}`, prix: 0, libre: true, etiquette: 'Choisir cette case',
      sous: `${nomLocal(def.nation, a)} · coût ${coutAction(jouee, a)}`,
      visuel: `<span class="mp-objet mp-case"><b class="mp-case-n">${k + 1}</b><small>${nomLocal(def.nation, a)}</small></span>`,
      acheter: (): Achat => { const pb = poserObjet(S.collection, id, x, k); if (pb) return pb; sauver(S.collection); return { fiche: id }; },
    })),
    pastilles: pastille('Carte', def.nom),
    aide: `<h3>${nomObjet(x)}</h3><p class="note">${effetObjet(x)}. Si tu changes les actions de la carte, l’objet reste sur la case : il améliore l’action qui s’y trouve.</p>`,
  };
}

// ---------- Le mur des cartes des amis, sur l'Île Sociale (Corentin, 10/12/2026) : à regarder seulement ----------
function cartesAmis(): Presentoir {
  return {
    titre: 'Cartes de mes amis', ruban: true, classeur: true, sansSolde: true, voirEnGrand: true,
    vide: 'Quand un ami rend sa carte Personnage collectionnable, elle apparaît ici, toujours à jour.',
    articles: CARTES_AMIS.map((c) => {
      const def = trouverLutteur(c.id), niv = niveauCarte(def, c.grade);
      return { id: c.id, nom: c.pseudo, prix: 0, libre: true, pris: true, etiquette: 'Carte de ton ami', sous: `${NOM_RARETE[niv]} · se met à jour à chacun de ses progrès`,
        mini: `<span class="vignette">${vignette(def, niv)}</span>`, visuel: miniCarteLutteur(def, '', '', niv), acheter: (): Achat => 'C’est la carte de ton ami : tu peux la regarder.' };
    }),
    pastilles: pastille('Amis', String(CARTES_AMIS.length)),
    aide: '<h3>Le mur des amis</h3><p class="note">Les cartes Personnage de tes amis, quand ils les rendent collectionnables. Elles se mettent à jour toutes seules. Touche une carte pour la voir en grand.</p>',
  };
}

// ---------- Le choix d'un lutteur pour le club (une place libre, ou à la place d'un autre) ----------
let pourClub: string | null = null; // le lutteur qu'on remplace ; null : une place libre
/** À appeler avant d'ouvrir le présentoir « club-choix » : le lutteur à remplacer, ou null pour une place libre. */
export const preparerChoixClub = (remplacer: string | null) => { pourClub = remplacer; };
function clubChoix(): Presentoir {
  const c = S.collection, sortant = pourClub && c.club.includes(pourClub) ? pourClub : null;
  const libres = cartes().filter((l) => possede(c, l.id) && !c.club.includes(l.id))
    .sort((a, b) => (puissanceDe(b, niveauDe(b.id)) ?? 0) - (puissanceDe(a, niveauDe(a.id)) ?? 0));
  return {
    titre: sortant ? `Remplacer ${trouverLutteur(sortant).nom}` : 'Recruter', retour: 'club', ruban: true, sansSolde: true,
    vide: 'Tous tes lutteurs sont déjà dans ton club. Ouvre des boosters pour en avoir d’autres.',
    articles: libres.map((l) => ({
      id: l.id, nom: l.nom, sous: `${l.origine} · ${NOM_RARETE[niveauDe(l.id)]}`, prix: 0, libre: true, etiquette: sortant ? 'Le mettre à sa place' : 'Recruter', mini: miniDe(l),
      visuel: miniCarteLutteur(l, '', '', niveauDe(l.id)),
      acheter: () => {
        // Remplacer : la place est libérée, puis prise ; si le recrutement est refusé, l'ancien lutteur la reprend.
        if (sortant) libererPlace(c, sortant);
        const erreur = recruter(c, l.id);
        if (erreur) { if (sortant) recruter(c, sortant); return erreur; }
        sauver(c); histoire({ type: 'recrutement' });
        return { suite: 'club' };
      },
    })),
    pastilles: pastille('Le club', 'une place par lutteur'),
    aide: '<h3>Recruter</h3><p class="note">Glisse, ou touche une petite carte du ruban, pour voir tes lutteurs un par un. Un lutteur recruté reste utilisable partout : c’est seulement sa place dans le club.</p>',
  };
}

// ---------- Un palier du Pass en grand (QCM du 10/12 : le chemin, et le palier touché comme un présentoir) ----------
// Ses deux récompenses côte à côte, « Récupérer » (les deux à la fois quand elles sont prêtes), le ruban des paliers.
// La récompense s'ouvre comme un sachet (les cartes sont déjà dans la collection, comme avant), puis on revient ici.
function passPalier(): Presentoir {
  const c = S.collection, jour = jourDe(), atteint = palierDe(passDuMois(c, jour).points);
  const ETAT = { prise: 'Prise ✓', prete: 'À récupérer', fermee: 'Pass à débloquer', attente: 'Palier pas atteint', vide: '' };
  const paliers = Array.from({ length: R.pass.paliers }, (_, i) => i + 1);
  return {
    titre: R.pass.nom, retour: 'pass', ruban: true, sansSolde: true, aide: '<h3>Un palier</h3><p class="note">À gauche, la récompense gratuite ; à droite, celle du pass. « Récupérer » prend celles qui sont prêtes. Glisse, ou touche un numéro du ruban, pour passer d’un palier à l’autre.</p>',
    pastilles: pastille('Ton palier', String(atteint)),
    articles: paliers.map((n) => {
      const lots = (['gratuit', 'premium'] as const).map((rangee) => {
        const r = rangee === 'gratuit' ? recompenseGratuite(n) : recompensePremium(n), e = etatRecompense(n, rangee);
        return `<span class="pa-grand-lot pa-${rangee} pa-${e}"><small>${rangee === 'gratuit' ? 'Gratuit' : 'Pass'}</small>${r ? `${visuelPass(r, 'pa-grand-img')}<b>${texteRecompensePass(r)}</b>` : '<b>—</b>'}<em>${ETAT[e]}</em></span>`;
      }).join('');
      const pretes = (['gratuit', 'premium'] as const).filter((x) => etatRecompense(n, x) === 'prete');
      const toutPris = (['gratuit', 'premium'] as const).every((x) => ['prise', 'vide'].includes(etatRecompense(n, x)));
      return {
        id: String(n), nom: `Palier ${n}`, prix: 0, libre: true, pris: !pretes.length,
        sous: n > atteint ? `encore ${n - atteint} palier${n - atteint > 1 ? 's' : ''}` : toutPris ? 'tout est pris' : etatRecompense(n, 'premium') === 'fermee' ? 'la récompense du pass attend le pass' : 'atteint',
        etiquette: pretes.length ? 'Récupérer' : toutPris ? 'Déjà pris' : n > atteint ? 'Pas encore atteint' : 'Pass à débloquer',
        mini: `<span class="pa-mini${n <= atteint ? ' pa-atteint' : ''}">${n}</span>`,
        visuel: `<span class="pa-grand"><span class="pa-grand-n">${n}</span><span class="pa-grand-lots">${lots}</span></span>`,
        acheter: (): Achat => {
          const boosters: Booster[] = [];
          for (const rangee of pretes) {
            const r = reclamer(c, rangee, n, jour, Math.random);
            if (typeof r === 'string') return r;
            boosters.push(...r.boosters);
          }
          return { titre: `${R.pass.nom} : palier ${n}`, echange: true, boosters };
        },
      };
    }),
  };
}

// ---------- La Forge (Corentin, 10/12/2026) : la fusion des cartes sur le monde ----------
// Une carte au centre, ce qu'il lui faut pour monter (doubles et pièces), son bouton. Les cartes prêtes sont en tête.
// « Tout fusionner » : seulement les montées de rareté que les pièces peuvent payer (comme sur l'ancienne page).
// Une étoile (carte Champion du Monde) se pose en deux temps : on choisit l'action, puis on confirme.
const cartesFusion = (): DefLutteur[] => [...new Map([...cartes(), ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_BEACH, ...CARTES_NY].map((l) => [l.id, l])).values()].filter((l) => nbExemplaires(S.collection, l.id) > 0); // New York : 17/12/2026
const doublesPrets = (id: string) => { const f = prochaineFusion(S.collection, id); return !!f && f.doublesDispo >= f.doublesNecessaires; };
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const recu = (titre: string, ids: string[], nouvelles: string[] = []): Achat => ({ titre, echange: true, boosters: [{ type: 'recompense', cartes: ids, nouvelles }] });
let etoilePour: string | null = null; // la carte dont on choisit l'action à étoiler
function aideFusion(): string {
  const E = R.fusion.exemplairesParNiveau, P = R.fusion.prixPieces;
  return `<h3>La fusion</h3><p class="note">Chaque fusion fait monter la carte d’une rareté, jusqu’à Champion du Monde. Il faut des doubles et des pièces :</p>
    <p class="note">Rare : ${E.commune} cartes, ${P.rare} pièces. Épique : ${E.rare} cartes, ${P.epique} pièces. Légendaire : ${E.epique} cartes, ${P.legendaire} pièces. Champion du Monde : ${E.legendaire} cartes, ${P.champion} pièces.</p>
    <p class="note">Une carte Champion du Monde gagne ensuite des étoiles : ${R.fusion.doublesParEtoile} doubles et ${P.etoile} pièces pour baisser de 1 le coût d’une action (3 étoiles au plus par action).</p>`;
}
function fusion(): Presentoir {
  const c = S.collection, nb = (l: DefLutteur) => nbExemplaires(c, l.id);
  const miens = cartesFusion().sort((a, b) => Number(fusionPrete(c, b.id)) - Number(fusionPrete(c, a.id)) || Number(doublesPrets(b.id)) - Number(doublesPrets(a.id)) || nb(b) - nb(a));
  // Filtres (signalement de Mathis, 10/12/2026) : rareté actuelle, série, nom ; les mêmes que sur l'ancienne page Fusion.
  const F = FILTRES_FUSION, niv_ = (l: DefLutteur) => niveauDe(l.id), serie_ = (l: DefLutteur) => serieDe(l.id);
  const raretes = raretesPresentes(miens, niv_), series = seriesPresentes(miens, serie_);
  corrigerFiltres(F, raretes, series);
  const vues = filtrerFusion(miens, F, niv_, serie_), filtre = filtreActif(F);
  // « Tout fusionner » : seulement les cartes gardées par les filtres (choix de Corentin, 17/12/2026).
  const pretesGrade = (liste: DefLutteur[]) => liste.filter((l) => prochaineFusion(c, l.id)?.type === 'grade' && doublesPrets(l.id));
  let reste = c.dollars;
  const lot = pretesGrade(vues).filter((l) => { const p = prixFusion(prochaineFusion(c, l.id)); if (p > reste) return false; reste -= p; return true; });
  const prixLot = c.dollars - reste;
  const articles: ArticlePresentoir[] = vues.map((l) => {
    const f = prochaineFusion(c, l.id), niv = niveauDe(l.id), assez = doublesPrets(l.id);
    const but = !f ? '' : f.type === 'grade' ? `Vers ${NOM_RARETE[f.niveau]}` : `Étoile (★${nbEtoiles(c, l.id)})`;
    return {
      id: l.id, nom: l.nom, prix: prixFusion(f), pris: !assez, mini: miniDe(l), visuel: miniCarteLutteur(l, '', '', niv),
      libre: f?.type === 'etoile', // une étoile : on choisit d'abord l'action (une étape, pas encore un achat)
      sous: f ? `${but} · ${Math.min(f.doublesDispo, f.doublesNecessaires)}/${pluriel(f.doublesNecessaires, 'double')}` : `${NOM_RARETE[niv]} · au maximum`,
      etiquette: !f ? 'Au maximum' : !assez ? `Encore ${pluriel(f.doublesNecessaires - f.doublesDispo, 'double')}` : `${f.type === 'etoile' ? 'Étoile' : 'Fusionner'} · ${prixFusion(f)} ${piece()}`,
      acheter: () => {
        if (f?.type === 'etoile') { etoilePour = l.id; return { suite: 'fusion-etoile' }; }
        const erreur = fusionner(c, l.id);
        if (erreur) return erreur;
        sauver(c); quete({ type: 'fusion', etoile: false }); histoire({ type: 'fusion', id: l.id });
        return recu(`${l.nom} : ${NOM_RARETE[niveauDe(l.id)]} !`, [l.id]);
      },
    };
  });
  if (lot.length > 1) articles.unshift({
    id: '@tout', nom: 'Tout fusionner', sous: `${pluriel(lot.length, 'carte')} prêtes à monter d’une rareté${filtre ? ' · seulement les cartes de tes filtres' : ''}`, prix: prixLot,
    mini: `<span class="mp-tout-mini">×${lot.length}</span>`,
    visuel: `<span class="mp-pile">${lot.slice(0, 3).map((l) => miniCarteLutteur(l, '', '', niveauDe(l.id))).join('')}</span>`,
    acheter: () => ({
      bouton: 'Tout fusionner', confirmer: `Fusionner ${pluriel(lot.length, 'carte')} pour ${prixLot} pièces ?${filtre ? ' Seulement les cartes de tes filtres.' : ''} Les étoiles se choisissent une par une.`,
      oui: () => {
        const faites: string[] = [];
        for (let tour = 0; tour < 10; tour++) {
          const prets = pretesGrade(vues); // les cartes filtrées à l'ouverture : une carte qui change de rareté en route continue de monter
          if (!prets.length) break;
          for (const l of prets) { if (fusionner(c, l.id)) continue; faites.push(l.id); quete({ type: 'fusion', etoile: false }); histoire({ type: 'fusion', id: l.id }); }
        }
        if (!faites.length) return 'Aucune fusion possible pour l’instant.';
        sauver(c);
        return recu(`${pluriel(faites.length, 'fusion')} !`, [...new Set(faites)]);
      },
    }),
  });
  return {
    titre: 'Fusion', ruban: true, articles, aide: aideFusion() + '<p class="note">Les filtres (rareté, série, nom) gardent seulement certaines cartes ; « Tout fusionner » ne fusionne alors que celles-là.</p>',
    filtres: miens.length > 1 ? [
      ...(raretes.length > 1 ? [{ groupe: 'rarete', nom: 'Rareté', choix: [{ val: 'toutes', nom: 'Toutes', on: F.rarete === 'toutes' }, ...raretes.map((n) => ({ val: n, nom: n === 'champion' ? 'Champion' : NOM_RARETE[n], on: F.rarete === n }))] }] : []),
      ...(series.length > 1 ? [{ groupe: 'serie', nom: 'Série', choix: [{ val: 'toutes', nom: 'Toutes', on: F.serie === 'toutes' }, ...series.map((x) => ({ val: x, nom: NOM_SERIE_FILTRE[x] ?? x, on: F.serie === x }))] }] : [])] : [],
    filtrer: (groupe, val) => { if (groupe === 'serie') F.serie = val as IdSerie | 'toutes'; else F.rarete = val as NiveauCarte | 'toutes'; },
    ...(miens.length > 1 ? { recherche: F.recherche, chercher: (texte: string) => { F.recherche = texte; } } : {}),
    videFiltres: miens.length && !vues.length ? 'Aucune carte avec ces filtres. Touche « Toutes » ou efface la recherche.' : undefined,
    vide: 'Tu n’as encore aucune carte. Ouvre des boosters à la Boutique, puis reviens à la Forge.',
    pastilles: pastille('Prêtes', String(vues.filter((l) => fusionPrete(c, l.id)).length)) + pastille(filtre ? 'Affichées' : 'Mes cartes', filtre ? `${vues.length} / ${miens.length}` : String(miens.length)),
  };
}
function fusionEtoile(): Presentoir {
  const c = S.collection, id = etoilePour, f = id ? prochaineFusion(c, id) : null;
  if (!id || !f || f.type !== 'etoile' || f.doublesDispo < f.doublesNecessaires) return fusion();
  const def = defPossede(c, id), et = etoilesDe(c, id), M = R.fusion.etoilesMaxParAction, prix = prixFusion(f);
  return {
    titre: `Étoile : ${def.nom}`, retour: 'fusion', aide: aideFusion(),
    pastilles: pastille('Doubles', `${f.doublesDispo} / ${f.doublesNecessaires}`) + pastille('Étoiles', `★${nbEtoiles(c, id)}`),
    articles: f.actions.map((a: IdAction) => {
      const fam = ACTIONS[a].famille, cout = coutAction(def, a), apres = Math.max(R.fusion.coutMinimum, cout - 1), nom = nomLocal(def.nation, a);
      return {
        id: a, nom, prix, etiquette: `Poser l’étoile · ${prix} ${piece()}`, sous: `Coût ${cout} → ${apres} · ${'★'.repeat(et[a] ?? 0)}${'☆'.repeat(M - (et[a] ?? 0))}`,
        visuel: `<span class="mp-action"><span class="ico f-${fam}">${ICONE[fam]}<img class="mp-action-img img-secours" src="${import.meta.env?.BASE_URL ?? './'}ui/icones/action-${a}.webp" alt=""></span><b>${cout} → ${apres}</b></span>`,
        acheter: () => ({
          bouton: 'Poser l’étoile', confirmer: `Une étoile sur ${nom} : son coût passe de ${cout} à ${apres}. ${f.doublesNecessaires} doubles et ${prix} pièces.`,
          oui: () => {
            const erreur = fusionner(c, id, a);
            if (erreur) return erreur;
            sauver(c); quete({ type: 'fusion', etoile: true }); histoire({ type: 'fusion', id });
            return recu(`Étoile sur ${nom} !`, [id]);
          },
        }),
      };
    }),
  };
}

// Fragments de légende : un double d'une nation devient 1 fragment de sa légendaire ; assez de fragments la débloquent.
function fragments(): Presentoir {
  const c = S.collection, N = R.collection.fragmentsPourLegendaire;
  const articles: ArticlePresentoir[] = NATIONS.flatMap((n) => {
    const leg = legendaireDe(n.id);
    if (!leg) return [];
    const frag = c.fragments[n.id] ?? 0;
    // Le double proposé : celui de la nation qu'on a en plus grand nombre (jamais le dernier exemplaire).
    const double = LUTTEURS.filter((l) => l.nation === n.id && nbExemplaires(c, l.id) >= 2).sort((a, b) => nbExemplaires(c, b.id) - nbExemplaires(c, a.id))[0];
    if (!frag && !double) return [];
    const pret = frag >= N;
    return [{
      id: n.id, nom: `${n.nom} · ${leg.nom}`, prix: 0, libre: true, pris: !pret && !double,
      sous: `${Math.min(frag, N)}/${N} fragments${possede(c, leg.id) ? ' · déjà dans ta collection' : ''}`,
      etiquette: pret ? 'Débloquer la légende' : double ? `+1 fragment (un double de ${double.nom.split(' ')[0]})` : 'Pas de double',
      mini: `<span class="vignette">${vignette(leg, 'legendaire')}</span>`, visuel: miniCarteLutteur(leg, '', '', 'legendaire'),
      acheter: (): Achat => {
        if (pret) {
          const nouvelle = !possede(c, leg.id), erreur = debloquerLegendaire(c, n.id);
          if (erreur) return erreur;
          sauver(c); quete({ type: 'fragments' });
          return recu('Légende !', [leg.id], nouvelle ? [leg.id] : []);
        }
        const erreur = enFragment(c, double.id);
        if (erreur) return erreur;
        sauver(c); histoire({ type: 'fragment' });
        const n2 = c.fragments[n.id] ?? 0;
        return { titre: 'Double transformé', echange: true, boosters: [{ type: 'recompense', cartes: [], nouvelles: [], objets: [{ icone: 'fragment', titre: 'Fragment de légende', texte: `${Math.min(n2, N)}/${N} pour ${leg.nom}` }] }] };
      },
    }];
  });
  return {
    titre: 'Fragments de légende', articles, sansSolde: true, ruban: articles.length > 4,
    vide: 'Il te faut des doubles pour gagner des fragments de légende.',
    pastilles: pastille('Pour une légende', `${N} fragments`),
    aide: `<h3>Fragments de légende</h3><p class="note">Transforme un double d’une nation en 1 fragment de sa carte Légendaire. ${N} fragments la débloquent. Ton dernier exemplaire d’une carte n’est jamais transformé.</p>`,
  };
}

/** Tous les présentoirs, par leur nom (celui du choix `{ action: 'presentoir', arg }` dans les lieux). Celui du Marché
 * de Noël attend une lecture en ligne. */
// Le stand de véhicules (Corentin, 14/12/2026 ; règles : src/moteur/vehicules.ts) : seulement les véhicules débloqués par
// les quêtes ; 500 pièces pour l'utiliser sur toutes les cartes (gratuit dans sa destination).
function standVehicules(): Presentoir {
  const M = R.monde.vehicules.mots, c = S.collection;
  const debloques = ['trottinette', ...(aLeQuad(c.traces) ? ['quad'] : [])].filter((v) => v !== 'trottinette' || lieuPermis('newyork'));
  // Aperçu d'essai : tous les véhicules, déjà achetés (Corentin, 15/12/2026).
  const g = versionApercu ? garageEssai(c.equipements?.vehicule ?? null) : garageDe(c.equipements, debloques);
  const IMG = import.meta.env?.BASE_URL ?? './';
  return {
    titre: M.titre,
    vide: M.vide,
    articles: offreStand(g).map((o) => ({
      id: o.id, nom: o.nom, sous: `${o.phrase} ${M.gratuit}`, prix: o.prix, pris: o.achete, etiquette: o.achete ? M.achete : undefined,
      visuel: `<img class="mp-vehicule" src="${IMG}${o.image}" alt="" onerror="this.style.visibility='hidden'">`,
      acheter: (): Achat => {
        const r = acheterVehicule(garageDe(S.collection.equipements, debloques), o.id, S.collection.dollars);
        if (!r.ok) return r.raison === 'pieces' ? M.pieces.replace('{manque}', String(r.manque)) : r.raison === 'deja' ? M.deja : M.bloque;
        return { confirmer: M.confirmer.replace('{nom}', o.nom).replace('{prix}', String(o.prix)), bouton: M.oui, oui: () => {
          const r2 = acheterVehicule(garageDe(S.collection.equipements, debloques), o.id, S.collection.dollars);
          if (!r2.ok) return r2.raison === 'pieces' ? M.pieces.replace('{manque}', String(r2.manque)) : M.deja;
          S.collection.dollars = r2.pieces;
          S.collection.equipements = { ...(S.collection.equipements ?? equipementsVides()), partout: r2.partout, vehicule: o.id };
          sauver(S.collection);
          apresAchatVehicule?.();
          return M.merci.replace('{nom}', o.nom);
        } };
      },
    })),
    pastilles: pastille('Prix', `${R.monde.vehicules.prix}`) + pastille('Où', 'toutes les cartes'),
    aide: `<h3>${M.titre}</h3><p class="note">Chaque destination a son véhicule, gagné par une quête : il y roule gratuitement. Acheté ici (${R.monde.vehicules.prix} pièces), il roule sur toutes les cartes, dehors (jamais dans une salle ni sur un pont).</p><p class="note">Plusieurs véhicules ? Reste appuyé sur le bouton du véhicule pour en changer.</p>`,
  };
}
/** Le monde se met à jour après un achat au stand (le bouton Véhicule, la scène). */
let apresAchatVehicule: (() => void) | null = null;
export const surAchatVehicule = (f: () => void): void => { apresAchatVehicule = f; };

export const PRESENTOIRS: Record<string, () => Presentoir | Promise<Presentoir>> = {
  boosters, buffs, champions, 'offre-jour': offreJour, objets, pieces, mercato, 'mercato-choix': mercatoChoix, 'equipe-choix': equipeChoix, collection, fusion, 'fusion-etoile': fusionEtoile, fragments, 'club-choix': clubChoix, 'pass-palier': passPalier, ratelier, 'ratelier-carte': ratelierCarte, 'ratelier-case': ratelierCase, 'cartes-amis': cartesAmis, 'coffre-fort': coffreFort,
  'stand-nemea': standNemea, vehicules: standVehicules, 'stand-nemea-edition': editionNemea, 'stand-yalouz': standYalouz, 'stand-noel': marcheNoel,
};

// Le logo peint d'une action (public/ui/icones/action-<id>.webp) recouvre le pictogramme de sa famille ; s'il manque, il
// s'efface et le pictogramme reste.
if (typeof document !== 'undefined') document.addEventListener('error', (e) => { const t = e.target; if (t instanceof HTMLImageElement && t.classList.contains('img-secours')) t.remove(); }, true);
