// Les présentoirs du monde ouvert (étape C de la refonte, Corentin 10/12/2026) : ce que montre chaque section quand
// elle s'affiche sur le monde (un élément en grand au centre, on glisse pour passer au suivant). Ici : le contenu de
// chaque présentoir (ses articles, leurs prix, ce que fait l'achat). L'affichage est dans monde.ts
// (fenetrePresentoir), les règles du glissement dans src/moteur/presentoir.ts. Chaque rayon garde son fonctionnement.
import { REGLES, trouverLutteur } from '../../moteur';
import { acheterBooster, acheterChampion, chancesRarete, joindreObjets, nbExemplaires, objetBuff, ouvrirBooster, pourcentChance, prochaineFusion, type Booster } from '../collection';
import { acheterBuff, nbBuffs } from '../buffs';
import { acheterCarteDuJour, acheterOffre, carteDuJourPrise, cartesDuJour, championsDuJour, jourDe, offreDuJour, offrePrise } from '../club';
import { S } from './commun';
import { niveauDe } from './accueil';
import { miniCarteLutteur, notesChances } from './club';
import { visuelPaquet } from './fin';
import { icone } from './icones';

/** Ce que donne un achat : un refus (une phrase), ou ce qui s'ouvre comme une récompense. */
export type Achat = string | { titre: string; boosters: Booster[] };
/** Un article : `etiquette` remplace le prix sur le bouton (prix barré, « Achetée »…) ; `pris` : déjà acheté aujourd'hui. */
export interface ArticlePresentoir { id: string; nom: string; sous: string; visuel: string; prix: number; etiquette?: string; pris?: boolean; acheter: () => Achat }
export interface Presentoir { titre: string; articles: ArticlePresentoir[]; pastilles: string; aide: string }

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

/** Tous les présentoirs, par leur nom (celui du choix `{ action: 'presentoir', arg }` dans les lieux). */
export const PRESENTOIRS: Record<string, () => Presentoir> = { boosters, buffs, champions, 'offre-jour': offreJour };
