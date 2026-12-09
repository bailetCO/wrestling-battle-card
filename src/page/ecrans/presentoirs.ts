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
import { NOM_RARETE } from '../carte';
import { JETON } from './marche-noel';
import { iconeObjet } from './objets';
import { S } from './commun';
import { niveauDe } from './accueil';
import { miniCarteLutteur, notesChances } from './club';
import { visuelPaquet } from './fin';
import { icone } from './icones';

/** Ce que donne l'appui sur le bouton d'un article : un refus (une phrase) ; ce qui s'ouvre comme une récompense ;
 * `suite` : un autre présentoir (étape suivante) ; `confirmer` : une question avant de faire (`oui`) ;
 * `dehors` : on quitte le présentoir pour autre chose (le paiement en euros). */
export type Achat = string | { titre: string; boosters: Booster[]; echange?: boolean } | { suite: string } | { confirmer: string; bouton: string; oui: () => Achat } | { dehors: () => void };
/** Un article : `etiquette` remplace le prix sur le bouton (prix barré, « Achetée », « Choisir »…) ; `pris` : bouton
 * fermé (déjà acheté aujourd'hui, en rupture…) ; `libre` : pas de prix en monnaie du jeu (le bouton porte l'étiquette). */
export interface ArticlePresentoir { id: string; nom: string; sous: string; visuel: string; prix: number; etiquette?: string; pris?: boolean; libre?: boolean; acheter: () => Achat }
/** `monnaie` : ce qui paie ici quand ce ne sont pas les pièces (les jetons de Noël). `vide` : rien à montrer, la phrase à dire. */
export interface Presentoir { titre: string; articles: ArticlePresentoir[]; pastilles: string; aide: string; monnaie?: { solde: number; ico: string; nom: string }; vide?: string }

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
    titre: 'Stand Nemea',
    articles: objetsAuStand().map((id) => ({ id, nom: nomObjet(id), sous: sousObjet(id), prix: prixObjetNemea(id)!, visuel: visuelObjet(id),
      acheter: () => objetAchete(acheterObjetStand(S.collection, id, jour), id) })),
    pastilles: pastille('Jusqu’au', dateCourte(EVENEMENT_NEMEA.fin)) + pastille('Objets III', 'quêtes Nemea'),
    aide: `<h3>Stand Nemea</h3><p class="note">Ouvert jusqu'au ${dateCourte(EVENEMENT_NEMEA.fin)}. Bonus de série : ${reglesSerieNemea()}.</p><p class="note">Les objets III se gagnent avec les quêtes Nemea.</p>${AIDE_OBJET}`,
  };
}

// L'édition limitée Nemea, après l'événement : quelques objets par semaine, au prix doublé, certains en rupture.
function editionNemea(): Presentoir {
  const jour = jourDe(), E = EVENEMENT_NEMEA.objets.editionLimitee;
  if (modeNemea(jour) !== 'edition') return { titre: 'Édition limitée', articles: [], pastilles: '', aide: '', vide: 'L’édition limitée Nemea n’est pas ouverte pour l’instant.' };
  return {
    titre: 'Édition limitée',
    articles: afficheNemea(jour).map((o) => {
      const achete = editionNemeaPrise(S.collection, jour, o.id);
      return { id: o.id, nom: nomObjet(o.id), sous: sousObjet(o.id), prix: prixEditionNemea(o.id) ?? 0, visuel: visuelObjet(o.id), pris: !o.enVente || achete,
        etiquette: !o.enVente ? 'En rupture' : achete ? 'Acheté' : undefined,
        acheter: () => objetAchete(acheterEditionNemea(S.collection, o.id, jour, versionApercu), o.id) };
    }),
    pastilles: pastille('Par semaine', `${E.aLaffiche} objets`) + pastille('Prix', 'doublé', 'ch-legendaire') + pastille('Nouveaux objets', 'lundi'),
    aide: `<h3>Édition limitée Nemea</h3><p class="note">Les derniers objets de l'événement, ${E.aLaffiche} par semaine, au prix doublé. Certains sont en rupture selon les jours : repasse demain !</p><p class="note">Un exemplaire de chaque par semaine, nouveaux objets lundi.</p>${AIDE_OBJET}`,
  };
}

// Le stand Yalouz : ses objets I et II en pièces.
function standYalouz(): Presentoir {
  const jour = jourDe();
  return {
    titre: 'Stand Yalouz',
    articles: objetsYalouz().map((id) => ({ id, nom: nomObjet(id), sous: sousObjet(id), prix: prixObjetYalouz(id)!, visuel: visuelObjet(id),
      acheter: () => objetAchete(acheterObjetYalouz(S.collection, id, jour, versionApercu), id) })),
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
    titre: 'Carte reçue', aide: AIDE_MERCATO,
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

/** Tous les présentoirs, par leur nom (celui du choix `{ action: 'presentoir', arg }` dans les lieux). Celui du Marché
 * de Noël attend une lecture en ligne. */
export const PRESENTOIRS: Record<string, () => Presentoir | Promise<Presentoir>> = {
  boosters, buffs, champions, 'offre-jour': offreJour, objets, pieces, mercato, 'mercato-choix': mercatoChoix,
  'stand-nemea': standNemea, 'stand-nemea-edition': editionNemea, 'stand-yalouz': standYalouz, 'stand-noel': marcheNoel,
};
