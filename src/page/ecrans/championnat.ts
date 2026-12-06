// Écran du championnat entre joueurs (étape 4, 04/12/2026) : inscription de Mon équipe (5 lutteurs + coach),
// match du tour (mes 5 duels contre l'équipe adverse jouée par l'ordinateur), blessures, changements, résultats
// de chaque tour, classement final et récompense. Aussi : l'outil de l'administrateur (tableau de bord).
// Règles : src/page/championnat.ts ; serveur : functions/src/championnat.ts.

import { etatTournoi, type EtatBanniere } from '../ordre-bannieres';
import { CHAMPIONNAT, REGLES, trouverLutteur, type DefLutteur } from '../../moteur';
import { Partie } from '../partie';
import { sauver, possede } from '../collection';
import { maintenant } from '../heure';
import { sessionActuelle } from '../firebase';
import { poserFond } from '../fonds';
import { sonFin } from '../son';
import { enregistrerFiche, ID_ADVERSE } from '../personnage';
import { equipeActive, placesEquipe, suivreChangementChampionnat } from '../mon-equipe';
import { brancherOngletsEquipes, ongletsEquipes } from './mon-equipe';
import { decompte } from '../tournoi-noel';
import {
  NIVEAUX_ORDI, defsEquipe, formatDe, graineDuel, nomTour, recompensePlace, texteRecompense, type EquipeInscrite, type Rapport,
} from '../championnat';
import {
  ajouterOrdiChamp, arreterChamp, carteInscrite, retirerOrdiChamp, changerChamp, championnatLu, crediterMatchsGagnes, creerChamp, dejaLuChamp, duelsJoues,
  equipeAEngager, erreurChamp, inscrireChamp, inscritsChamp, lireChampionnat, moiChamp, noterDuel, noterDuelEnCours, phaseChamp,
  recupererChamp,
} from '../championnat-en-ligne';
import { S, app, echap, enTete, portrait, vignette } from './commun';
import { demarrer, fermerFenetre, htmlTourAncien, ouvrirFenetre } from './combat';
import { cartes } from './collection';
import { miniCarteLutteur } from './club';
import { niveauDe } from './accueil';
import { heureFranceVersIso } from './tournoi-noel';
import { verifierPortefeuille } from './portefeuille';
import { icone } from './icones';
import { actionChamp, championnatAffiche } from '../championnat-accueil';

const C = CHAMPIONNAT;
const DATE = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const quand = (iso: string) => DATE.format(new Date(iso)).replace(':', ' h ');
const place = (p: number) => (p === 1 ? '1er' : `${p}e`);
const nomCarte = (id: string) => { try { return trouverLutteur(id).nom; } catch { return 'Lutteur'; } };

// Les cartes de l'équipe adverse (la carte Personnage adverse est rendue connue pour son portrait).
function defsAdverses(eq: EquipeInscrite, blesses: number[]): DefLutteur[] | null {
  const p = [...eq.cartes, eq.coach].find((c) => c.id === 'personnage');
  if (p) enregistrerFiche(p.pe, ID_ADVERSE, p.gr);
  return defsEquipe(eq, 'lui', blesses);
}

// ---------- Écran ----------

export function ecranChampionnat(message = '', relire = true) {
  S.partie = null;
  poserFond('tournois');
  const c = championnatLu();
  if (!c) {
    app.innerHTML = `<main class="sous-menu championnat">${enTete(C.nom, '', '#tournois')}<section class="bloc"><p class="note">${dejaLuChamp() ? (erreurChamp() ? echap(erreurChamp()) : 'Aucun championnat en ce moment. Il est annoncé dans le chat par JARVIS.') : 'Chargement du championnat…'}</p></section></main>`;
    void lireChampionnat(true).then((ch) => { if ((ch || championnatLu()) && location.hash === '#championnat') ecranChampionnat('', false); });
    return;
  }
  const moi = moiChamp();
  const p = phaseChamp()!;
  const now = new Date(maintenant());
  // Médailles des matchs gagnés (une seule fois).
  const gagnes = crediterMatchsGagnes(S.collection);
  if (gagnes) {
    sauver(S.collection);
    message += `<p class="ok">🏅 Match gagné : +${gagnes * C.match.medailles} médailles et +${gagnes * C.match.pieces} pièces !</p>`;
  }
  const ordre = c.tirage?.equipes.map((e) => e.uid) ?? [];
  const format = formatDe(ordre.length || c.nbInscrits);
  const regle = `<p class="note">${format === 'toutes' && c.tirage ? 'Toutes les équipes se rencontrent, une rencontre par tour.' : c.tirage ? 'Tableau à double élimination : une équipe est éliminée à sa 2e défaite.' : `Jusqu'à ${C.toutesRencontresJusqua} équipes, tout le monde se rencontre ; au-delà, tableau avec tableau des perdants.`} À chaque tour, tu joues tes 5 duels contre l'équipe adverse (jouée par l'ordinateur) ; la plus grande somme de duels gagnés l'emporte (égalité : tombés, puis points). Match gagné : +${C.match.medailles} médailles et +${C.match.pieces} pièces.</p>`;

  let corps = '';
  if (p.phase === 'avant') {
    corps = `<section class="bloc"><h2>Bientôt</h2><p>Inscriptions à partir du ${quand(c.ouverture)}.</p>${regle}</section>`;
  } else if (p.phase === 'inscriptions') {
    corps = blocInscription(c.finInscriptions, now, !!moi?.inscrit) + `<section class="bloc"><h2>Règlement</h2>${regle}${blocRecompenses()}</section>`;
  } else if (p.phase === 'tour') {
    corps = blocMatch(c.dureeTour) + blocEquipe() + blocResultats();
  } else {
    corps = blocFin() + blocResultats();
  }
  const sous = p.phase === 'inscriptions' ? `Inscriptions · ⏱ ${decompte(c.finInscriptions, now)} · ${c.nbInscrits} équipe${c.nbInscrits > 1 ? 's' : ''}`
    : p.phase === 'tour' ? `${nomTour(ordre, c.tours ?? [], p.tour)} · ⏱ ${decompte(new Date(new Date(c.finInscriptions).getTime() + (p.tour + 1) * c.dureeTour * 60_000).toISOString(), now)}`
    : p.phase === 'fini' ? 'Résultats' : '';
  app.innerHTML = `<main class="sous-menu championnat">${enTete(echap(c.titre), `${C.nom} · ${sous}`, '#tournois')}${message}${corps}</main>`;
  brancher();
  // Relecture à l'ouverture de l'écran (résultats d'un tour, adversaire du nouveau tour).
  if (relire) void lireChampionnat(true).then((ch) => { if (ch && location.hash === '#championnat') ecranChampionnat(message, false); });
}

function blocRecompenses(): string {
  const l = [1, 2, 3, 4].map((n) => `<li><b>${place(n)}</b> ${texteRecompense(recompensePlace(n))}</li>`).join('');
  return `<ul class="champ-recompenses">${l}<li><b>Les autres</b> ${texteRecompense(C.participation)}</li></ul>`
    + `<p class="note">Meilleurs coachs : ${[1, 2, 3].map((n) => `${place(n)} ${texteRecompense(C.coachs[n])}`).join(' ; ')}.</p>`;
}

function blocInscription(fin: string, now: Date, inscrit: boolean): string {
  const eq = equipeAEngager(S.collection);
  const liste = eq ? [...eq.cartes, eq.coach].map((x, i) => `<li>${i === 5 ? '🎽 Coach : ' : ''}${echap(nomCarte(x.id))}</li>`).join('') : '';
  return `<section class="bloc">
    <h2>${inscrit ? 'Ton équipe est inscrite ✓' : `Inscription <small>${C.inscription} pièces</small>`}</h2>
    <p>Fin des inscriptions : ${quand(fin)} (⏱ ${decompte(fin, now)}).</p>
    ${ongletsEquipes('Équipe à inscrire')}
    ${eq ? `<ul class="champ-equipe">${liste}</ul>` : `<p class="alerte-douce">Il faut 5 lutteurs dans Mon équipe (en haut de la Collection) et un coach.</p>`}
    <p class="note">Ton équipe (Mon équipe : 5 lutteurs + le coach, et son bonus d'équipe) sera verrouillée jusqu'à son élimination ; ${C.changements} changements au plus pendant le championnat. Les victoires de ton coach en combat classé en ligne pendant la D1 départagent les égalités et comptent pour le classement des meilleurs coachs (Top 3 récompensé).</p>
    ${eq ? `<button class="principal" data-ch-inscrire>${inscrit ? 'Mettre à jour mon équipe' : `S'inscrire (${C.inscription} pièces)`}</button>` : '<a class="secondaire lien-bouton" href="#collection">Composer Mon équipe</a>'}
  </section>`;
}

function blocMatch(_duree: number): string {
  const moi = moiChamp();
  if (!moi?.inscrit) return '<section class="bloc"><p>Les inscriptions sont fermées. Suis les résultats ci-dessous ; le prochain championnat sera annoncé dans le chat.</p></section>';
  if (!moi.enCourse) return '<section class="bloc"><h2>Ton équipe est éliminée</h2><p>Bravo pour ton parcours ! Le classement final et ta récompense arrivent à la fin du championnat.</p></section>';
  const m = moi.match;
  if (!m) return '<section class="bloc"><p>Le tour se prépare…</p></section>';
  if (!m.adversaire) return '<section class="bloc"><h2>Qualifiée sans jouer</h2><p>Ton équipe est exemptée ce tour : elle passe directement au suivant.</p></section>';
  const mes = defsEquipe(m.mienne, 'moi', m.mesBlesses);
  const leurs = m.adversaire.equipe ? defsAdverses(m.adversaire.equipe, m.adversaire.blesses) : null;
  if (!mes || !leurs) return '<section class="bloc"><p class="alerte-douce">Une carte de ce match est illisible : mets le jeu à jour (Rafraîchir).</p></section>';
  const joues = duelsJoues();
  const prochain = joues.findIndex((x) => !x);
  const lignes = mes.map((d, i) => `<li class="${joues[i] ? 'joue' : ''}${i === prochain ? ' prochain' : ''}">
      <span class="vignette">${vignette(d, niveauDe(m.mienne.cartes[i].id))}</span>
      <span class="cd-noms"><b>${echap(d.nom)}</b>${m.mesBlesses.includes(i) ? '<small class="blesse">🩹 blessé : −10 % de force</small>' : ''}
        <small>contre <b>${echap(leurs[i].nom)}</b>${m.adversaire!.blesses.includes(i) ? ' 🩹' : ''}</small></span>
      <span class="vignette">${vignette(leurs[i])}</span>
      <span class="cd-etat">${joues[i] ? '✓' : i + 1}</span></li>`).join('');
  return `<section class="bloc">
    <h2>Contre l'équipe de ${echap(m.adversaire.nom)}</h2>
    <p>Tes duels : ${joues.filter(Boolean).length}/5 · fin du tour le ${quand(m.fin)}. Un duel pas joué à temps compte perdu.</p>
    <ol class="champ-duels" aria-label="Tes 5 duels">${lignes}</ol>
    ${prochain >= 0 ? `<button class="principal" data-ch-duel="${prochain}">Jouer le duel ${prochain + 1}</button>` : '<p class="ok">Tes 5 duels sont joués ✓ Résultat à la fin du tour.</p>'}
  </section>`;
}

function blocEquipe(): string {
  const moi = moiChamp();
  if (!moi?.inscrit || !moi.equipe || !moi.enCourse) return '';
  const def = moi.defaites ?? {};
  const lignes = moi.equipe.cartes.map((x, i) => {
    const d = def[x.id] ?? 0;
    return `<li><b>${echap(nomCarte(x.id))}</b><span>${d ? `${d} défaite${d > 1 ? 's' : ''}${d >= C.blessure.desDefaites - 1 ? ' ⚠️' : ''}` : '✅ en forme'}</span>
      ${(moi.changements ?? 0) < C.changements ? `<button class="lien" data-ch-changer="${i}">Changer</button>` : ''}</li>`;
  }).join('');
  return `<section class="bloc">
    <h2>${icone('cadenas')} Mon équipe engagée</h2>
    <p class="note">Changements faits : ${moi.changements ?? 0}/${C.changements}.</p>
    <ul class="champ-forme">${lignes}</ul>
    <p>🎽 Coach : <b>${echap(nomCarte(moi.equipe.coach.id))}</b> · ${moi.classe ?? 0} victoire${(moi.classe ?? 0) > 1 ? 's' : ''} en combat classé en ligne pendant la D1.</p>
    <p class="note">Dès sa ${C.blessure.desDefaites}e défaite, un lutteur qui perd peut se blesser (${Math.round(C.blessure.chance * 100)} %, +${Math.round(C.blessure.parDefaite * 100)} % par défaite suivante) : −10 % de force à son duel suivant. Un changement compte pour le prochain tour.</p>
  </section>`;
}

function blocResultats(): string {
  const c = championnatLu()!;
  if (!c.tirage || !c.tours?.length) return '';
  const noms = new Map(c.tirage.equipes.map((e) => [e.uid, e.nom]));
  const ordre = c.tirage.equipes.map((e) => e.uid);
  const tours = c.tours.map((t, r) => {
    if (!t.gagnants) return '';
    const l = t.matchs.map(([a, b], i) => (b === null ? `<li>${echap(noms.get(a) ?? '')} : exemptée</li>`
      : `<li><b>${echap(noms.get(t.gagnants![i]) ?? '')}</b> bat ${echap(noms.get(t.gagnants![i] === a ? b : a) ?? '')} <small>${t.scores?.[t.gagnants![i]]?.duels ?? 0}-${t.scores?.[t.gagnants![i] === a ? b : a]?.duels ?? 0}</small></li>`)).join('');
    return `<details${r === c.tours!.length - 1 || (r === c.tours!.length - 2 && !c.classement) ? ' open' : ''}><summary>${echap(nomTour(ordre, c.tours!, r))}</summary><ul>${l}</ul></details>`;
  }).reverse().join('');
  return tours ? `<section class="bloc"><h2>Résultats des tours</h2>${tours}</section>` : '';
}

function blocFin(): string {
  const c = championnatLu()!;
  const moi = moiChamp();
  if (c.annule) return `<section class="bloc"><h2>Championnat annulé</h2><p>Pas assez d'équipes inscrites.${moi?.inscrit ? ' Ton inscription t\'est remboursée.' : ''}</p>${moi?.recompense && !moi.recupere ? '<button class="principal" data-ch-recuperer>Récupérer mes pièces</button>' : ''}</section>`;
  const cl = (c.classement ?? []).map((l) => `<li class="${l.uid === sessionActuelle()?.uid ? 'moi' : ''}"><b>${place(l.place)}</b> ${echap(l.nom)} <small>${l.victoires} victoire${l.victoires > 1 ? 's' : ''} · ${l.duels} duels</small></li>`).join('');
  const r = moi?.recompense;
  return `<section class="bloc">
    <h2>Classement final</h2>
    ${moi?.place ? `<p>Ton équipe finit <b>${place(moi.place)}</b>.</p>` : ''}
    ${r ? (moi!.recupere ? `<p class="ok">✓ Récompense récupérée : ${texteRecompense(r)}.</p>` : `<button class="principal" data-ch-recuperer>Récupérer : ${texteRecompense(r)}</button>`) : ''}
    <ol class="champ-classement">${cl}</ol>
    ${c.coachs?.length ? `<h3>Meilleurs coachs</h3>${moi?.placeCoach ? `<p>Ton coach finit <b>${place(moi.placeCoach)}</b>.</p>` : ''}<ol class="champ-classement">${c.coachs.slice(0, 10).map((l) => `<li class="${l.uid === sessionActuelle()?.uid ? 'moi' : ''}"><b>${place(l.place)}</b> ${echap(l.nom)} <small>${l.classe} victoire${l.classe > 1 ? 's' : ''} en classé</small></li>`).join('')}</ol>` : ''}
  </section>`;
}

// ---------- Actions ----------

function brancher() {
  brancherOngletsEquipes(app, () => ecranChampionnat('', false));
  app.querySelector('[data-ch-inscrire]')?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    const eq = equipeAEngager(S.collection);
    if (!eq) return;
    const deja = !!moiChamp()?.inscrit;
    if (!deja && S.collection.dollars < C.inscription) { b.textContent = `Il faut ${C.inscription} pièces.`; return; }
    b.disabled = true;
    b.textContent = 'Inscription…';
    try {
      const nouveau = await inscrireChamp(eq, S.collection.coach || 'Mon équipe');
      S.collection.equipeChampionnat = equipeActive(S.collection); // l'équipe choisie à l'inscription (5 équipes, 0.93.0)
      if (nouveau) S.collection.dollars -= C.inscription;
      sauver(S.collection);
      ecranChampionnat(`<p class="ok">${nouveau ? `✓ Équipe inscrite (−${C.inscription} pièces).` : '✓ Équipe mise à jour.'}</p>`, false);
    } catch (e) { b.disabled = false; b.textContent = (e as Error).message; }
  });
  app.querySelector<HTMLButtonElement>('[data-ch-duel]')?.addEventListener('click', (ev) => lancerDuel(Number((ev.currentTarget as HTMLButtonElement).dataset.chDuel)));
  app.querySelectorAll<HTMLButtonElement>('[data-ch-changer]').forEach((b) => b.addEventListener('click', () => fenetreChangement(Number(b.dataset.chChanger))));
  app.querySelector('[data-ch-recuperer]')?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    b.disabled = true;
    try {
      const recu = await recupererChamp();
      await verifierPortefeuille();
      ecranChampionnat(`<p class="ok">${icone('cadeau')} ${echap(recu)} ajouté${recu.includes('+') ? 's' : ''} à ton compte.</p>`, false);
    } catch (e) { b.disabled = false; b.textContent = (e as Error).message; }
  });
}

// Remplacer le lutteur n° index (un des 3 changements) par une autre carte de ma collection.
function fenetreChangement(index: number) {
  const eq = moiChamp()?.equipe;
  if (!eq) return;
  const pris = new Set([...eq.cartes, eq.coach].map((x) => x.id));
  const libres = cartes().filter((l) => possede(S.collection, l.id) && !pris.has(l.id));
  const f = ouvrirFenetre(`
    <h2>Remplacer ${echap(nomCarte(eq.cartes[index].id))}</h2>
    <p class="note">Changement ${(moiChamp()?.changements ?? 0) + 1}/${C.changements}, pour le prochain tour.</p>
    ${libres.length ? `<div class="liste-recrues">${libres.map((l) => `<button data-ch-prendre="${l.id}">${miniCarteLutteur(l, echap(l.origine), '', niveauDe(l.id))}</button>`).join('')}</div>` : '<p>Aucune autre carte disponible.</p>'}
    <button class="lien" data-fermer>Annuler</button>`, true);
  f.querySelectorAll<HTMLButtonElement>('[data-ch-prendre]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.chPrendre!;
    try {
      await changerChamp(index, carteInscrite(S.collection, id));
      // Mon équipe suit le changement.
      suivreChangementChampionnat(S.collection, eq.cartes.map((x, i) => (i === index ? id : x.id)));
      sauver(S.collection);
      fermerFenetre();
      ecranChampionnat(`<p class="ok">✓ ${echap(nomCarte(id))} remplace ${echap(nomCarte(eq.cartes[index].id))} au prochain tour.</p>`, false);
    } catch (e) { b.querySelector('.mc-bas')!.textContent = (e as Error).message; }
  }));
}

// ---------- Duel ----------

let duel: { tour: number; i: number; nom: string } | null = null;
export const combatChampionnatEnCours = () => duel !== null;
export const etapeCombatChampionnat = () => (duel ? echap(duel.nom) : '');

function lancerDuel(i: number) {
  const m = moiChamp()?.match;
  if (!m?.adversaire?.equipe) return;
  const mes = defsEquipe(m.mienne, 'moi', m.mesBlesses);
  const leurs = defsAdverses(m.adversaire.equipe, m.adversaire.blesses);
  if (!mes || !leurs) return;
  const moiDef = mes[i];
  let lui = leurs[i];
  if (lui.nom === moiDef.nom) lui = { ...lui, nom: `${lui.nom} (2)` };
  if (location.hash) history.replaceState(null, '', location.pathname);
  S.mode = 'solo';
  S.HUMAIN = 0;
  S.ORDI = 1;
  S.bonusEnCours = null;
  S.partie = new Partie(moiDef.id, lui.id, graineDuel(m, m.m, m.cote, i), C.niveau, moiDef, [], false, lui);
  S.tours = [];
  S.scoresPeriodes = [];
  S.enAttente = false;
  S.endurancesAvant = null;
  S.recompenseDonnee = true;
  S.tuto = false;
  S.enTournoi = i;
  S.interclubEnCours = false;
  duel = { tour: m.tour, i, nom: `${C.nom} · duel ${i + 1}/5` };
  noterDuelEnCours([m.tour, i]);
  demarrer(false);
}

// Fin d'un duel (appelée par finCombatTournoi) : les choix partent au serveur, qui rejoue à la fin du tour.
export function finCombatChampionnat(abandon: boolean) {
  const d = duel;
  duel = null;
  S.enTournoi = null;
  if (!S.partie || !d) { location.hash = '#championnat'; return; }
  const e = S.partie.etat;
  const gagne = !abandon && e.vainqueur === S.HUMAIN;
  if (!abandon) sonFin(`championnat-${S.partie.debut}`, gagne, e.finPar === 'tombe');
  const tours: Rapport = abandon ? [] : S.partie.rapport().tours.map((x) => ({ h: x.h, ...(x.f ? { f: x.f } : {}) }));
  void noterDuel(d.tour, d.i, tours);
  const lutteur = e.joueurs[gagne ? S.HUMAIN : S.ORDI].def;
  const anciens = S.tours.slice().reverse().map((x) => htmlTourAncien(x, e)).join('');
  S.partie = null;
  app.innerHTML = `
    <main class="fin">
      <section class="verdict ${gagne ? 'rouge' : 'bleu'}">
        <div class="rayons" aria-hidden="true"></div>
        <div class="verdict-portrait">${portrait(lutteur)}</div>
        <h1 class="onomato ${gagne ? 'rouge' : 'bleu'}">${gagne ? 'VICTOIRE !' : 'DÉFAITE…'}</h1>
        <p>${echap(lutteur.nom)} gagne${abandon ? ' par abandon' : e.finPar === 'tombe' ? ' par tombé' : ''}.</p>
        <p class="hist">${echap(d.nom)}</p>
      </section>
      <div class="fin-boutons"><a class="principal lien-bouton" href="#championnat">Voir le match</a></div>
      ${anciens ? `<section class="journal"><h2>Le combat tour par tour</h2>${anciens}</section>` : ''}
    </main>`;
  window.scrollTo(0, 0);
}

// Bouton de l'écran Tournois (vide : pas de championnat à montrer).
export function boutonChampionnat(): string {
  const c = championnatLu();
  const p = phaseChamp();
  if (!c || !p || p.phase === 'avant') return '';
  return `<a class="secondaire lien-bouton" href="#championnat">En ligne · ${echap(c.titre)}</a>`;
}

// Bannière de l'accueil (Corentin, 04/12/2026) : dans le carrousel des événements, à côté du Tournoi de Noël.
// Illustration : public/ui/evenements/championnat-d1.webp (faite par Corentin).
const IMG_ACCUEIL = import.meta.env?.BASE_URL ?? './';
export function bandeauChampionnat(): string {
  const c = championnatLu();
  const p = phaseChamp();
  const moi = moiChamp();
  const action = actionChamp(p, moi, duelsJoues());
  if (!c || !p || !championnatAffiche(p, action)) return '';
  const now = new Date(maintenant());
  const ordre = c.tirage?.equipes.map((e) => e.uid) ?? [];
  const ligne = p.phase === 'inscriptions' ? `Inscriptions · ⏱ ${decompte(c.finInscriptions, now)}`
    : p.phase === 'tour' ? `${nomTour(ordre, c.tours ?? [], p.tour)} · ⏱ ${decompte(new Date(new Date(c.finInscriptions).getTime() + (p.tour + 1) * c.dureeTour * 60_000).toISOString(), now)}` : 'Résultats';
  const manque = REGLES.equipe.places - placesEquipe(S.collection); // places de Mon équipe encore fermées (P5)
  const titre = action === 'inscription' && manque > 0 ? `encore ${manque} place${manque > 1 ? 's' : ''} à ouvrir dans Mon équipe`
    : action === 'inscription' ? 'inscris ton équipe !' : action === 'match' ? 'à toi de jouer !' : action === 'recompense' ? 'ta récompense t\'attend !'
    : p.phase === 'inscriptions' ? 'équipe inscrite ✓' : 'suis les résultats';
  const statut = action === 'inscription' && manque > 0 ? '<span class="lbe-statut recupere">Voir</span>'
    : action === 'inscription' ? '<span class="lbe-statut compte">S\'inscrire</span>'
    : action === 'match' ? '<span class="lbe-statut a-recuperer">Jouer mon match</span>'
    : action === 'recompense' ? `<span class="lbe-statut a-recuperer">${icone('statut-a-recuperer')} À récupérer</span>`
    : '<span class="lbe-statut recupere">Voir</span>';
  return `
    <a class="lb-evenement lb-evt-championnat" href="#championnat" style="--img-evt:url(${IMG_ACCUEIL}ui/evenements/championnat-d1.webp)" aria-label="${echap(c.titre)}">
      <div class="lbe-texte">
        <span class="lbe-tag">${icone('tournois')} ${ligne}</span>
        <b class="wbc-o">${echap(c.titre)} : ${titre}</b>
      </div>
      ${statut}
    </a>`;
}

// État de la bannière, pour l'ordre des bannières de l'accueil (05/12/2026).
export function etatBandeauChampionnat(): EtatBanniere {
  const p = phaseChamp();
  return etatTournoi(actionChamp(p, moiChamp(), duelsJoues()), p?.phase === 'fini');
}

// Lecture au passage par l'accueil (au plus une fois par minute) ; `apres` redessine si quelque chose a changé.
export async function verifierChampionnat(apres: () => void) {
  if (!sessionActuelle()) return;
  if (await lireChampionnat()) apres();
}

// ---------- Administrateur ----------

export const blocAdminChampionnat = () => `
  <section class="bloc admin-credit admin-championnat">
    <h2>🏆 Administration : ${C.nom}</h2>
    <p class="note">Les joueurs inscrivent Mon équipe (5 lutteurs + coach). Jusqu'à ${C.toutesRencontresJusqua} équipes, tout le monde se rencontre ; au-delà, double tableau. Pour tester vite, mets des durées courtes (en minutes). Heures de France.</p>
    <div data-ch-admin-liste><p class="note">Chargement…</p></div>
    <form class="form-compte" data-ch-admin novalidate>
      <label>Titre<input type="text" name="titre" maxlength="60" value="Championnat d'hiver"></label>
      <label>Ouverture des inscriptions<input type="datetime-local" name="ouverture"></label>
      <label>Durée des inscriptions (minutes)<input type="number" name="inscriptions" min="1" value="${C.inscriptionsJours * 24 * 60}"></label>
      <label>Durée d'un tour (minutes)<input type="number" name="dureeTour" min="1" value="${C.tourJours * 24 * 60}"></label>
      <p class="note">${C.inscriptionsJours} jours = ${C.inscriptionsJours * 1440} min ; ${C.tourJours} jours = ${C.tourJours * 1440} min.</p>
      <button class="principal" type="submit">Créer le championnat</button>
      <p class="etat-compte" role="status"></p>
    </form>
  </section>`;

export function brancherAdminChampionnat(racine: ParentNode) {
  const f = racine.querySelector<HTMLFormElement>('[data-ch-admin]');
  const liste = racine.querySelector<HTMLElement>('[data-ch-admin-liste]');
  if (!f || !liste) return;
  const ouverture = f.elements.namedItem('ouverture') as HTMLInputElement;
  const fr = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(maintenant())).map((x) => [x.type, x.value]));
  ouverture.value = `${fr.year}-${fr.month}-${fr.day}T${fr.hour}:${fr.minute}`;
  const afficher = async () => {
    await lireChampionnat(true);
    const c = championnatLu();
    if (!c) { liste.innerHTML = '<p class="note">Aucun championnat en cours.</p>'; return; }
    let noms = '';
    let ordis = 0;
    try {
      const l = (await inscritsChamp(c.id)).inscrits;
      ordis = l.filter((x) => x.ordi).length;
      noms = l.map((x) => `${echap(x.nom)}${x.changements ? ` (${x.changements} chgt)` : ''}`).join(', ');
    } catch { /* liste indisponible */ }
    const p = phaseChamp();
    const avantFin = p?.phase === 'avant' || p?.phase === 'inscriptions';
    liste.innerHTML = `<div class="evt-ligne"><b>${echap(c.titre)}</b> · ${p?.phase === 'tour' ? `tour ${p.tour + 1}` : p?.phase} · ${c.nbInscrits} équipe${c.nbInscrits > 1 ? 's' : ''}${c.arrete ? ' · arrêté' : c.classement ? '' : ` <button class="lien" type="button" data-ch-arreter>Arrêter</button>`}</div>${noms ? `<p class="note">${noms}</p>` : ''}${avantFin ? `
      <div class="form-compte ch-ordi">
        <p class="note"><b>Compléter avec ordi</b> : des équipes de l'ordinateur (🤖), jouées par le serveur. Elles sont classées mais ne prennent jamais de récompense.</p>
        <label>Nombre d'équipes<input type="number" min="1" max="${C.maximum}" value="1" data-ch-ordi-n></label>
        <label>Niveau<select data-ch-ordi-niveau>${Object.entries(NIVEAUX_ORDI).map(([k, v]) => `<option value="${k}"${k === 'moyen' ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <button class="secondaire" type="button" data-ch-ordi-ajouter>Ajouter les équipes ordi</button>
        ${ordis ? `<button class="lien" type="button" data-ch-ordi-retirer>Retirer les ${ordis} équipe${ordis > 1 ? 's' : ''} ordi</button>` : ''}
        <p class="etat-compte" role="status" data-ch-ordi-etat></p>
      </div>` : ''}`;
    const etatOrdi = liste.querySelector<HTMLElement>('[data-ch-ordi-etat]');
    liste.querySelector('[data-ch-ordi-ajouter]')?.addEventListener('click', async () => {
      const n = Number(liste.querySelector<HTMLInputElement>('[data-ch-ordi-n]')!.value);
      const niv = liste.querySelector<HTMLSelectElement>('[data-ch-ordi-niveau]')!.value;
      if (etatOrdi) etatOrdi.textContent = 'Ajout…';
      try { await ajouterOrdiChamp(c.id, n, niv); await afficher(); } catch (e) { if (etatOrdi) etatOrdi.textContent = (e as Error).message; }
    });
    liste.querySelector('[data-ch-ordi-retirer]')?.addEventListener('click', async () => {
      if (!confirm('Retirer toutes les équipes de l\'ordinateur ?')) return;
      try { await retirerOrdiChamp(c.id); await afficher(); } catch (e) { if (etatOrdi) etatOrdi.textContent = (e as Error).message; }
    });
    liste.querySelector('[data-ch-arreter]')?.addEventListener('click', async () => {
      if (!confirm('Arrêter ce championnat ? Il n\'y aura pas de classement final.')) return;
      await arreterChamp(c.id).catch(() => undefined);
      await afficher();
    });
  };
  void afficher();
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const etatF = f.querySelector<HTMLElement>('.etat-compte')!;
    const num = (n: string) => Number((f.elements.namedItem(n) as HTMLInputElement).value);
    const debut = heureFranceVersIso(ouverture.value);
    if (!debut) { etatF.textContent = 'Date d\'ouverture impossible.'; return; }
    const finInscriptions = new Date(new Date(debut).getTime() + num('inscriptions') * 60_000).toISOString();
    etatF.textContent = 'Création…';
    try {
      await creerChamp({ titre: (f.elements.namedItem('titre') as HTMLInputElement).value.trim(), ouverture: debut, finInscriptions, dureeTour: num('dureeTour') });
      etatF.textContent = '✓ Championnat créé : le bouton apparaît dans l\'écran Tournois des joueurs.';
      await afficher();
    } catch (e) { etatF.textContent = (e as Error).message; }
  });
}
