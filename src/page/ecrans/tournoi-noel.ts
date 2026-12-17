// Écran du Tournoi de Noël (03/12/2026, demande de Corentin) : inscription de la carte Personnage, tableau
// dévoilé à la fin des inscriptions, combats de sa route, « Résultat du Tournoi », récompense à récupérer.
// Aussi : la bannière de l'accueil (dans le carrousel des événements), l'icône ronde et l'outil de l'administrateur.

import { etatTournoi, type EtatBanniere } from '../ordre-bannieres';
import { TOURNOI_NOEL, trouverLutteur } from '../../moteur';
import { Partie } from '../partie';
import { sessionActuelle } from '../firebase';
import { compteActuel } from '../compte';
import { enregistrerFiche } from '../personnage';
import { tournoiIndividuelEnLigne } from '../tournois-en-ligne';
import { appliquerPhoto } from '../photos-cartes';
import { poserFond } from '../fonds';
import { sonFin } from '../son';
import { personnagesDuJour, publierMonPersonnage } from '../adversaires-ordi';
import { PREFIXE_CHAMPION, TAILLE_ENTRAINEMENT, UID_MOI, classementEntrainement, tableauEntrainement } from '../entrainement-noel';
import { ID_PERSONNAGE, fichePersonnage } from '../personnage';
import { gradeDe } from '../collection';
import { maintenant } from '../heure';
import {
  classerNoel, decompte, graineCombat, idEntrant, premierQuart, routeNoel, texteRecompense, cartesTableau,
  type Rapport, type ResultatNoel, type Route, type TableauNoel, type TournoiNoel,
} from '../tournoi-noel';
import {
  actionAFaire, arreterTournoiNoel, creerTournoiNoel, dejaLu, erreurNoel, inscrireNoel, inscritsNoel, lireTournoiNoel, maRoute,
  commencerCombatNoel, moiNoel, noterCombat, noterDuelEnCours, participantsNoel, phaseActuelle, recupererNoel, tournoiNoel, type Participant,
} from '../tournoi-noel-en-ligne';
import { ajouterAmi, signalerAmitie } from '../parrainage';
import { sauver } from '../collection';
import { actionClan, lireMonClan } from '../clan';
import { exemption, type MatchI } from '../tournoi';
import { S, app, echap, enTete, portrait } from './commun';
import { demarrer, htmlTourAncien } from './combat';
import { fenetreCompte } from './compte';
import { annoncer } from './progression';
import { verifierPortefeuille } from './portefeuille';
import { icone } from './icones';

const IMG = import.meta.env?.BASE_URL ?? './';
const uid = () => sessionActuelle()?.uid ?? null;
const DATE = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const quand = (iso: string) => DATE.format(new Date(iso)).replace(':', ' h ');
const place = (p: number) => (p === 1 ? '1er' : `${p}e`);
const rangTexte = (r: number) => (r === 1 ? '1er' : `${r}e`);

// ---------- Cartes des lutteurs du tableau ----------
let enregistre = '';
function enregistrerCartes(t: TournoiNoel) {
  if (!t.tableau || enregistre === `${t.id}:${t.tableau.graine}`) return;
  t.tableau.entrants.forEach((e, i) => {
    if (enregistrerFiche(e.fiche, idEntrant(i), e.grade)) void appliquerPhoto(idEntrant(i), e.uid);
  });
  enregistre = `${t.id}:${t.tableau.graine}`;
}
const nomLutteur = (id: string) => { try { return trouverLutteur(id).nom; } catch { return '…'; } };

// ---------- Accueil : bannière, icône ----------

// Le tournoi se montre (bannière, bouton « En ligne » de l'écran Tournois) des inscriptions à la fin de l'affichage
// du résultat, ou tant que la récompense attend.
export function tournoiNoelAffiche(): boolean {
  const t = tournoiNoel();
  return tournoiIndividuelEnLigne(phaseActuelle(), t?.finCombats ?? null, actionAFaire(uid()) === 'recompense', maintenant());
}

// Bannière du tournoi dans le carrousel des événements (vide : pas de tournoi à montrer).
export function bandeauTournoiNoel(): string {
  const t = tournoiNoel();
  const p = phaseActuelle();
  if (!t || !tournoiNoelAffiche()) return '';
  const moi = moiNoel();
  const action = actionAFaire(uid());
  const ligne = ligneDecompteNoel();
  const titre = p === 'inscriptions' ? (moi?.inscrit ? 'inscrit ✓' : 'inscris-toi !')
    : p === 'combats' ? (moi?.inscrit ? (action === 'combat' ? 'à toi de jouer !' : 'combats joués ✓') : 'c\'est parti !')
    : action === 'recompense' ? `tu es ${rangTexte(moi!.rang!)} !` : 'résultats';
  const statut = action === 'inscription' ? '<span class="lbe-statut compte">S\'inscrire</span>'
    : action === 'combat' ? '<span class="lbe-statut a-recuperer">Combattre</span>'
    : action === 'recompense' ? `<span class="lbe-statut a-recuperer">${icone('statut-a-recuperer')} À récupérer</span>`
    : '<span class="lbe-statut recupere">Voir</span>';
  return `
    <a class="lb-evenement lb-evt-tournoi" href="#tournoi-noel" style="--img-evt:url(${IMG}ui/fonds/tournois.webp)" aria-label="${echap(t.titre)}">
      <div class="lbe-texte">
        <span class="lbe-tag">${icone('tournois')} <span data-tn-decompte>${ligne}</span></span>
        <b class="wbc-o">${echap(t.titre)} : ${titre}</b>
      </div>
      ${statut}
    </a>`;
}

// État de la bannière, pour l'ordre des bannières de l'accueil (05/12/2026).
export const etatBandeauNoel = (): EtatBanniere => etatTournoi(actionAFaire(uid()), phaseActuelle() === 'fini');

// La ligne du décompte de la bannière (mise à jour toutes les 30 secondes par la bannière).
export function ligneDecompteNoel(): string {
  const t = tournoiNoel();
  const p = phaseActuelle();
  const now = new Date(maintenant());
  if (!t) return '';
  return p === 'inscriptions' ? `Inscriptions · ⏱ ${decompte(t.finInscriptions, now)}`
    : p === 'combats' ? `Combats · ⏱ ${decompte(t.finCombats, now)}`
    : 'Résultats';
}

// L'icône ronde de l'accueil (sous celle de Noël) : légende et pastille ; null sans tournoi à montrer.
export function infoRondTournoi(): { legende: string; pastille: string } | null {
  if (!bandeauTournoiNoel()) return null;
  const a = actionAFaire(uid());
  const p = phaseActuelle();
  return { legende: p === 'inscriptions' ? 'Inscription' : p === 'combats' ? 'Combats' : 'Résultats', pastille: a ? '!' : '' };
}

// Lecture au passage par l'accueil (au plus une fois par minute) ; `apres` redessine si quelque chose a changé.
export async function verifierTournoiNoel(apres: () => void, forcer = false) {
  if (await lireTournoiNoel(forcer)) apres();
  annonceTournoi();
}

// Darius annonce chaque nouvelle étape du tournoi une fois (inscriptions, tableau dévoilé, récompense).
const ANNONCES = {
  inscription: ['🏆 Tournoi de Noël : inscriptions ouvertes !', 'Inscris ta carte Personnage, c\'est gratuit.'],
  combat: ['🏆 Le tableau du Tournoi de Noël est dévoilé !', 'Joue tous tes combats pour être classé.'],
  recompense: ['🏆 Tournoi de Noël : ta récompense t\'attend !', 'Touche ici pour la récupérer.'],
} as const;
function annonceTournoi() {
  const t = tournoiNoel();
  const a = actionAFaire(uid());
  if (!t || !a || !['', '#', '#menu', '#accueil'].includes(location.hash) || document.querySelector('.voile, .scene-dialogue')) return;
  const cle = `wbc-tn-annonce-${t.id}-${a}`;
  try { if (localStorage.getItem(cle)) return; localStorage.setItem(cle, '1'); } catch { return; }
  annoncer(ANNONCES[a][0], '#tournoi-noel', ANNONCES[a][1]);
}

// ---------- Écran ----------

export function ecranTournoiNoel() {
  S.partie = null;
  poserFond('tournois');
  const t = tournoiNoel();
  if (!t) {
    app.innerHTML = `<main class="sous-menu tournoi-noel">${enTete('Tournoi de Noël', '')}<section class="bloc"><p class="note">${dejaLu() ? (erreurNoel() ? echap(erreurNoel()) : 'Aucun tournoi en ce moment.') : 'Chargement du tournoi…'}</p></section></main>`;
    void lireTournoiNoel(!dejaLu()).then((change) => { if ((change || !dejaLu()) && location.hash === '#tournoi-noel') ecranTournoiNoel(); });
    if (dejaLu()) void lireTournoiNoel(true).then((c) => { if (c && location.hash === '#tournoi-noel') ecranTournoiNoel(); });
    return;
  }
  enregistrerCartes(t);
  const p = phaseActuelle()!;
  const now = new Date(maintenant());
  const route = p !== 'inscriptions' && p !== 'avant' ? maRoute(uid()) : null;
  const inscrits = t.tableau ? t.tableau.entrants.length : t.nbInscrits;
  const sous = p === 'avant' ? `Inscriptions ${quand(t.ouverture)}` : p === 'inscriptions' ? `Inscriptions : fin dans ${decompte(t.finInscriptions, now)}`
    : p === 'combats' ? `Combats : fin dans ${decompte(t.finCombats, now)}` : 'Tournoi terminé';
  app.innerHTML = `
    <main class="sous-menu tournoi-noel">
      ${enTete(`${icone('ceinture')} ${echap(t.titre)}`, sous)}
      ${p === 'inscriptions' || p === 'avant' ? blocInscription(t) : ''}
      ${p === 'inscriptions' && fichePersonnage(S.collection.personnage, S.collection.coach) ? blocEntrainement() : ''}
      ${p === 'combats' ? blocCombats(t, route) : ''}
      ${p === 'fini' ? blocFin() : ''}
      ${blocResultat(t)}
      ${route ? blocTableau(route) : ''}
      <section class="bloc">
        <h2>Le tournoi</h2>
        <ul class="tn-calendrier">
          <li><b>Inscriptions</b> jusqu'au ${quand(t.finInscriptions)} · ${inscrits} inscrit${inscrits > 1 ? 's' : ''}</li>
          <li><b>Combats</b> jusqu'au ${quand(t.finCombats)}</li>
          <li><b>Récompenses</b> à récupérer ensuite</li>
        </ul>
        <p>Tu inscris <b>ta carte Personnage</b>. À la fin des inscriptions, le tableau est dévoilé : le même pour tous, en double tableau (une défaite t'envoie dans le tableau des perdants, une deuxième t'élimine). Tu affrontes les cartes Personnage des autres inscrits, jouées par l'ordinateur.</p>
        <p>Tu es classé dans le <b>Résultat du Tournoi</b> quand tu as joué <b>tous</b> tes combats : d'abord ta place dans le tableau, puis le nombre de <b>tombés</b>, puis le total de <b>points marqués</b>, puis le nombre de <b>périodes jouées</b> (moins, c'est mieux : tu as fini tes combats vite).</p>
      </section>
      ${blocRecompenses(inscrits)}
    </main>`;
  brancher(t, route);
  window.scrollTo(0, 0);
}

function blocInscription(t: TournoiNoel): string {
  const moi = moiNoel();
  const p = phaseActuelle();
  if (p === 'avant') return `<section class="bloc"><h2>Bientôt</h2><p>Les inscriptions ouvrent ${quand(t.ouverture)}.</p></section>`;
  if (moi?.inscrit) {
    return `<section class="bloc tn-inscrit"><h2>✓ Tu es inscrit</h2><p>Ta carte Personnage est enregistrée. Si tu changes ton lutteur avant la fin des inscriptions, touche « Mettre à jour ma carte ».</p>
      <p>Le tableau sera dévoilé ${quand(t.finInscriptions)}.</p><button class="secondaire" data-tn-inscrire>Mettre à jour ma carte</button><p class="etat-compte" role="status" data-tn-etat></p></section>
      ${blocInscrits()}`;
  }
  if (!compteActuel()) return `<section class="bloc"><h2>Inscription</h2><p>Il faut un compte pour participer (ta carte est affrontée par les autres joueurs).</p><button class="principal" data-tn-compte>Me connecter</button></section>`;
  if (!S.collection.personnage) return `<section class="bloc"><h2>Inscription</h2><p>Crée d'abord ton lutteur : c'est ta carte Personnage qui participe.</p><a class="principal lien-bouton" href="#personnage">Créer mon lutteur</a></section>`;
  return `<section class="bloc"><h2>Inscription gratuite</h2><p>Ta carte Personnage représentera ton pôle dans le tableau.</p><button class="principal" data-tn-inscrire>M'inscrire</button><p class="etat-compte" role="status" data-tn-etat></p></section>`;
}

function blocCombats(t: TournoiNoel, route: Route | null): string {
  const moi = moiNoel();
  if (!moi?.inscrit) return '<section class="bloc"><h2>Inscriptions closes</h2><p>Tu n\'es pas inscrit à ce tournoi. Suis le Résultat du Tournoi ci-dessous !</p></section>';
  if (!route) return '<section class="bloc"><p class="note">Préparation du tableau…</p></section>';
  if (route.prochain === null) return `<section class="bloc tn-fini"><h2>Tous tes combats sont joués ✓</h2><p>Tu finis <b>${place(route.place!)}</b> du tableau · ${route.tombes} tombé${route.tombes > 1 ? 's' : ''} · ${route.points} points marqués · ${route.periodes} période${route.periodes > 1 ? 's' : ''} jouée${route.periodes > 1 ? 's' : ''}.</p><p class="note">Ton classement final est connu ${quand(t.finCombats)}.</p></section>`;
  const m = route.t.matchs[route.prochain];
  const lui = m.a === 0 ? m.b! : m.a!;
  const idLui = route.t.lutteurs[lui];
  return `<section class="bloc prochain-combat"><h2>${echap(nomMatch(route, m))}</h2>
    <div class="tn-duel">${portrait(trouverLutteur(route.t.lutteurs[0]))}<i>contre</i>${portrait(trouverLutteur(idLui))}</div>
    <p><b class="moi">${echap(nomLutteur(route.t.lutteurs[0]))}</b> contre <b>${echap(nomLutteur(idLui))}</b></p>
    <p class="note">Quitter un combat le compte comme perdu.</p>
    <button class="principal" data-tn-combattre>Combattre</button></section>`;
}

function blocFin(): string {
  const moi = moiNoel();
  if (!moi?.inscrit) return '';
  if (!moi.fini || !moi.rang) return '<section class="bloc"><h2>Tournoi terminé</h2><p>Tu n\'as pas joué tous tes combats à temps : pas de classement cette fois.</p></section>';
  const r = moi.recompense;
  return `<section class="bloc tn-recompense"><h2>Tu finis ${rangTexte(moi.rang)} du classement</h2>
    ${r ? `<p>Ta récompense : <b>${echap(texteRecompense(r))}</b>.</p>` : ''}
    ${r && !moi.recupere ? `<button class="principal" data-tn-recuperer>${icone('cadeau')} Récupérer</button>` : '<p>✓ Récompense récupérée.</p>'}
    <p class="etat-compte" role="status" data-tn-etat></p></section>`;
}

function blocResultat(t: TournoiNoel): string {
  const liste = classerNoel(t.resultats ?? []);
  if (!t.tableau) return '';
  const moi = uid();
  const quart = premierQuart(t.tableau.entrants.length);
  return `<section class="bloc tn-resultat"><h2>Résultat du Tournoi</h2>
    <p class="note">Un joueur apparaît ici quand il a joué tous ses combats. Les ${quart} premier${quart > 1 ? 's' : ''} gagne${quart > 1 ? 'nt' : ''} une récompense de Noël.</p>
    ${liste.length ? `<table class="tn-table"><thead><tr><th>#</th><th>Lutteur</th><th>Place</th><th title="Tombés">Tombés</th><th>Pts</th><th title="Périodes jouées">Pér.</th></tr></thead><tbody>
      ${liste.map((r, i) => `<tr class="${r.uid === moi ? 'moi' : ''}${i < quart ? ' recompense' : ''}"><td>${i + 1}</td><td>${echap(r.nom)}</td><td>${place(r.place)}</td><td>${r.tombes ?? 0}</td><td>${r.points}</td><td>${r.periodes ?? '–'}</td></tr>`).join('')}
    </tbody></table>` : '<p>Personne n\'a encore fini ses combats.</p>'}</section>`;
}

function blocRecompenses(inscrits: number): string {
  const lignes = [1, 2, 3].map((r) => `<li><b>${rangTexte(r)}</b> ${echap(texteRecompense(TOURNOI_NOEL.places[r]))}</li>`).join('');
  return `<section class="bloc"><h2>Récompenses</h2>
    <p>Le premier quart du classement (inscrits ÷ 4, arrondi au-dessus${inscrits ? ` : ${premierQuart(inscrits)} joueur${premierQuart(inscrits) > 1 ? 's' : ''} pour ${inscrits} inscrit${inscrits > 1 ? 's' : ''}` : ''}) :</p>
    <ul class="tn-recompenses">${lignes}<li><b>4e et suivants du premier quart</b> ${echap(texteRecompense(TOURNOI_NOEL.premierQuart))}</li>
    <li><b>Chaque joueur classé</b> ${echap(texteRecompense(TOURNOI_NOEL.participation))} (participation)</li></ul></section>`;
}

const nomMatch = (route: Route, m: MatchI) => {
  if (m.tableau !== 'perdants' || !m.nom.startsWith('Tableau')) return m.nom;
  const tours = [...new Set(route.t.matchs.filter((x) => x.tableau === 'perdants' && !exemption(x)).map((x) => x.tour))].sort((a, b) => a - b);
  return `Tableau des perdants, tour ${tours.indexOf(m.tour) + 1}`;
};

function blocTableau(route: Route): string {
  const t = route.t;
  const nom = (i: number | null) => (i === null ? '…' : i < 0 ? '—' : i === 0 ? `<b class="moi">${echap(nomLutteur(t.lutteurs[0]))}</b>` : echap(nomLutteur(t.lutteurs[i])));
  const ligne = (m: MatchI) => {
    const k = t.matchs.indexOf(m);
    const v = m.vainqueur;
    const cote = (i: number | null) => `<span class="${v !== null ? (v === i ? 'gagnant' : 'perdant') : ''}">${nom(i)}</span>`;
    return `<li class="match ${m.a === 0 || m.b === 0 ? 'avec-moi' : ''} ${k === route.prochain ? 'prochain' : ''}"><small>${echap(nomMatch(route, m))}</small>${cote(m.a)}<i>contre</i>${cote(m.b)}${m.detail ? `<small class="detail">${echap(m.detail)}</small>` : ''}</li>`;
  };
  const visibles = (tab: MatchI['tableau']) => t.matchs.filter((m) => m.tableau === tab && !exemption(m));
  return `<section class="bloc tableau-tournoi"><h2>Ton tableau</h2>
      <p class="note">Le même tableau pour tous : les combats sans toi sont joués par l'ordinateur au fur et à mesure.</p>
      <h3>Tableau principal</h3><ul class="matchs">${visibles('principal').map(ligne).join('')}</ul>
      <h3>Tableau des perdants</h3><ul class="matchs">${visibles('perdants').map(ligne).join('') || '<li class="match"><small>En attente des premiers perdants</small></li>'}</ul>
      <h3>Finales</h3><ul class="matchs">${visibles('finales').map(ligne).join('')}</ul></section>`;
}

function etat(msg: string, erreur = false) {
  const el = app.querySelector<HTMLElement>('[data-tn-etat]');
  if (el) { el.textContent = msg; el.classList.toggle('erreur', erreur); }
}

// ---------- Tournoi d'entraînement (Corentin, 03/12/2026) ----------
// Pendant les inscriptions : un tableau de 8 cartes joué comme le vrai, puis le même classement. Sur le téléphone.
let entr: { tab: TableauNoel; rapports: Record<string, Rapport>; classement?: ReturnType<typeof classementEntrainement> } | null = null;

const champ = (r: ResultatNoel) => r.uid.startsWith(PREFIXE_CHAMPION); // Champion du Monde ajouté (entraînement)
function blocEntrainement(): string {
  if (!entr) {
    return `<section class="bloc tn-entrainement"><h2>${icone('combat')} Tournoi d'entraînement</h2>
      <p>Pour comprendre comment ça marche avant le vrai : un tableau de ${TAILLE_ENTRAINEMENT} cartes de joueurs du jour, les mêmes combats, puis le même classement. Sans récompense, autant de fois que tu veux.</p>
      <button class="secondaire" data-tn-entrainer>S'entraîner</button></section>`;
  }
  const route = routeNoel(entr.tab, UID_MOI, entr.rapports);
  if (!route) return '';
  const tete = `<h2>${icone('combat')} Tournoi d'entraînement</h2>`;
  if (route.prochain !== null) {
    const m = route.t.matchs[route.prochain];
    const idLui = route.t.lutteurs[m.a === 0 ? m.b! : m.a!];
    return `<section class="bloc tn-entrainement prochain-combat">${tete}<h3>${echap(nomMatch(route, m))}</h3>
      <div class="tn-duel">${portrait(trouverLutteur(route.t.lutteurs[0]))}<i>contre</i>${portrait(trouverLutteur(idLui))}</div>
      <p><b class="moi">${echap(nomLutteur(route.t.lutteurs[0]))}</b> contre <b>${echap(nomLutteur(idLui))}</b></p>
      <p class="note">Comme dans le vrai tournoi, quitter un combat le compte comme perdu.</p>
      <div class="fin-boutons"><button class="principal" data-tn-combattre-entr>Combattre</button><button class="lien" data-tn-arreter-entr>Arrêter l'entraînement</button></div></section>
      ${blocTableau(route)}`;
  }
  const liste = entr.classement ??= classementEntrainement(entr.tab, entr.rapports); // calculé une fois
  const rang = liste.findIndex((r) => r.uid === UID_MOI) + 1;
  return `<section class="bloc tn-entrainement tn-resultat">${tete}
    <p>Tu finis <b>${rangTexte(rang)}</b> du classement d'entraînement · ${route.tombes} tombé${route.tombes > 1 ? 's' : ''} · ${route.points} points · ${route.periodes} période${route.periodes > 1 ? 's' : ''}.</p>
    <p class="note">Entraînement : pas de récompense. Dans le vrai tournoi, le premier quart du classement est récompensé.</p>
    <table class="tn-table"><thead><tr><th>#</th><th>Lutteur</th><th>Place</th><th>Tombés</th><th>Pts</th><th>Pér.</th></tr></thead><tbody>
      ${liste.map((r, i) => `<tr class="${r.uid === UID_MOI ? 'moi' : ''}${i < premierQuart(entr!.tab.entrants.length) ? ' recompense' : ''}"><td>${i + 1}</td><td>${echap(r.nom)}</td><td>${place(r.place)}</td><td>${champ(r) ? '–' : r.tombes ?? 0}</td><td>${champ(r) ? '–' : r.points}</td><td>${champ(r) ? '–' : r.periodes ?? '–'}</td></tr>`).join('')}
    </tbody></table>
    <p class="note">Les Champions du Monde ajoutés pour compléter le tableau sont classés à leur place, sans détail.</p>
    <div class="fin-boutons"><button class="principal" data-tn-entrainer>Recommencer</button><button class="lien" data-tn-arreter-entr>Fermer</button></div></section>
    ${blocTableau(route)}`;
}

// ---------- Les inscrits (Corentin, 03/12/2026) ----------
// Un inscrit voit les autres inscrits : il peut les ajouter en ami et les inviter dans son pôle.
const blocInscrits = () => `<section class="bloc tn-inscrits" data-tn-inscrits><h2>Les inscrits</h2>
  <p class="note">Ajoute-les en ami, ou invite-les dans ton pôle s'ils n'en ont pas.</p>
  <button class="secondaire" data-tn-voir-inscrits>Voir les inscrits</button></section>`;

async function remplirInscrits(bloc: HTMLElement, t: TournoiNoel) {
  bloc.innerHTML = '<h2>Les inscrits</h2><p class="note">Chargement…</p>';
  let liste: Participant[];
  let pole = false;
  try {
    [liste, pole] = await Promise.all([participantsNoel(), lireMonClan().then((c) => !!c).catch(() => false)]);
  } catch (e) { bloc.innerHTML = `<h2>Les inscrits</h2><p class="erreur">${echap((e as Error).message)}</p>`; return; }
  const moi = liste.find((p) => p.moi);
  const ligne = (p: Participant) => {
    const ami = !!(p.idCoach && S.collection.amis[p.idCoach]);
    const boutons = p.moi ? '<span class="note">Toi</span>' : `${!p.idCoach ? '' : ami ? '<span class="note">✓ Ami</span>' : `<button class="secondaire petit-bouton" data-tn-ami="${p.n}">Ajouter en ami</button>`}${pole ? `<button class="secondaire petit-bouton" data-tn-pole="${p.n}">Inviter dans mon pôle</button>` : ''}`;
    return `<li><span><b>${echap(p.nom)}</b>${p.pseudo ? ` <small>Coach ${echap(p.pseudo)}</small>` : ''}</span><span class="tn-boutons">${boutons}</span></li>`;
  };
  bloc.innerHTML = `<h2>Les inscrits <small>${liste.length}</small></h2>
    ${moi && !moi.idCoach ? '<p class="note">Pour que les autres puissent t\'ajouter en ami, touche « Mettre à jour ma carte ».</p>' : ''}
    <ul class="liste-en-ligne">${liste.map(ligne).join('')}</ul>
    ${pole ? '' : '<p class="note">Rejoins ou crée un pôle (Social) pour inviter des inscrits.</p>'}
    <p class="etat-compte" role="status" data-tn-etat-inscrits></p>`;
  const etatI = bloc.querySelector<HTMLElement>('[data-tn-etat-inscrits]')!;
  bloc.querySelectorAll<HTMLButtonElement>('[data-tn-ami]').forEach((b) => b.addEventListener('click', () => {
    const p = liste.find((x) => x.n === Number(b.dataset.tnAmi));
    if (!p?.idCoach) return;
    ajouterAmi(S.collection, p.idCoach, p.pseudo ?? p.nom);
    sauver(S.collection);
    void signalerAmitie(S.collection, p.idCoach).catch(() => false);
    b.outerHTML = '<span class="note">✓ Ami</span>';
  }));
  bloc.querySelectorAll<HTMLButtonElement>('[data-tn-pole]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    etatI.textContent = 'Invitation…';
    try {
      await actionClan('inviterInscrit', { tournoi: t.id, n: Number(b.dataset.tnPole) });
      b.outerHTML = '<span class="note">✓ Invité</span>';
      etatI.textContent = 'Invitation envoyée : il la verra dans Social › Pôle Espoir.';
    } catch (e) { etatI.textContent = (e as Error).message; b.disabled = false; }
  }));
}

function brancher(t: TournoiNoel, route: Route | null) {
  app.querySelector('[data-tn-voir-inscrits]')?.addEventListener('click', () => {
    const bloc = app.querySelector<HTMLElement>('[data-tn-inscrits]');
    if (bloc) void remplirInscrits(bloc, t);
  });
  app.querySelector('[data-tn-compte]')?.addEventListener('click', () => fenetreCompte(''));
  app.querySelector<HTMLButtonElement>('[data-tn-inscrire]')?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    b.disabled = true;
    etat('Inscription…');
    try {
      try { localStorage.removeItem('wbc-perso-public'); } catch { /* navigation privée */ } // carte publiée à jour tout de suite
      await publierMonPersonnage(S.collection);
      await inscrireNoel(S.collection.coach ? { pseudo: S.collection.coach, idCoach: S.collection.idCoach } : undefined);
      if (location.hash === '#tournoi-noel') ecranTournoiNoel();
    } catch (e) { etat((e as Error).message, true); b.disabled = false; }
  });
  app.querySelector<HTMLButtonElement>('[data-tn-recuperer]')?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    b.disabled = true;
    etat('Récupération…');
    try {
      await recupererNoel();
      await verifierPortefeuille(true); // la récompense arrive dans la collection (annonce habituelle)
      if (location.hash === '#tournoi-noel') ecranTournoiNoel();
    } catch (e) { etat((e as Error).message, true); b.disabled = false; }
  });
  app.querySelector('[data-tn-combattre]')?.addEventListener('click', () => { if (route?.prochain !== null && route && t.tableau) void commencerPuisLancer(t.tableau, route); });
  // Tournoi d'entraînement
  app.querySelector<HTMLButtonElement>('[data-tn-entrainer]')?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    b.disabled = true;
    b.textContent = 'Préparation du tableau…';
    const fiche = fichePersonnage(S.collection.personnage, S.collection.coach);
    if (!fiche) { b.textContent = 'Termine d\'abord ta carte Personnage'; return; }
    try {
      const autres = (await personnagesDuJour()).filter((x) => x.uid !== uid()).map((x) => ({ uid: x.uid, nom: x.fiche.no || 'Lutteur', fiche: x.fiche, grade: x.grade }));
      const tab = tableauEntrainement({ nom: fiche.no || 'Mon lutteur', fiche, grade: gradeDe(S.collection, ID_PERSONNAGE) }, autres, Math.floor(Math.random() * 2 ** 31));
      tab.entrants.forEach((e, i) => { enregistrerFiche(e.fiche, idEntrant(i), e.grade); });
      enregistre = ''; // le vrai tableau sera réenregistré à son tirage
      entr = { tab, rapports: {} };
    } catch { b.disabled = false; b.textContent = 'Réessayer'; return; }
    if (location.hash === '#tournoi-noel') ecranTournoiNoel();
  });
  app.querySelector('[data-tn-combattre-entr]')?.addEventListener('click', () => {
    const r = entr ? routeNoel(entr.tab, UID_MOI, entr.rapports) : null;
    if (entr && r && r.prochain !== null) lancerCombatNoel(entr.tab, r, true);
  });
  app.querySelector('[data-tn-arreter-entr]')?.addEventListener('click', () => { entr = null; ecranTournoiNoel(); });
}

// ---------- Combat ----------

let combat: { k: number; nom: string; entrainement: boolean } | null = null;
export const combatNoelEnCours = () => combat !== null;
export const etapeCombatNoel = () => (combat ? echap(combat.nom) : '');

// Vrai combat : le serveur note d'abord le début (un combat relancé sans rapport compte perdu).
async function commencerPuisLancer(tab: TableauNoel, route: Route) {
  const k = route.prochain!;
  try {
    const r = await commencerCombatNoel(k);
    if (r.perdu) { ecranTournoiNoel(); etat('Ce combat avait déjà été commencé sans être fini : il compte perdu. Ton prochain combat t\'attend.', true); return; }
  } catch (e) { etat((e as Error).message, true); return; }
  lancerCombatNoel(tab, route);
}

function lancerCombatNoel(tab: TableauNoel, route: Route, entrainement = false) {
  const k = route.prochain!;
  const m = route.t.matchs[k];
  const cartes = cartesTableau(tab);
  if (!cartes) return;
  const idMoi = route.t.lutteurs[0];
  const idLui = route.t.lutteurs[m.a === 0 ? m.b! : m.a!];
  if (location.hash) history.replaceState(null, '', location.pathname);
  S.mode = 'solo';
  S.HUMAIN = 0;
  S.ORDI = 1;
  S.bonusEnCours = null;
  S.partie = new Partie(idMoi, idLui, graineCombat(tab, k), TOURNOI_NOEL.niveau, cartes.get(idMoi)!, [], false, cartes.get(idLui)!);
  S.tours = [];
  S.scoresPeriodes = [];
  S.enAttente = false;
  S.endurancesAvant = null;
  S.recompenseDonnee = true;
  S.tuto = false;
  S.enTournoi = k;
  S.interclubEnCours = false;
  combat = { k, nom: nomMatch(route, m), entrainement };
  if (!entrainement) noterDuelEnCours(k);
  demarrer(false);
}

// Fin d'un combat du Tournoi de Noël (appelée par finCombatTournoi) : les choix partent au serveur, qui rejoue.
export function finCombatNoel(abandon: boolean) {
  const c = combat;
  combat = null;
  S.enTournoi = null;
  if (!S.partie || !c) { location.hash = '#tournoi-noel'; return; }
  const e = S.partie.etat;
  const gagne = !abandon && e.vainqueur === S.HUMAIN;
  if (!abandon) sonFin(`tournoi-noel-${S.partie.debut}`, gagne, e.finPar === 'tombe');
  const tours: Rapport = abandon ? [] : S.partie.rapport().tours.map((x) => ({ h: x.h, ...(x.f ? { f: x.f } : {}) }));
  if (c.entrainement) { if (entr) entr.rapports[String(c.k)] = tours; } else void noterCombat(c.k, tours);
  const detail = abandon ? 'par abandon' : e.finPar === 'tombe' ? 'par tombé'
    : `${Math.max(e.joueurs[0].periodesGagnees, e.joueurs[1].periodesGagnees)} périodes à ${Math.min(e.joueurs[0].periodesGagnees, e.joueurs[1].periodesGagnees)}`;
  const lutteur = e.joueurs[gagne ? S.HUMAIN : S.ORDI].def;
  const anciens = S.tours.slice().reverse().map((x) => htmlTourAncien(x, e)).join('');
  S.partie = null;
  app.innerHTML = `
    <main class="fin">
      <section class="verdict ${gagne ? 'rouge' : 'bleu'}">
        <div class="rayons" aria-hidden="true"></div>
        <div class="verdict-portrait">${portrait(lutteur)}</div>
        <h1 class="onomato ${gagne ? 'rouge' : 'bleu'}">${gagne ? 'VICTOIRE !' : 'DÉFAITE…'}</h1>
        <p>${echap(lutteur.nom)} gagne ${detail}.</p>
        <p class="hist">${echap(c.nom)} · ${c.entrainement ? 'Entraînement' : 'Tournoi de Noël'}</p>
      </section>
      <div class="fin-boutons"><a class="principal lien-bouton" href="#tournoi-noel">${c.entrainement ? 'Voir l\'entraînement' : 'Voir le tournoi'}</a></div>
      ${anciens ? `<section class="journal"><h2>Le combat tour par tour</h2>${anciens}</section>` : ''}
    </main>`;
  window.scrollTo(0, 0);
}

// ---------- Administrateur ----------

// Prochain samedi 10 h et dimanche 20 h (heure de France), pour pré-remplir le formulaire.
function prochaineDate(jour: number, heure: number): string {
  const d = new Date(maintenant());
  for (let i = 0; i < 8; i++) {
    const x = new Date(d.getTime() + i * 86_400_000);
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(x).map((p) => [p.type, p.value]));
    if (['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday) === jour && i > 0) return `${parts.year}-${parts.month}-${parts.day}T${String(heure).padStart(2, '0')}:00`;
  }
  return '';
}
// Une date du formulaire (heure de France) en date ISO.
export function heureFranceVersIso(local: string): string {
  const approx = new Date(`${local}:00Z`);
  if (Number.isNaN(approx.getTime())) return '';
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(approx).map((x) => [x.type, Number(x.value)]));
  const ecart = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - approx.getTime();
  return new Date(approx.getTime() - ecart).toISOString();
}

export const blocAdminTournoi = () => `
  <section class="bloc admin-credit admin-tournoi">
    <h2>🏆 Administration : tournoi en ligne</h2>
    <p class="note">Les joueurs inscrivent leur carte Personnage ; le tableau est tiré à la fin des inscriptions. Heures de France.</p>
    <div data-tn-admin-liste><p class="note">Chargement…</p></div>
    <form class="form-compte" data-tn-admin novalidate>
      <label>Titre<input type="text" name="titre" maxlength="60" value="Tournoi de Noël"></label>
      <label>Ouverture des inscriptions<input type="datetime-local" name="ouverture"></label>
      <label>Fin des inscriptions<input type="datetime-local" name="finInscriptions" value="${prochaineDate(6, 10)}"></label>
      <label>Fin des combats<input type="datetime-local" name="finCombats" value="${prochaineDate(0, 20)}"></label>
      <button class="principal" type="submit">Créer le tournoi</button>
      <p class="etat-compte" role="status"></p>
    </form>
  </section>`;

export function brancherAdminTournoi(racine: ParentNode) {
  const f = racine.querySelector<HTMLFormElement>('[data-tn-admin]');
  const liste = racine.querySelector<HTMLElement>('[data-tn-admin-liste]');
  if (!f || !liste) return;
  const ouverture = f.elements.namedItem('ouverture') as HTMLInputElement;
  const maintenantFr = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(maintenant())).map((p) => [p.type, p.value]));
  ouverture.value = `${maintenantFr.year}-${maintenantFr.month}-${maintenantFr.day}T${maintenantFr.hour}:${maintenantFr.minute}`;
  const afficher = async () => {
    await lireTournoiNoel(true);
    const t = tournoiNoel();
    if (!t) { liste.innerHTML = '<p class="note">Aucun tournoi en cours.</p>'; return; }
    let noms = '';
    try { noms = (await inscritsNoel(t.id)).inscrits.map((x) => `${echap(x.nom)}${x.fini ? ` (${x.place ? place(x.place) : 'fini'})` : ''}`).join(', '); } catch { /* liste indisponible */ }
    liste.innerHTML = `<div class="evt-ligne"><b>${echap(t.titre)}</b> · ${phaseActuelle()} · ${t.nbInscrits} inscrit${t.nbInscrits > 1 ? 's' : ''}${t.arrete ? ' · arrêté' : ` <button class="lien" type="button" data-tn-arreter>Arrêter</button>`}</div>${noms ? `<p class="note">${noms}</p>` : ''}`;
    liste.querySelector('[data-tn-arreter]')?.addEventListener('click', async () => {
      if (!confirm('Arrêter ce tournoi ? Les joueurs classés pourront récupérer leur récompense.')) return;
      await arreterTournoiNoel(t.id).catch(() => undefined);
      await afficher();
    });
  };
  void afficher();
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const val = (n: string) => heureFranceVersIso((f.elements.namedItem(n) as HTMLInputElement).value);
    const etatF = f.querySelector<HTMLElement>('.etat-compte')!;
    const titre = (f.elements.namedItem('titre') as HTMLInputElement).value.trim();
    etatF.textContent = 'Création…';
    try {
      await creerTournoiNoel({ titre, ouverture: val('ouverture'), finInscriptions: val('finInscriptions'), finCombats: val('finCombats') });
      etatF.textContent = '✓ Tournoi créé : la bannière apparaît sur l\'accueil des joueurs.';
      await afficher();
    } catch (e) { etatF.textContent = (e as Error).message; }
  });
}

