// Répliques des annonces d'événement (Noël, 02/12/2026), sans affichage : Darius présente l'événement en
// cours, avec ce qui est vrai ce jour-là (quête de la semaine, boutique ouverte ou non). Vérifiées par
// tests/dialogues-a-jour.test.ts (chaque quête de l'événement doit y être présentée).

import { CARTES_BEACH, CARTES_MARQUES, CHAMPIONNAT, EVENEMENT_BEACH, ENTRAINEMENT_POLE, EVENEMENT_NEMEA, EVENEMENT_NOEL, GROUPES_NOEL, STAGE_POLE } from '../moteur';
import type { Humeur, Personnage } from './dialogues';
import { queteNoelDu, texteRecompenseNoel } from './noel';
import { entrainementDuJour, stageDeLaSemaine, texteQuetePole, texteRecompensePole } from './entrainement-pole';

export interface Ligne { qui: Personnage; humeur: Humeur; texte: string }

// Les nouveaux arrivants de la semaine (GROUPES_NOEL) : ceux de cette semaine, et le prochain lundi.
const dateFr = (j: string) => new Date(`${j}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
export function arrivants(jour: string): string {
  const arrive = [...GROUPES_NOEL].reverse().find((g) => jour >= g.devoile);
  const prochain = GROUPES_NOEL.find((g) => jour < g.devoile);
  const debut = arrive ? `Nouveaux venus en Légendaires : ${arrive.court}.` : 'Chaque semaine, de nouveaux lutteurs arrivent en Légendaires.';
  const suite = prochain ? ` Suivants le ${dateFr(prochain.devoile)}.` : '';
  return `${debut}${suite} Fais-les évoluer en Champions du Monde !`;
}

// Les répliques, avec ce qui est vrai aujourd'hui (quête de la semaine, boutique ouverte ou non).
export function repliquesNoel(jour: string, boutique: boolean): Ligne[] {
  const q = queteNoelDu(jour);
  const fin = new Date(`${EVENEMENT_NOEL.fin}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const l: Ligne[] = [
    { qui: 'darius', humeur: 'content', texte: `Coach ! L'arène s'est habillée pour Noël. Jusqu'au ${fin}, il y a de quoi gagner : écoute bien.` },
    { qui: 'darius', humeur: 'malin', texte: 'Nouveau : la série Noël, dans un nouvel onglet de ta Collection. Les créateurs du jeu y sont déjà, en Champions du Monde.' },
    { qui: 'darius', humeur: 'content', texte: arrivants(jour) },
    { qui: 'darius', humeur: 'malin', texte: 'Ouvre l\'œil : jusqu\'au 31 décembre, une carte Noël peut se cacher dans tes boosters, même un simple booster classique.' },
    { qui: 'darius', humeur: 'content', texte: 'Et toute l\'année, la collection classique : 17 cartes des mêmes créateurs dans l\'arène WBC, toutes en Épique. Une chance sur quatre dans un booster classique, une sur deux dans un rare, trois sur quatre dans un épique (onglet « Classique »).' },
    { qui: 'darius', humeur: 'malin', texte: 'Le Tournoi de Noël : inscris ta carte Personnage (Combat › Tournoi de Noël). En attendant le tableau, entraîne-toi sur un tournoi de 8 cartes, sans récompense, et ajoute les autres inscrits en ami.' },
    { qui: 'darius', humeur: 'content', texte: 'Ta photo est devenue une illustration ? Rends ta carte collectionnable (bloc « Ma photo ») : tes amis la verront dans l\'onglet « Personnage » de leur Collection, toujours à jour.' },
    { qui: 'darius', humeur: 'content', texte: 'Et le style Noël : de la neige qui tombe et le badge du père Noël, à poser sur la carte de ton choix. Elle le garde pour toujours.' },
    { qui: 'cocoach', humeur: 'arrogant', texte: 'Ma carte de Noël est la plus belle de la série. Essaie de l\'avoir, pour voir.' },
  ];
  if (q) l.push({ qui: 'darius', humeur: 'malin', texte: `Chaque semaine, une quête de Noël. Cette semaine : « ${q.titre} ». À la clé : ${texteRecompenseNoel(q.recompense)}.` });
  // Depuis 0.95 : le Marché de Noël (onglet Boutique), en jetons ❄ (rapport de nuit du 06/12/2026).
  if (boutique) l.push({ qui: 'darius', humeur: 'content', texte: 'Le Marché de Noël est ouvert (Boutique) : styles, cartes, boosters et objets de Noël contre tes jetons ❄.' });
  l.push({ qui: 'darius', humeur: 'content', texte: 'Et le 24 décembre, un booster de Noël t\'attend en cadeau. Allez, au travail !' });
  l.push({ qui: 'cocoach', humeur: 'content', texte: 'Joyeux Noël, Coach. On se retrouve sur le tapis : je ne te ferai pas de cadeau !' });
  return l;
}


// Événement Nemea (05/12/2026) : Darius présente la collection Marques & Sponsors et ses quêtes, Cocoach le taquine ;
// depuis le 06/12/2026, Marwan et Johnny, fondateurs de Nemea, présentent eux-mêmes leur carte.
// Chaque quête de l'événement y est citée (tests/dialogues-a-jour.test.ts et tests/marques.test.ts).
export function repliquesNemea(): Ligne[] {
  const fin = new Date(`${EVENEMENT_NEMEA.fin}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');
  const titres = (carte: string) => EVENEMENT_NEMEA.quetes.filter((q) => q.carte === carte).map((q) => `« ${q.titre} »`).join(', ');
  const [darius, cocoach, marwan, johnny] = CARTES_MARQUES;
  return [
    { qui: 'darius', humeur: 'content', texte: `Coach ! Nouvelle collection dans ta Collection : Marques & Sponsors. Premier partenaire : Nemea, jusqu'au ${fin}.` },
    { qui: 'darius', humeur: 'malin', texte: `Ma carte, « ${darius.nom} », se gagne avec 5 quêtes : ${titres(darius.id)}.` },
    { qui: 'cocoach', humeur: 'arrogant', texte: `Et la mienne, « ${cocoach.nom} » : ${titres(cocoach.id)}. Je vends plus de chaussures que lui, évidemment.` },
    { qui: 'marwan', humeur: 'content', texte: `Salut Coach, moi c'est Marwan, fondateur de Nemea ! Ma carte « ${marwan.nom} », badge « Fondateur Nemea » : ${titres(marwan.id)}.` },
    { qui: 'johnny', humeur: 'malin', texte: `Et moi Johnny, l'autre fondateur. Ma carte « ${johnny.nom} » : ${titres(johnny.id)}.` },
    { qui: 'cocoach', humeur: 'mefiant', texte: 'Bon… eux, je ne les taquine pas.' },
    { qui: 'johnny', humeur: 'encourageant', texte: 'Chaque quête réussie donne un exemplaire de la carte et un objet Nemea. Avec les 5, fusionne-la jusqu\'en Champion du Monde. Les cartes gagnées restent à toi après l\'événement.' },
  ];
}

// Événement Beach Wrestling Summer (Corentin, 07/12/2026) : Darius présente la série, ses chances dans les boosters, les
// boosters Beach de la Boutique et chaque quête (par jour d'ouverture) ; Cocoach le taquine. Pas de date de fin fixe.
// Chaque quête de l'événement y est citée (tests/dialogues-a-jour.test.ts).
export function repliquesBeach(): Ligne[] {
  const E = EVENEMENT_BEACH;
  const date = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');
  const pc = (x: number) => `${Math.round(x * 100)} %`;
  const D = E.dansBoosters.chances;
  const personnes = new Set(CARTES_BEACH.map((l) => l.id.replace(/-[a-z]+$/, ''))).size;
  const jours = [...new Set(E.quetes.map((q) => q.des))];
  const derniere = E.quetes[E.quetes.length - 1];
  return [
    { qui: 'darius', humeur: 'content', texte: `Coach ! Le soleil arrive sur le tapis : Beach Wrestling Summer, dès le ${date(E.debut)}. ${CARTES_BEACH.length} cartes : ${personnes} coachs, en 5 raretés.` },
    { qui: 'darius', humeur: 'malin', texte: `Une carte Beach peut tomber dans tes boosters : classique ${pc(D.classique)}, rare ${pc(D.rare)}, épique ${pc(D.epique)}. Et 3 boosters Beach t'attendent à la Boutique.` },
    { qui: 'cocoach', humeur: 'arrogant', texte: 'Moi, en short de plage ? Ma carte Champion du Monde va faire fondre le sable.' },
    ...jours.map((j, i): Ligne => ({ qui: i % 2 ? 'cocoach' : 'darius', humeur: i % 2 ? 'mefiant' : 'encourageant',
      texte: `${i ? `Dès le ${date(j)}` : 'Les premières quêtes'} : ${E.quetes.filter((q) => q.des === j).map((q) => `« ${q.titre} »`).join(', ')}.` })),
    { qui: 'darius', humeur: 'content', texte: `Chaque quête donne une carte Beach, et « ${derniere.titre} » un Champion du Monde. Chaque carte garde sa rareté ; les cartes gagnées restent à toi.` },
  ];
}

// D1 par équipe (04/12/2026, demande de Corentin) : Darius annonce l'ouverture des inscriptions, une fois par
// championnat, aux joueurs pas encore inscrits. Chiffres : CHAMPIONNAT (config).
// placesAOuvrir : places de Mon équipe encore fermées (il en faut 5 pour s'inscrire ; rapport de nuit, P5).
export function repliquesD1(titre: string, finInscriptions: string, placesAOuvrir = 0): Ligne[] {
  const C = CHAMPIONNAT;
  const fin = new Date(finInscriptions).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return [
    { qui: 'darius', humeur: 'content', texte: `Coach, grande nouvelle : les inscriptions de la ${C.nom} sont ouvertes ! « ${titre} », un championnat entre joueurs.` },
    { qui: 'darius', humeur: 'malin', texte: `Inscris Mon équipe (5 lutteurs et ton coach) avant le ${fin}, dans Tournois. Inscription : ${C.inscription} pièces.` },
    ...(placesAOuvrir > 0 ? [{ qui: 'darius' as const, humeur: 'neutre' as const, texte: `Il te manque encore ${placesAOuvrir} place${placesAOuvrir > 1 ? 's' : ''} dans Mon équipe : le mode histoire les ouvre (quêtes « Premier tournoi » et « Conquête »).` }] : []),
    { qui: 'darius', humeur: 'neutre', texte: `Puis un tour tous les ${C.tourJours} jours : tes 5 duels contre l'équipe d'un autre joueur, jouée par l'ordinateur. Le plus de duels gagnés gagne le match.` },
    { qui: 'darius', humeur: 'mefiant', texte: `Attention : un lutteur qui perd souvent peut se blesser. Tu as ${C.changements} changements pour tout le championnat.` },
    { qui: 'darius', humeur: 'content', texte: `Chaque match gagné : ${C.match.medailles} médailles et ${C.match.pieces} pièces. Le champion repart avec ${texteRecompensePole(C.places[1])}.` },
    { qui: 'cocoach', humeur: 'arrogant', texte: 'Une D1 ? Monte ton équipe, Coach. Je veux voir ce qu\'elle vaut.' },
  ];
}

// Entraînement du jour et Stage de la semaine du pôle (04/12/2026) : Darius les présente une fois aux membres
// d'un pôle, avec les quêtes du jour. Chiffres : ENTRAINEMENT_POLE et STAGE_POLE (config).
export function repliquesPole(ms: number): Ligne[] {
  const jour = entrainementDuJour(ms);
  const stage = stageDeLaSemaine(ms);
  const r = texteRecompensePole;
  return [
    { qui: 'darius', humeur: 'content', texte: 'Coach, ton pôle s\'entraîne ensemble : chaque jour un Entraînement du jour, chaque semaine un Stage. Tout est dans Mon pôle.' },
    { qui: 'darius', humeur: 'malin', texte: `Aujourd'hui : « ${texteQuetePole(jour)} ». Réussi : ${r(ENTRAINEMENT_POLE.tous)}. Le 1er du pôle gagne ${r(ENTRAINEMENT_POLE.podium[1])}.` },
    { qui: 'darius', humeur: 'neutre', texte: `Cette semaine, ${stage.nom} : « ${texteQuetePole(stage)} ». Réussi : ${r(STAGE_POLE.tous)}. Le 1er : ${r(STAGE_POLE.podium[1])}.` },
    { qui: 'darius', humeur: 'mefiant', texte: `Tu peux dépasser le but, jusqu'à ${ENTRAINEMENT_POLE.plafond} fois, pour grimper au classement. Les récompenses arrivent juste après minuit.` },
    { qui: 'cocoach', humeur: 'malin', texte: 'Un pôle qui s\'entraîne tous les jours… Bon, ça commence à me faire peur.' },
  ];
}
