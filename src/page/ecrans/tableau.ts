// Écran du tableau de bord des abandons (point 18, 28/11/2026) : adresse #tableau, lisible seulement
// par un administrateur (document admins/<identifiant> dans Firebase). Sinon, l'écran explique comment
// s'ajouter, avec l'identifiant du compte connecté.
// Photos des joueurs (étape 2, 30/11/2026) : en haut, les photos en attente, à accepter ou refuser.
// Depuis le 02/12/2026 : chaque photo se télécharge telle qu'envoyée ; l'administrateur la transforme en
// illustration (ChatGPT, style Noël) et dépose l'image stylisée, la seule visible chez les joueurs. Les photos
// déjà acceptées sont listées aussi, pour leur déposer une image stylisée.

import { ouvrirFicheJoueur } from './fiche-joueur';
import { ETAPES } from '../histoire';
import { nomObjet } from '../objets';
import { EVENEMENTS_MARQUES, MARQUES_PARTENAIRES, analyserMarques, type BilanMarque } from '../stats-marques';
import { PasAdmin, analyser, lireFiches, type Tableau } from '../tableau';
import { S, app, echap, enTete } from './commun';
import { icone } from './icones';
import { lireEnLigne, lireVisites, resumeVisites, type JourVisites } from '../visites';
import { CARTES_NOEL, EVENEMENT_BEACH, EVENEMENT_NEMEA, EVENEMENT_NOEL, REGLES } from '../../moteur';
import { changerLienInstagram, lireLiensInstagram } from '../instagram';
import { ANNONCES_BOUTON, ANNONCES_DATEES, imageAnnonce } from '../annonces-chat';
import { actionChat } from '../chat-general';
import { jourParis } from '../phrases-chargement';
import { maintenant } from '../heure';
import { idCarteCreateur, lireCreateursActifs } from '../createurs';
import { boutiqueNoelOuverte, changerBoutiqueNoel } from '../noel-en-ligne';
import { chargerFinBeach, changerFinBeach } from '../beach-en-ligne';
import { FIN_PREVUE, IDS_EVENEMENTS_DATES, NOM_EVENEMENT, chargerFinsEvenements, changerFinEvenement, finChoisie, finsActuelles, type IdEvenementDate } from '../dates-evenements';
import { adminConnu, verifierAdmin, filtrerJoueurs, lireAlertesParfaites, lireJoueursAvecCompte, PARFAITES_ALERTE, type JoueurCompte } from '../admin';
import { remplirPublication } from './publication';

// Bouton « Tableau de bord » sur l'accueil, seulement pour un administrateur (30/11/2026), avec le
// nombre de photos en attente.
export const boutonAdmin = () => (adminConnu() ? '<a class="tb-lien-admin marge" href="#tableau">Tableau de bord <span class="tb-pastille" hidden></span></a>' : '');
export function brancherBoutonAdmin(racine: ParentNode) {
  const pastille = racine.querySelector<HTMLElement>('.tb-pastille');
  if (pastille) void lirePhotosEnAttente().then((l) => { if (l.length && pastille.isConnected) { pastille.textContent = `${l.length} photo${l.length > 1 ? 's' : ''}`; pastille.hidden = false; } }).catch(() => {});
}
import { MOTIFS_REFUS, PasAdminPhotos, accepterPhoto, adresseImage, deposerStylisee, lirePhotosAdmin, lirePhotosEnAttente, nomFichierPhoto, refuserPhoto, type ImageStylisee, type PhotoAVerifier } from '../photos';
import { autoriserCarte } from '../cartes-joueurs';
import { preparerPleine } from '../photos-image';
import { lireComptesClasses } from '../combats-classes';
import { compterSujets, deciderPourJarvis, deLAdmin, lireSignalements, nomSujet, nomTheme, suivreSignalement, texteCopiePourClaude, type SignalementVu } from '../signalements-admin';
import { sessionActuelle } from '../firebase';
import { remplirQuestionsJarvis } from './questions-jarvis';
import { bilanCadeaux } from '../evenements-en-ligne';
import { allerAuBlocTournoi } from './profil';
import { LUTTEURS } from '../../moteur';
import { faceCarte } from '../carte';
import { PHOTOS_CARTES } from '../portrait';
import { photoDe } from '../photos-cartes';
import { fermerFenetre, ouvrirFenetre } from './combat';

// ---------- Joueurs avec un compte (30/11/2026) ----------

const dateJour = (ms: number) => (ms ? new Date(ms).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
function remplirJoueurs(zone: HTMLElement, joueurs: JoueurCompte[], recherche = '') {
  const l = filtrerJoueurs(joueurs, recherche);
  zone.innerHTML = `<section class="bloc tb-bloc"><h2>Joueurs avec un compte <small>${joueurs.length}</small></h2>
    <p class="note">Pseudos des joueurs qui ont créé un compte (sauvegarde en ligne), les plus récemment actifs d'abord. Les joueurs sans compte n'apparaissent pas. Touche un pseudo pour ouvrir sa fiche et lui offrir un cadeau.</p>
    <input class="tb-recherche" type="search" placeholder="Chercher un pseudo" value="${echap(recherche)}" aria-label="Chercher un pseudo">
    ${l.length ? `<table class="tb-joueurs"><thead><tr><th>Pseudo</th><th>Cartes</th><th>Victoires</th><th>Histoire</th><th>Vu le</th></tr></thead>
      <tbody>${l.slice(0, 500).map((j) => `<tr><td><button class="lien" data-fiche-joueur="${echap(j.uid)}" data-pseudo="${echap(j.pseudo)}">${echap(j.pseudo || 'Sans pseudo')}</button></td><td>${j.cartes}</td><td>${j.victoires}</td><td>${j.etape}</td><td>${dateJour(j.maj)}</td></tr>`).join('')}</tbody></table>${l.length > 500 ? `<p class="note">… et ${l.length - 500} autres : précise la recherche.</p>` : ''}`
      : '<p class="note">Aucun joueur trouvé.</p>'}</section>`;
  zone.querySelectorAll<HTMLButtonElement>('[data-fiche-joueur]').forEach((b) => b.addEventListener('click', () => void ouvrirFicheJoueur(b.dataset.ficheJoueur!, b.dataset.pseudo ?? '')));
  const champ = zone.querySelector<HTMLInputElement>('.tb-recherche')!;
  champ.addEventListener('input', () => {
    const pos = champ.selectionStart;
    remplirJoueurs(zone, joueurs, champ.value);
    const n = zone.querySelector<HTMLInputElement>('.tb-recherche')!;
    n.focus(); n.setSelectionRange(pos, pos);
  });
}

// ---------- Visites (02/12/2026) : mesure d'audience anonyme, avec ou sans compte ----------

const jourCourt = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
function remplirVisites(zone: HTMLElement, parJour: JourVisites[], total: number) {
  const r = resumeVisites(parJour);
  const quinze = parJour.slice(-14);
  const max = Math.max(1, ...quinze.map((x) => x.visiteurs));
  const chiffre = (titre: string, n: number, plus: string) => `<div class="tb-chiffre"><small>${titre}</small><b>${n}</b><small>${plus}</small></div>`;
  zone.innerHTML = `<section class="bloc tb-bloc"><h2>Visites <small>${total} appareils depuis le début</small></h2>
    <p class="note">Tous les visiteurs, avec ou sans compte : un appareil compte une fois par jour (jour en heure UTC). Nouveaux = appareils venus pour la première fois.</p>
    <div class="tb-chiffres">
      ${chiffre('Aujourd\'hui', r.aujourdhui.visiteurs, `dont ${r.aujourdhui.nouveaux} nouveaux`)}
      ${chiffre('Hier', r.hier.visiteurs, `dont ${r.hier.nouveaux} nouveaux`)}
      ${chiffre('7 jours', r.semaine.visites, `${r.semaine.nouveaux} nouveaux`)}
      ${chiffre('30 jours', r.mois.visites, `${r.mois.nouveaux} nouveaux`)}
    </div>
    <div class="tb-courbe" role="img" aria-label="Visiteurs des 14 derniers jours">${quinze.map((x) => `<div class="tb-jour" title="${jourCourt(x.jour)} : ${x.visiteurs} visiteurs, ${x.nouveaux} nouveaux"><span class="tb-val">${x.visiteurs || ''}</span><i style="height:${Math.round((x.visiteurs / max) * 100)}%"><em style="height:${x.visiteurs ? Math.round((x.nouveaux / x.visiteurs) * 100) : 0}%"></em></i><small>${jourCourt(x.jour).replace(' ', '<br>')}</small></div>`).join('')}</div>
    <p class="note"><span class="tb-legende tb-l-anciens"></span> déjà venus · <span class="tb-legende tb-l-nouveaux"></span> nouveaux</p></section>`;
}

// Joueurs en ligne (02/12/2026) : actifs ces dernières minutes, dont en combat en ligne. « Actualiser ».
function remplirEnLigne(zone: HTMLElement) {
  zone.innerHTML = '<section class="bloc tb-bloc"><h2>En ligne maintenant</h2><p class="note">Chargement…</p></section>';
  void lireEnLigne().then((e) => {
    if (!zone.isConnected) return;
    const heure = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    zone.innerHTML = `<section class="bloc tb-bloc"><h2>En ligne maintenant</h2>
      <div class="tb-chiffres">
        <div class="tb-chiffre"><small>Joueurs dans le jeu</small><b>${e.joueurs}</b><small>actifs ces ${REGLES.presence.actifMin} dernières minutes</small></div>
        <div class="tb-chiffre"><small>En combat en ligne</small><b>${e.enCombat}</b><small>classé ou entre amis</small></div>
      </div>
      <p class="note">Mis à jour à ${heure}. Avec ou sans compte ; un appareil compte une fois.</p>
      <button class="secondaire" data-actualiser-en-ligne>Actualiser</button></section>`;
    zone.querySelector('[data-actualiser-en-ligne]')!.addEventListener('click', () => remplirEnLigne(zone));
  }).catch(() => { if (zone.isConnected) zone.innerHTML = ''; });
}

// Championnat par équipe (0.70.2, faille T4) : joueurs qui gagnent 5/5 plusieurs rencontres de suite.
function remplirAlertes(zone: HTMLElement, joueurs: JoueurCompte[]) {
  void lireAlertesParfaites().then((l) => {
    if (!zone.isConnected || !l.length) return; // rien à signaler : pas de bloc
    const pseudo = (uid: string) => joueurs.find((j) => j.uid === uid)?.pseudo || `${uid.slice(0, 6)}…`;
    zone.innerHTML = `<section class="bloc tb-bloc"><h2>Championnat : 5/5 répétés <small>${l.length}</small></h2>
      <p class="note">Rencontres gagnées 5 duels sur 5, ${PARFAITES_ALERTE} fois de suite ou plus. Peut-être un très bon joueur, peut-être une suite de coups calculée d'avance : à surveiller.</p>
      <ul>${l.map((a) => `<li><b>${echap(pseudo(a.uid))}</b> : ${a.deSuite} de suite (${a.total} en tout)${a.derniere ? `, dernière le ${new Date(a.derniere).toLocaleDateString('fr-FR')}` : ''}</li>`).join('')}</ul></section>`;
  }).catch(() => { /* règles pas encore en ligne : rien à montrer */ });
}

// Combats en ligne classés (Corentin, 02/12/2026) : lancés (dont joueur contre joueur), terminés.
function remplirClasses(zone: HTMLElement) {
  zone.innerHTML = '<section class="bloc tb-bloc"><h2>Combats en ligne classés</h2><p class="note">Chargement…</p></section>';
  void lireComptesClasses().then((c) => {
    if (!zone.isConnected) return;
    const pc = (a: number, b: number) => (b ? ` (${Math.round((a / b) * 100)} %)` : '');
    zone.innerHTML = `<section class="bloc tb-bloc"><h2>Combats en ligne classés</h2>
      <div class="tb-chiffres">
        <div class="tb-chiffre"><small>Lancés au total</small><b>${c.lances}</b><small>joueur ou ordinateur</small></div>
        <div class="tb-chiffre"><small>Joueur contre joueur</small><b>${c.joueurs}</b><small>adversaire trouvé${pc(c.joueurs, c.lances)}</small></div>
        <div class="tb-chiffre"><small>Terminés</small><b>${c.termines}</b><small>dont ${c.abandons} par abandon${pc(c.termines, c.lances)}</small></div>
      </div>
      <p class="note">Contre l'ordinateur (personne trouvé) : ${c.ordinateur}. Un combat entre deux joueurs compte une fois. Compté depuis la version 0.68.0 ; un combat quitté sans fin (jeu fermé, réseau coupé) est lancé mais pas terminé.</p>
      <button class="secondaire" data-actualiser-classes>Actualiser</button></section>`;
    zone.querySelector('[data-actualiser-classes]')!.addEventListener('click', () => remplirClasses(zone));
  }).catch(() => { if (zone.isConnected) zone.innerHTML = '<section class="bloc tb-bloc"><h2>Combats en ligne classés</h2><p class="note">Lecture impossible pour le moment (règles Firebase pas encore en ligne ?).</p></section>'; });
}

// Événement de Noël (02/12/2026) : ouvrir ou fermer la boutique de Noël pour tous les joueurs.
function remplirNoel(zone: HTMLElement) {
  void boutiqueNoelOuverte(true).then((ouverte) => {
    if (!zone.isConnected) return;
    zone.innerHTML = `<section class="bloc tb-bloc"><h2>Boutique de Noël <small>${ouverte ? 'ouverte' : 'fermée'}</small></h2>
      <p class="note">Quand elle est ouverte (et pendant l'événement, du ${EVENEMENT_NOEL.debut} au ${EVENEMENT_NOEL.fin}), la Boutique propose un style Noël (${EVENEMENT_NOEL.prixStyle} pièces) et une carte de la série Noël (${EVENEMENT_NOEL.prixCarte} pièces). Fermée, elle n'apparaît pas.</p>
      <button class="${ouverte ? 'secondaire' : 'principal'}" data-boutique-noel>${ouverte ? 'Fermer la boutique de Noël' : 'Ouvrir la boutique de Noël'}</button>
      <p class="note tb-noel-msg" role="status"></p></section>`;
    zone.querySelector<HTMLButtonElement>('[data-boutique-noel]')!.addEventListener('click', (ev) => {
      (ev.currentTarget as HTMLButtonElement).disabled = true;
      changerBoutiqueNoel(!ouverte).then(() => remplirNoel(zone)).catch((e) => { zone.querySelector('.tb-noel-msg')!.textContent = (e as Error).message; });
    });
  });
}

// Événement Beach Wrestling Summer (07/12/2026) : pas de date de fin fixe. L'administrateur le termine tout de suite,
// choisit son dernier jour (terminer plus tard ou prolonger, Corentin 08/12/2026), ou le laisse sans date de fin.
// Stocké : `fin` = premier jour où l'événement est fini (src/page/beach.ts) ; affiché : le dernier jour (la veille).
const decalerJour = (jour: string, n: number) => new Date(Date.parse(`${jour}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const jourLisible = (jour: string) => new Date(`${jour}T12:00:00Z`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
function remplirBeach(zone: HTMLElement) {
  void chargerFinBeach().then((fin) => {
    if (!zone.isConnected) return;
    const jour = jourParis(maintenant());
    const avant = jour < EVENEMENT_BEACH.debut;
    const fini = !!fin && jour >= fin;
    const dernier = fin ? decalerJour(fin, -1) : '';
    const etat = fini ? `terminé (dernier jour : ${dernier})` : fin ? `${avant ? `commence le ${EVENEMENT_BEACH.debut}, ` : 'en cours, '}dernier jour le ${dernier}` : avant ? `commence le ${EVENEMENT_BEACH.debut}, sans date de fin` : 'en cours, sans date de fin';
    const minDernier = jour < EVENEMENT_BEACH.debut ? EVENEMENT_BEACH.debut : jour;
    zone.innerHTML = `<section class="bloc tb-bloc tb-beach"><h2>Événement Beach <small>${etat}</small></h2>
      <p class="note">Beach Wrestling Summer commence le ${EVENEMENT_BEACH.debut}. Tu choisis ici quand il s'arrête : tout de suite, à une date (pour le terminer plus tard ou le prolonger), ou jamais tant que tu ne le décides pas. Terminé : plus de cartes Beach dans les boosters, plus de boosters Beach à la Boutique, plus de quêtes ; les cartes gagnées restent aux joueurs.</p>
      <label class="tb-beach-date">Dernier jour de l'événement <input type="date" data-dernier-beach min="${minDernier}" value="${dernier && dernier >= minDernier ? dernier : ''}"></label>
      <div class="tb-beach-boutons">
        <button class="principal" data-date-beach>Enregistrer ce dernier jour</button>
        ${fin ? '<button class="secondaire" data-sans-fin-beach>Sans date de fin (prolonger)</button>' : ''}
        ${fini ? '' : '<button class="secondaire" data-fin-beach>Terminer aujourd\'hui</button>'}
      </div>
      <p class="note tb-beach-msg" role="status"></p></section>`;
    const msg = zone.querySelector<HTMLElement>('.tb-beach-msg')!;
    const changer = (nouvelle: string | null, bouton: HTMLButtonElement) => {
      bouton.disabled = true;
      changerFinBeach(nouvelle).then(() => remplirBeach(zone)).catch((e) => { bouton.disabled = false; msg.textContent = (e as Error).message; });
    };
    zone.querySelector<HTMLButtonElement>('[data-date-beach]')!.addEventListener('click', (ev) => {
      const choisi = zone.querySelector<HTMLInputElement>('[data-dernier-beach]')!.value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(choisi) || choisi < minDernier) { msg.textContent = `Choisis un dernier jour à partir du ${minDernier}.`; return; }
      if (!confirm(`L'événement Beach s'arrêtera après le ${jourLisible(choisi)}, pour tous les joueurs. D'accord ?`)) return;
      changer(decalerJour(choisi, 1), ev.currentTarget as HTMLButtonElement);
    });
    zone.querySelector<HTMLButtonElement>('[data-sans-fin-beach]')?.addEventListener('click', (ev) => changer(null, ev.currentTarget as HTMLButtonElement));
    zone.querySelector<HTMLButtonElement>('[data-fin-beach]')?.addEventListener('click', (ev) => {
      if (!confirm('Terminer l\'événement Beach pour tous les joueurs, à partir d\'aujourd\'hui ?')) return;
      changer(jour, ev.currentTarget as HTMLButtonElement);
    });
  });
}

// Dates de fin des autres événements (Corentin, 08/12/2026) : choisir le dernier jour de Noël ou de Nemea (terminer plus
// tôt ou prolonger), ou revenir à la date prévue. src/page/dates-evenements.ts, Firestore reglages/evenements.
function remplirDatesEvenements(zone: HTMLElement) {
  void chargerFinsEvenements().then(() => {
    if (!zone.isConnected) return;
    const jour = jourParis(maintenant());
    const fins = finsActuelles();
    const debut: Record<IdEvenementDate, string> = { noel: EVENEMENT_NOEL.debut, nemea: EVENEMENT_NEMEA.debut };
    const ligne = (id: IdEvenementDate) => {
      const fin = fins[id];
      const etat = jour > fin ? 'terminé' : jour < debut[id] ? `commence le ${debut[id]}` : 'en cours';
      const choisie = finChoisie(id);
      return `<div class="tb-evt" data-evt="${id}"><h3>${NOM_EVENEMENT[id]} <small>${etat} · du ${debut[id]} au ${fin}${choisie ? ` (prévu : ${FIN_PREVUE[id]})` : ''}</small></h3>
        <label class="tb-beach-date">Dernier jour <input type="date" data-dernier-evt min="${debut[id]}" value="${fin}"></label>
        <div class="tb-beach-boutons">
          <button class="principal" data-date-evt>Enregistrer ce dernier jour</button>
          ${choisie ? `<button class="secondaire" data-prevue-evt>Revenir à la date prévue (${FIN_PREVUE[id]})</button>` : ''}
          ${jour >= debut[id] && jour <= fin ? '<button class="secondaire" data-fin-evt>Terminer aujourd\'hui</button>' : ''}
        </div><p class="note tb-evt-msg" role="status"></p></div>`;
    };
    zone.innerHTML = `<section class="bloc tb-bloc tb-dates"><h2>Dates de fin des événements</h2>
      <p class="note">Pour chaque événement, choisis son dernier jour : plus tard pour le prolonger, plus tôt pour le terminer. Tous les joueurs suivent la nouvelle date (boutique, boosters, quêtes, annonces). L'événement Beach a son propre bloc juste en dessous.</p>
      ${IDS_EVENEMENTS_DATES.map(ligne).join('')}</section>`;
    zone.querySelectorAll<HTMLElement>('[data-evt]').forEach((el) => {
      const id = el.dataset.evt as IdEvenementDate;
      const msg = el.querySelector<HTMLElement>('.tb-evt-msg')!;
      const changer = (dernier: string | null, bouton: HTMLButtonElement) => {
        bouton.disabled = true;
        changerFinEvenement(id, dernier).then(() => remplirDatesEvenements(zone)).catch((e) => { bouton.disabled = false; msg.textContent = (e as Error).message; });
      };
      el.querySelector<HTMLButtonElement>('[data-date-evt]')!.addEventListener('click', (ev) => {
        const choisi = el.querySelector<HTMLInputElement>('[data-dernier-evt]')!.value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(choisi) || choisi < debut[id]) { msg.textContent = `Choisis un dernier jour à partir du ${debut[id]}.`; return; }
        if (!confirm(`L'événement ${NOM_EVENEMENT[id]} s'arrêtera après le ${jourLisible(choisi)}, pour tous les joueurs. D'accord ?`)) return;
        changer(choisi === FIN_PREVUE[id] ? null : choisi, ev.currentTarget as HTMLButtonElement);
      });
      el.querySelector<HTMLButtonElement>('[data-prevue-evt]')?.addEventListener('click', (ev) => changer(null, ev.currentTarget as HTMLButtonElement));
      el.querySelector<HTMLButtonElement>('[data-fin-evt]')?.addEventListener('click', (ev) => {
        if (!confirm(`Terminer l'événement ${NOM_EVENEMENT[id]} pour tous les joueurs ? Aujourd'hui sera son dernier jour.`)) return;
        changer(jour, ev.currentTarget as HTMLButtonElement);
      });
    });
  });
}

// ---------- Instagram des cartes de personnes réelles (03/12/2026) ----------

function remplirInstagramAdmin(zone: HTMLElement, choisie = '') {
  void Promise.all([lireLiensInstagram(true), lireCreateursActifs().catch(() => [])]).then(([liens, createurs]) => {
    if (!zone.isConnected) return;
    const cartes = [...CARTES_NOEL.map((c) => ({ id: c.id, nom: `${c.nom} (Noël)` })),
      ...createurs.map((cr) => ({ id: idCarteCreateur(cr.code), nom: `${cr.nom} (Créateur)` }))];
    const id = cartes.some((c) => c.id === choisie) ? choisie : cartes[0]?.id ?? '';
    const options = cartes.map((c) => `<option value="${c.id}"${c.id === id ? ' selected' : ''}>${echap(c.nom)}${liens[c.id] ? ' · 📸' : ''}</option>`).join('');
    const avec = cartes.filter((c) => liens[c.id]).length;
    zone.innerHTML = `<section class="bloc tb-bloc"><h2>Instagram des cartes <small>${avec} lien${avec > 1 ? 's' : ''}</small></h2>
      <p class="note">Cartes de personnes réelles (série Noël et Créateurs). Avec un lien, la fiche de la carte dans la Collection montre un bouton « Voir son Instagram ». Sans lien, pas de bouton.</p>
      <label class="note">Carte <select data-ig-carte>${options}</select></label>
      <label class="note">Lien <input type="url" data-ig-lien placeholder="https://www.instagram.com/pseudo" value="${echap(liens[id] ?? '')}"></label>
      <div class="fin-boutons"><button class="principal" data-ig-enregistrer>Enregistrer</button>${liens[id] ? '<button class="secondaire" data-ig-retirer>Retirer le lien</button>' : ''}</div>
      <p class="note tb-ig-msg" role="status"></p></section>`;
    const msg = zone.querySelector<HTMLElement>('.tb-ig-msg')!;
    const carte = () => zone.querySelector<HTMLSelectElement>('[data-ig-carte]')!.value;
    zone.querySelector('[data-ig-carte]')!.addEventListener('change', () => remplirInstagramAdmin(zone, carte()));
    const changer = (lien: string | null) => {
      zone.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      const c = carte();
      changerLienInstagram(c, lien).then(() => remplirInstagramAdmin(zone, c)).catch((e) => {
        msg.textContent = (e as Error).message;
        zone.querySelectorAll('button').forEach((b) => { b.disabled = false; });
      });
    };
    zone.querySelector('[data-ig-enregistrer]')!.addEventListener('click', () => changer(zone.querySelector<HTMLInputElement>('[data-ig-lien]')!.value));
    zone.querySelector('[data-ig-retirer]')?.addEventListener('click', () => changer(null));
  });
}

// ---------- Annonces de JARVIS dans le chat général (04/12/2026) ----------
// Les publications Instagram du Kit communication : Corentin choisit la date et l'heure (heure de son téléphone),
// le serveur la fait annoncer par JARVIS à ce moment-là, avec son image. Ou tout de suite. Les publications
// datées (calendrier et cadeau de l'Avent) partent toutes seules.

type EtatAnnonces = { programmees: Record<string, number>; parues: Record<string, number> };
const dateAnnonce = (ms: number) => new Date(ms).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
// Valeur d'un champ date et heure (heure du téléphone) : AAAA-MM-JJTHH:MM.
const valeurChamp = (ms: number) => { const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000); return d.toISOString().slice(0, 16); };

function remplirAnnoncesChat(zone: HTMLElement, choisie = '', etat?: EtatAnnonces, message = '') {
  if (!etat) {
    zone.innerHTML = '<section class="bloc tb-bloc"><h2>📣 Annonces de JARVIS dans le chat</h2><p class="note">Chargement…</p></section>';
    actionChat<EtatAnnonces & { ok: boolean }>({ action: 'programmees' })
      .then((e) => { if (zone.isConnected) remplirAnnoncesChat(zone, choisie, e, message); })
      .catch((e) => { zone.innerHTML = `<section class="bloc tb-bloc"><h2>📣 Annonces de JARVIS dans le chat</h2><p class="erreur">${echap((e as Error).message)}</p></section>`; });
    return;
  }
  const a = ANNONCES_BOUTON.find((x) => x.id === choisie) ?? ANNONCES_BOUTON[0];
  const jour = jourParis(Date.now());
  const prochaine = ANNONCES_DATEES.find((x) => (x.jour ?? '') >= jour && !etat.parues[x.id]);
  const marque = (id: string) => (etat.parues[id] ? ' · ✓ parue' : etat.programmees[id] ? ` · 📅 ${dateAnnonce(etat.programmees[id])}` : '');
  const options = ANNONCES_BOUTON.map((x) => `<option value="${x.id}"${x.id === a.id ? ' selected' : ''}>${echap(x.titre)}${marque(x.id)}</option>`).join('');
  const prog = etat.programmees[a.id];
  const parue = etat.parues[a.id];
  const avenir = Object.entries(etat.programmees).sort((x, y) => x[1] - y[1]).map(([id, q]) => `<li>${dateAnnonce(q)} : ${echap(ANNONCES_BOUTON.find((x) => x.id === id)?.titre ?? id)}</li>`).join('');
  zone.innerHTML = `<section class="bloc tb-bloc"><h2>📣 Annonces de JARVIS dans le chat</h2>
    <p class="note">Choisis une publication Instagram et le moment où JARVIS l'annonce dans le chat général, avec son image (heure de ton téléphone). Les 3 dernières annonces restent épinglées en haut, 5 jours au plus. Calendrier de l'Avent (18 h) et cadeau de l'Avent (6 h, heure de France) : envoyés tout seuls.${prochaine ? ` Prochaine automatique : ${echap(prochaine.titre)}, le ${echap(prochaine.jour ?? '')} à ${prochaine.heure} h.` : ''}</p>
    ${avenir ? `<p class="note"><b>Programmées :</b></p><ul class="note">${avenir}</ul>` : ''}
    <label class="note">Publication <select data-ac-choix>${options}</select></label>
    <div class="tb-annonce"><img class="cg-image" src="${imageAnnonce(a)}" alt="" loading="lazy" width="640" height="800"><p>${echap(a.texte)}</p>${a.bouton ? `<p class="note">Bouton : « ${echap(a.bouton)} »</p>` : ''}</div>
    <p class="note"><b>${parue ? `✓ Parue le ${dateAnnonce(parue)} (supprime son message dans le chat pour la republier).` : prog ? `📅 Programmée : ${dateAnnonce(prog)}.` : 'Pas encore programmée.'}</b></p>
    ${parue ? '' : `<label class="note">Date et heure <input type="datetime-local" data-ac-quand value="${valeurChamp(prog ?? Date.now() + 3_600_000)}"></label>
    <div class="fin-boutons"><button class="principal" data-ac-programmer>${prog ? 'Changer la date' : 'Programmer'}</button>${prog ? '<button class="secondaire" data-ac-annuler>Annuler</button>' : ''}<button class="secondaire" data-ac-maintenant>Annoncer maintenant</button></div>`}
    <p class="note tb-ac-msg" role="status">${echap(message)}</p></section>`;
  zone.querySelector<HTMLSelectElement>('[data-ac-choix]')!.addEventListener('change', (e) => remplirAnnoncesChat(zone, (e.target as HTMLSelectElement).value, etat));
  const msg = zone.querySelector<HTMLElement>('.tb-ac-msg')!;
  const agir = async (data: Record<string, unknown>, ok: string) => {
    zone.querySelectorAll('button').forEach((x) => { x.disabled = true; });
    try { await actionChat({ annonce: a.id, ...data }); remplirAnnoncesChat(zone, a.id, undefined, ok); }
    catch (e) { msg.textContent = (e as Error).message; zone.querySelectorAll('button').forEach((x) => { x.disabled = false; }); }
  };
  zone.querySelector('[data-ac-programmer]')?.addEventListener('click', () => {
    const v = zone.querySelector<HTMLInputElement>('[data-ac-quand]')!.value;
    const quand = v ? new Date(v).getTime() : NaN;
    if (!Number.isFinite(quand)) { msg.textContent = 'Choisis une date et une heure.'; return; }
    void agir({ action: 'programmer', quand }, `C'est programmé : JARVIS l'annoncera le ${dateAnnonce(quand)}.`);
  });
  zone.querySelector('[data-ac-annuler]')?.addEventListener('click', () => void agir({ action: 'programmer', quand: null }, 'Programmation annulée.'));
  const b = zone.querySelector<HTMLButtonElement>('[data-ac-maintenant]');
  b?.addEventListener('click', () => {
    if (!b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Toucher encore pour publier'; return; }
    void agir({ action: 'annonce' }, 'C\'est publié : JARVIS l\'a annoncée dans le chat général.');
  });
}

// ---------- Photos à vérifier ----------

const dateCourte = (ms: number) => (ms ? new Date(ms).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const base64VersBlob = (b64: string, type: string) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) as BlobPart], { type });

function fichePhoto(p: PhotoAVerifier, i: number): string {
  const attente = p.statut === 'attente';
  const telecharger = p.images.map((_, k) => `<button class="secondaire" data-telecharger="${k}">⬇ Télécharger la photo ${k + 1}</button>`).join('');
  return `<li class="tb-photo" data-i="${i}">
    <div class="tb-photo-images">${p.images.map((b, k) => `<img src="${adresseImage(p.format, b)}" alt="Photo ${k + 1}"${k ? ' class="petite"' : ''}>`).join('')}</div>
    <p><b>${echap(p.pseudo || 'Sans pseudo')}</b> · envoyée ${dateCourte(p.envoye)} · ${p.age15 ? '15 ans ou plus' : '<span class="alerte-douce">moins de 15 ans, accord d\'un parent coché</span>'}</p>
    ${p.originales ? '' : '<p class="note">Ancienne photo : déjà filtrée et recadrée à l\'envoi (l\'originale n\'a pas été gardée).</p>'}
    ${attente ? '' : `<p class="note">${p.stylisee ? `✓ Image stylisée déposée le ${dateCourte(p.stylisee)}.` : 'Pas encore d\'image stylisée : la carte montre l\'ancienne photo.'}</p>`}
    ${!attente && !p.age15 ? `<div class="fin-boutons tb-collectionnable"><button class="secondaire" data-autoriser-carte="1">Autoriser sa carte collectionnable (accord des parents)</button><button class="lien" data-autoriser-carte="0">Retirer l'autorisation</button></div>` : ''}
    <div class="fin-boutons tb-telecharger">${telecharger}</div>
    <div class="tb-stylisee" hidden><p class="note">Image stylisée (toute la carte, ce que verront les joueurs) :</p><img alt="Image stylisée"></div>
    <div class="fin-boutons">
      <label class="secondaire lien-bouton">${p.stylisee || !attente ? 'Déposer une nouvelle image stylisée' : 'Déposer l\'image stylisée'}<input type="file" accept="image/*" data-stylisee hidden></label>
      ${attente ? '<button class="principal" data-accepter disabled>Accepter</button><button class="secondaire" data-refuser>Refuser…</button>' : '<button class="principal" data-mettre disabled>Mettre sur sa carte</button>'}
    </div>
    ${attente ? `<div class="tb-motifs" hidden><p class="note">Motif montré au joueur :</p>${MOTIFS_REFUS.map((m, k) => `<button class="choix-l" data-motif="${k}">${echap(m)}</button>`).join('')}</div>` : ''}
    <p class="note tb-photo-msg" role="status">${attente ? 'Télécharge la photo, transforme-la, puis dépose l\'image stylisée pour pouvoir accepter.' : ''}</p>
  </li>`;
}

function brancherFiches(zone: HTMLElement, photos: PhotoAVerifier[]) {
  zone.querySelectorAll<HTMLElement>('.tb-photo').forEach((li) => {
    const p = photos[Number(li.dataset.i)];
    const msg = li.querySelector<HTMLElement>('.tb-photo-msg')!;
    let stylisee: ImageStylisee | null = null;
    const fin = (ok: boolean, texte: string) => {
      msg.textContent = ok ? texte : 'Ça n\'a pas marché. Vérifie ta connexion et réessaie.';
      if (ok) li.querySelectorAll('button, label').forEach((b) => b.remove());
      else li.querySelectorAll('button').forEach((b) => { b.disabled = !stylisee && (b.hasAttribute('data-accepter') || b.hasAttribute('data-mettre')); });
    };
    const occuper = () => { li.querySelectorAll('button').forEach((b) => { b.disabled = true; }); msg.textContent = 'Envoi…'; };
    li.querySelectorAll<HTMLButtonElement>('[data-telecharger]').forEach((b) => b.addEventListener('click', () => {
      const k = Number(b.dataset.telecharger);
      const url = URL.createObjectURL(base64VersBlob(p.images[k], `image/${p.format}`));
      const a = document.createElement('a');
      a.href = url; a.download = nomFichierPhoto(p.pseudo, k + 1, p.format);
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }));
    const champ = li.querySelector<HTMLInputElement>('[data-stylisee]')!;
    champ.addEventListener('change', () => {
      const fichier = champ.files?.[0];
      champ.value = '';
      if (!fichier) return;
      void (async () => {
        msg.textContent = 'Préparation…';
        const carte = await preparerPleine(fichier);
        if (typeof carte === 'string') { msg.textContent = carte; return; }
        stylisee = { carte };
        const vue = li.querySelector<HTMLElement>('.tb-stylisee')!;
        vue.querySelector('img')!.src = URL.createObjectURL(new Blob([carte.octets as BlobPart], { type: `image/${carte.format}` }));
        vue.hidden = false;
        li.querySelectorAll<HTMLButtonElement>('[data-accepter], [data-mettre]').forEach((b) => { b.disabled = false; });
        msg.textContent = p.statut === 'attente' ? 'Image stylisée prête : tu peux accepter.' : 'Image stylisée prête : « Mettre sur sa carte » la remplace chez tous les joueurs.';
      })();
    });
    li.querySelector('[data-accepter]')?.addEventListener('click', async () => { if (!stylisee) return; occuper(); fin(await accepterPhoto(p, stylisee), '✓ Acceptée : l\'image stylisée est sur sa carte.'); });
    li.querySelector('[data-mettre]')?.addEventListener('click', async () => { if (!stylisee) return; occuper(); fin(await deposerStylisee(p, stylisee), '✓ L\'image stylisée est sur sa carte.'); });
    // Carte collectionnable d'un joueur de moins de 15 ans (04/12/2026) : seulement après l'accord des parents.
    li.querySelectorAll<HTMLButtonElement>('[data-autoriser-carte]').forEach((b) => b.addEventListener('click', async () => {
      const oui = b.dataset.autoriserCarte === '1';
      msg.textContent = 'Envoi…';
      try { await autoriserCarte(p.uid, oui); msg.textContent = oui ? '✓ Autorisé : le joueur peut cocher « Rendre ma carte collectionnable ».' : '✓ Autorisation retirée : sa carte n\'est plus collectionnable.'; }
      catch { msg.textContent = 'Ça n\'a pas marché. Vérifie ta connexion et réessaie.'; }
    }));
    li.querySelector('[data-refuser]')?.addEventListener('click', () => { li.querySelector<HTMLElement>('.tb-motifs')!.hidden = false; });
    li.querySelectorAll<HTMLButtonElement>('[data-motif]').forEach((b) => b.addEventListener('click', async () => {
      occuper(); fin(await refuserPhoto(p, MOTIFS_REFUS[Number(b.dataset.motif)]), '✗ Refusée : le joueur est prévenu.');
    }));
  });
}

function remplirPhotos(zone: HTMLElement, photos: PhotoAVerifier[]) {
  zone.innerHTML = `<section class="bloc tb-bloc"><h2>Photos à vérifier <small>${photos.length}</small></h2>${photos.length
    ? `<p class="note">Vérifie que c'est bien un lutteur, sans texte, logo ou geste déplacé. Télécharge la photo, transforme-la en illustration de carte entière (discussion ChatGPT, format portrait 5:7 comme les cartes Noël, 800 × 1120), puis dépose l'image stylisée telle quelle : elle couvre toute sa carte, sans recadrage. Refusée : elle est effacée et le joueur peut en envoyer une autre.</p><ul class="tb-photos">${photos.map(fichePhoto).join('')}</ul>`
    : '<p class="note">Aucune photo en attente.</p>'}</section>`;
  brancherFiches(zone, photos);
}

// Photos déjà acceptées (02/12/2026) : à télécharger pour leur déposer une image stylisée. Dépliées à la demande.
function remplirAcceptees(zone: HTMLElement, photos: PhotoAVerifier[]) {
  const restent = photos.filter((p) => !p.stylisee).length;
  zone.innerHTML = `<section class="bloc tb-bloc"><details><summary><h2>Photos déjà acceptées <small>${photos.length}${restent ? ` · ${restent} sans image stylisée` : ''}</small></h2></summary>${photos.length
    ? `<p class="note">Les photos acceptées avant le 02/12/2026 ont été filtrées et réduites à l'envoi (qualité trop faible) : Darius demande à ces joueurs de renvoyer leur photo, qui arrivera dans « Photos à vérifier ». En attendant, tu peux quand même télécharger ce qui reste et « Mettre sur sa carte ». Les photos sans image stylisée sont en premier.</p><ul class="tb-photos">${photos.map(fichePhoto).join('')}</ul>`
    : '<p class="note">Aucune photo acceptée.</p>'}</details></section>`;
  brancherFiches(zone, photos);
}

// Mini-collection des cartes Personnage illustrées (03/12/2026, signalement de Corentin) : le rendu final de
// chaque carte qui porte une image stylisée (celle que voient les joueurs), avec le pseudo du joueur. Seule
// l'image publique est lue, jamais la sauvegarde du joueur : la petite carte n'affiche ni nation ni chiffres.
// Cadeaux d'événement récupérés (03/12/2026, demande de Corentin) : pour chaque événement commencé, le nombre
// de joueurs qui ont reçu le cadeau (connectés à un compte pendant l'événement), et un bouton qui dévoile
// leurs pseudos.
function remplirCadeauxEvenements(zone: HTMLElement) {
  const titre = '<h2>🎁 Cadeaux d\'événement récupérés</h2>';
  zone.innerHTML = `<section class="bloc tb-bloc">${titre}<p class="note">Chargement…</p></section>`;
  const date = (iso: string) => new Date(iso).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  void bilanCadeaux().then((l) => {
    if (!zone.isConnected) return;
    zone.innerHTML = `<section class="bloc tb-bloc"><details open><summary>${titre}</summary>
      <p class="note">Seuls les joueurs connectés à un compte pendant l'événement reçoivent le cadeau.</p>
      ${l.length ? `<ul class="tb-photos">${l.map((e, k) => `<li class="tb-photo tb-evt">
        <p><b>${echap(e.titre)}</b> · ${echap(e.cadeau)}${e.enCours ? ' · <i>en cours</i>' : e.arrete ? ' · arrêté' : ''}</p>
        <p class="note">${date(e.debut)} → ${date(e.fin)}</p>
        <p class="tb-evt-nb"><b>${e.nb}</b> joueur${e.nb > 1 ? 's' : ''} l'${e.nb > 1 ? 'ont' : 'a'} récupéré</p>
        ${e.nb ? `<button class="secondaire" type="button" data-evt-pseudos="${k}">Voir les pseudos</button><p class="tb-evt-liste" hidden>${e.pseudos.map(echap).join(', ')}</p>` : ''}
      </li>`).join('')}</ul>` : '<p class="note">Aucun événement pour l\'instant.</p>'}</details></section>`;
    zone.querySelectorAll<HTMLButtonElement>('[data-evt-pseudos]').forEach((b) => b.addEventListener('click', () => {
      const liste = b.nextElementSibling as HTMLElement;
      liste.hidden = !liste.hidden;
      b.textContent = liste.hidden ? 'Voir les pseudos' : 'Cacher les pseudos';
    }));
  }).catch((e) => {
    if (zone.isConnected) zone.innerHTML = `<section class="bloc tb-bloc">${titre}<p class="note">Lecture impossible pour le moment (${echap(e instanceof Error ? e.message : 'erreur')}).</p></section>`;
  });
}

function remplirCollectionPhotos(zone: HTMLElement, photos: PhotoAVerifier[]) {
  const avec = photos.filter((p) => p.stylisee > 0);
  const base = LUTTEURS.find((l) => l.rarete === 'commune') ?? LUTTEURS[0];
  zone.innerHTML = `<section class="bloc tb-bloc"><details><summary><h2>Cartes Personnage illustrées <small>${avec.length}</small></h2></summary>
    ${avec.length ? '<p class="note">Le rendu final de chaque carte avec son image stylisée, comme le voient les joueurs. Touche une carte pour la voir en grand.</p><div class="tb-mini-collection"></div>' : '<p class="note">Aucune carte illustrée pour l\'instant.</p>'}</details></section>`;
  const grille = zone.querySelector<HTMLElement>('.tb-mini-collection');
  if (!grille) return;
  zone.querySelector('details')!.addEventListener('toggle', () => {
    if (grille.childElementCount) return; // images chargées au premier dépliage seulement
    for (const p of avec) {
      const id = `tb-photo-${p.uid}`;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tb-mini-carte'; b.setAttribute('aria-label', `Carte de ${p.pseudo}`);
      b.innerHTML = `<span class="note">${echap(p.pseudo || 'Sans pseudo')}…</span>`;
      grille.appendChild(b);
      void photoDe(p.uid).then((ph) => {
        if (!ph) { b.innerHTML = `<span class="note">${echap(p.pseudo)} : image introuvable</span>`; return; }
        PHOTOS_CARTES[id] = ph;
        const def = { ...base, id, nom: p.pseudo || 'Coach' };
        b.innerHTML = `${faceCarte(def, 'commune', { mini: true, puissance: null })}<small>${echap(p.pseudo)} · ${dateCourte(p.stylisee)}</small>`;
        b.addEventListener('click', () => {
          const f = ouvrirFenetre(`<h2>${echap(p.pseudo)}</h2><img class="tb-grande-carte" src="${ph.carte}" alt="Image stylisée de ${echap(p.pseudo)}"><button class="secondaire" data-fermer>Fermer</button>`, true);
          f.querySelector('[data-fermer]')?.addEventListener('click', () => fermerFenetre());
        });
      });
    }
  });
}

// Ce que les joueurs veulent voir s'améliorer (02/12/2026) : total par sujet, d'après les signalements.
function remplirSujets(zone: HTMLElement) {
  void compterSujets().then((l) => {
    if (!zone.isConnected) return;
    const total = l.reduce((n, x) => n + x.n, 0);
    zone.innerHTML = liste('Ce que les joueurs veulent voir s\'améliorer', total ? 'Sujets cochés dans les signalements (1 à 3 par signalement).' : 'Pas encore de sujet coché (depuis la version 0.69.0).', l.filter((x) => x.n > 0).map((x) => [x.nom, x.n] as [string, number]), (k) => k);
  }).catch(() => { /* pas administrateur */ });
}

// Copie dans le presse-papiers ; si le navigateur la refuse, sélection d'une zone de texte (anciens Safari).
async function copierTexte(t: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* repli ci-dessous */ }
  const z = document.createElement('textarea');
  z.value = t; z.setAttribute('readonly', ''); z.style.position = 'fixed'; z.style.opacity = '0';
  document.body.appendChild(z); z.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  z.remove();
  return ok;
}

// Accord pour JARVIS (03/12/2026, demande de Corentin) : un signalement de joueur ne déclenche rien (serveur,
// GitHub, Claude) tant qu'il n'est pas approuvé ici. Les signalements de Corentin sont traités automatiquement.
function blocAccord(x: SignalementVu): string {
  if (deLAdmin(x, sessionActuelle()?.uid)) return '<div class="tb-accord"><p class="note">🛡️ <b>Ton signalement</b> : JARVIS le traite automatiquement.</p></div>';
  // « Demander une correction à JARVIS » (04/12/2026) : sans repasser par le plan ; JARVIS ouvre la demande de fusion.
  const corriger = '<button class="principal" data-accord="corriger">🛠️ Demander une correction à JARVIS</button>';
  if (x.jarvis === 'corriger') return '<div class="tb-accord"><p class="note">🛠️ Correction demandée à JARVIS.</p></div>';
  if (x.jarvis === 'approuve') return `<div class="tb-accord"><p class="note">✅ Approuvé pour JARVIS (diagnostic et plan).</p><div class="fin-boutons">${corriger}</div></div>`;
  return `<div class="tb-accord"><p class="note">🔒 <b>En attente de ton accord</b> : JARVIS ne le voit pas et rien n'est lancé tant que tu ne l'as pas approuvé.</p>
    <div class="fin-boutons">${corriger}<button class="secondaire" data-accord="approuve">✅ Approuver (diagnostic et plan)</button><button class="secondaire" data-accord="refuse">🚫 Refuser</button></div></div>`;
}

// Signalements des joueurs (02/12/2026) : captures, thème, commentaire ; « En cours » et « Traité ».
function remplirSignalements(zone: HTMLElement, l: SignalementVu[]) {
  const img = (b: string | null, alt: string) => (b ? `<img src="data:image/jpeg;base64,${b}" alt="${alt}">` : '');
  zone.innerHTML = `<section class="bloc tb-bloc"><details${l.some((x) => x.statut === 'nouveau') ? ' open' : ''}><summary><h2>Signalements <small>${l.length}</small></h2></summary>${l.length
    ? `<p class="note">Envoyés avec le bouton JARVIS. Les tiens (🛡️) sont traités automatiquement par /signalement. Ceux des joueurs restent invisibles pour JARVIS tant que tu ne les as pas approuvés.</p><ul class="tb-photos">${l.map((x, i) => `<li class="tb-photo" data-i="${i}">
        <p><b>${echap(nomTheme(x.theme))}</b> · ${echap(x.pseudo)} · v${echap(x.version)} · écran « ${echap(x.ecranJeu)} » · ${dateCourte(x.envoye)} · <i>${x.statut === 'nouveau' ? 'nouveau' : 'en cours'}</i></p>
        <p>${echap(x.texte)}</p>
        ${x.sujets.length ? `<p class="note">À améliorer : ${x.sujets.map((y) => echap(nomSujet(y))).join(' · ')}</p>` : ''}
        <div class="tb-photo-images sg-captures">${img(x.capture, 'Capture du jeu')}${img(x.capture2, 'Capture du joueur')}</div>
        <p class="note">${echap(x.appareil.slice(0, 120))} · ${echap(x.ecran)}${x.email ? ` · ${echap(x.email)}` : ''}${x.note ? `<br>Note : ${echap(x.note)}` : ''}</p>
        ${blocAccord(x)}
        <div class="fin-boutons"><button class="secondaire" data-copier>📋 Copier pour Claude</button>${x.statut === 'nouveau' ? '<button class="secondaire" data-statut="en-cours">En cours</button>' : ''}<button class="principal" data-statut="traite">Traité</button></div>
        <p class="note tb-photo-msg" role="status"></p></li>`).join('')}</ul>`
    : '<p class="note">Aucun signalement à traiter.</p>'}</details></section>`;
  zone.querySelectorAll<HTMLElement>('.tb-photo').forEach((li) => {
    const x = l[Number(li.dataset.i)];
    li.querySelectorAll<HTMLButtonElement>('[data-accord]').forEach((b) => b.addEventListener('click', async () => {
      const decision = b.dataset.accord as 'approuve' | 'refuse' | 'corriger';
      if (decision === 'refuse' && !b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Refuser ? Appuie encore'; return; }
      li.querySelectorAll<HTMLButtonElement>('[data-accord]').forEach((y) => { y.disabled = true; });
      const ok = await deciderPourJarvis(x.id, decision);
      const msg = li.querySelector<HTMLElement>('.tb-accord')!;
      if (!ok) { msg.querySelector('p')!.textContent = 'Ça n\'a pas marché. Réessaie.'; li.querySelectorAll<HTMLButtonElement>('[data-accord]').forEach((y) => { y.disabled = false; }); return; }
      msg.innerHTML = decision === 'corriger'
        ? '<p class="note">🛠️ Correction demandée : au prochain passage de /signalement (toutes les heures), JARVIS corrige avec les tests et ouvre la demande de fusion. Tu es prévenu sur ton téléphone ; c\'est toi qui décides de la fusion.</p>'
        : decision === 'approuve'
          ? '<p class="note">✅ Approuvé : JARVIS le verra au prochain passage de /signalement (diagnostic et plan, puis ton accord avant toute correction).</p>'
          : '<p class="note">🚫 Refusé : clos, avec un mot poli pour le joueur. JARVIS ne le verra jamais.</p>';
    }));
    li.querySelector<HTMLButtonElement>('[data-copier]')?.addEventListener('click', async () => {
      const msg = li.querySelector<HTMLElement>('.tb-photo-msg')!;
      msg.textContent = (await copierTexte(texteCopiePourClaude(x))) ? '📋 Copié : colle-le dans une discussion Claude (ajoute la capture si besoin).' : 'Copie impossible sur ce téléphone.';
    });
    li.querySelectorAll<HTMLButtonElement>('[data-statut]').forEach((b) => b.addEventListener('click', async () => {
      const statut = b.dataset.statut as 'en-cours' | 'traite';
      li.querySelectorAll<HTMLButtonElement>('button[data-statut]').forEach((y) => { y.disabled = true; });
      const ok = await suivreSignalement(x.id, statut, x.note);
      li.querySelector<HTMLElement>('.tb-photo-msg')!.textContent = ok ? (statut === 'traite' ? '✓ Traité.' : 'En cours.') : 'Ça n\'a pas marché. Réessaie.';
      if (ok) li.querySelectorAll('button[data-statut]').forEach((y) => y.remove()); else li.querySelectorAll<HTMLButtonElement>('button[data-statut]').forEach((y) => { y.disabled = false; });
    }));
  });
}

const nomQuete = (q: number) => `${q}. ${ETAPES[q - 1]?.titre ?? '?'}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : '—');
const barre = (n: number, max: number) => `<span class="tb-barre"><i style="width:${max ? (n / max) * 100 : 0}%"></i></span>`;
function liste<T>(titre: string, note: string, lignes: [T, number][], nom: (k: T) => string): string {
  const max = Math.max(1, ...lignes.map((l) => l[1]));
  return `<section class="bloc tb-bloc"><h2>${titre}</h2><p class="note">${note}</p>${lignes.length
    ? `<ul class="tb-liste">${lignes.slice(0, 15).map(([k, n]) => `<li><span>${echap(nom(k))}</span>${barre(n, max)}<b>${n}</b></li>`).join('')}</ul>`
    : '<p class="note">Pas encore de données.</p>'}</section>`;
}

function rendu(t: Tableau): string {
  const jour = (n: number) => `${Math.floor(n / 60)} min ${n % 60} s`;
  return `
    <section class="bloc tb-bloc"><h2>Vue d'ensemble</h2>
      <p><b>${t.joueurs}</b> joueurs suivis · <b>${t.arretes}</b> sans jouer depuis 7 jours ou plus · session moyenne <b>${jour(t.sessionMoyenne)}</b></p>
      <ul class="tb-liste">${t.retours.map((r) => `<li><span>Revenus après ${r.jours} jour${r.jours > 1 ? 's' : ''}</span>${barre(r.revenus, r.possibles)}<b>${pct(r.revenus, r.possibles)}</b> <small>(${r.revenus}/${r.possibles})</small></li>`).join('')}</ul>
      <p class="note">Seuls les joueurs qui ont accepté les statistiques (15 ans ou plus) sont comptés.</p></section>
    ${liste('Où les joueurs s\'arrêtent', 'Quête en cours lors du dernier passage des joueurs qui ne jouent plus depuis 7 jours.', t.quetesArret, nomQuete)}
    <section class="bloc tb-bloc"><h2>Quêtes les plus longues</h2><p class="note">Jours passés en moyenne sur chaque quête (avant de la réussir ou d'arrêter).</p>
      <ul class="tb-liste">${t.quetesLentes.slice(0, 10).map((x) => `<li><span>${echap(nomQuete(x.q))}</span><b>${x.jours} j</b> <small>(${x.joueurs} joueur${x.joueurs > 1 ? 's' : ''})</small></li>`).join('') || '<li>Pas encore de données.</li>'}</ul></section>
    ${liste('Quêtes passées', 'Quêtes passées avec le bouton ⏭ (amis, en ligne).', t.quetesPassees, (id) => ETAPES.find((e) => e.id === id)?.titre ?? id)}
    ${liste('Dernier écran avant de partir', 'Écran affiché quand le joueur ferme le jeu ou le met en arrière-plan.', t.ecransDepart, (e) => e)}
    ${liste('Tous les joueurs : quête en cours', 'Où en est chaque joueur à son dernier passage.', t.quetesActuelles, nomQuete)}`;
}

// Marques partenaires (15/12/2026) : les chiffres à donner dans un bilan de partenariat.
function blocMarques(l: BilanMarque[]): string {
  const n = (x: number, mot: string) => `<b>${x}</b> ${mot}${x > 1 ? 's' : ''}`;
  return `<section class="bloc tb-bloc tb-marques"><h2>Stands des marques</h2>
    <p class="note">Comptés depuis la version 0.129.2, seulement pour les joueurs de 15 ans ou plus qui ont dit oui : le vrai total est plus grand. Tes propres essais ne comptent pas.</p>
    ${l.map((m) => `<h3>${MARQUES_PARTENAIRES[m.marque]}</h3>
      <p>${n(m.visites, 'visite')} (${n(m.visiteurs, 'joueur')}) · ${n(m.achats, 'objet')} pris (${n(m.acheteurs, 'joueur')}) · ${n(m.combats, 'combat')} avec un objet porté (${n(m.porteurs, 'joueur')})</p>
      ${m.objets.length ? `<p class="note">Objets les plus pris : ${m.objets.slice(0, 5).map(([id, k]) => `${echap(nomObjet(id))} (${k})`).join(', ')}.</p>` : ''}
      ${m.jours.length ? `<p class="note">Visites par jour : ${m.jours.slice(-15).map(([j, k]) => `${j.slice(8)}/${j.slice(5, 7)} : ${k}`).join(' · ')}.</p>` : ''}`).join('')}</section>`;
}

export function ecranTableau() {
  S.partie = null;
  app.innerHTML = `<main class="sous-menu">${enTete('Tableau de bord', 'Abandons et retours des joueurs (statistiques anonymes).')}<div class="zone-publication"></div><div class="zone-questions-jarvis"></div><div class="zone-signalements"></div><div class="zone-alertes"></div><div class="zone-sujets"></div><div class="zone-photos"></div><div class="zone-photos-acceptees"></div><div class="zone-collection-photos"></div><div class="zone-noel"></div><div class="zone-dates-evenements"></div><div class="zone-beach"></div><div class="zone-tournoi-admin"></div><div class="zone-instagram-admin"></div><div class="zone-annonces-chat"></div><div class="zone-cadeaux-evt"></div><div class="zone-en-ligne"></div><div class="zone-classes"></div><div class="zone-visites"></div><div class="zone-joueurs"></div><div class="zone-tableau"><p class="note marge">Chargement…</p></div></main>`;
  const zone = app.querySelector<HTMLElement>('.zone-tableau')!;
  const zonePhotos = app.querySelector<HTMLElement>('.zone-photos')!;
  const zoneJoueurs = app.querySelector<HTMLElement>('.zone-joueurs')!;
  const zoneVisites = app.querySelector<HTMLElement>('.zone-visites')!;
  const zoneEnLigne = app.querySelector<HTMLElement>('.zone-en-ligne')!;
  const zoneNoel = app.querySelector<HTMLElement>('.zone-noel')!;
  // La fiche administrateur est d'abord vérifiée (et créée par le serveur si besoin, 30/11/2026).
  const pret = adminConnu() ? verifierAdmin().catch(() => false) : Promise.resolve(false);
  void pret.then((oui) => { if (oui && zoneNoel.isConnected) remplirNoel(zoneNoel); });
  const zoneDates = app.querySelector<HTMLElement>('.zone-dates-evenements')!;
  void pret.then((oui) => { if (oui && zoneDates.isConnected) remplirDatesEvenements(zoneDates); });
  const zoneBeach = app.querySelector<HTMLElement>('.zone-beach')!;
  void pret.then((oui) => { if (oui && zoneBeach.isConnected) remplirBeach(zoneBeach); });
  // Raccourci vers le bloc tournoi du Profil (03/12/2026, demande de Corentin).
  const zoneTournoi = app.querySelector<HTMLElement>('.zone-tournoi-admin')!;
  void pret.then((oui) => {
    if (!oui || !zoneTournoi.isConnected) return;
    zoneTournoi.innerHTML = `<section class="bloc tb-bloc"><h2>🏆 Tournoi en ligne</h2>
      <p class="note">Créer un tournoi (titre, ouverture et fin des inscriptions, fin des combats), voir les inscrits ou l'arrêter : ça se passe dans ton Profil.</p>
      <button class="principal" type="button" data-tb-tournoi>Ouvrir le bloc tournoi</button></section>`;
    zoneTournoi.querySelector('[data-tb-tournoi]')!.addEventListener('click', () => allerAuBlocTournoi());
  });
  const zoneInstagram = app.querySelector<HTMLElement>('.zone-instagram-admin')!;
  void pret.then((oui) => { if (oui && zoneInstagram.isConnected) remplirInstagramAdmin(zoneInstagram); });
  const zoneAnnonces = app.querySelector<HTMLElement>('.zone-annonces-chat')!;
  void pret.then((oui) => { if (oui && zoneAnnonces.isConnected) remplirAnnoncesChat(zoneAnnonces); });
  const zoneCadeaux = app.querySelector<HTMLElement>('.zone-cadeaux-evt')!;
  void pret.then((oui) => { if (oui && zoneCadeaux.isConnected) remplirCadeauxEvenements(zoneCadeaux); });
  void pret.then(() => { if (zoneEnLigne.isConnected) remplirEnLigne(zoneEnLigne); });
  const zoneClasses = app.querySelector<HTMLElement>('.zone-classes')!;
  void pret.then((oui) => { if (oui && zoneClasses.isConnected) remplirClasses(zoneClasses); });
  void pret.then((oui) => { const z = app.querySelector<HTMLElement>('.zone-publication'); if (oui && z) remplirPublication(z); }); // mise à jour du soir (01/12/2026)
  void pret.then(() => lireVisites(30)).then((v) => { if (zoneVisites.isConnected) remplirVisites(zoneVisites, v.parJour, v.total); }).catch(() => { /* pas administrateur, ou règles pas encore en ligne */ });
  const zoneAlertes = app.querySelector<HTMLElement>('.zone-alertes')!;
  void pret.then(() => lireJoueursAvecCompte()).then((j) => { if (zoneJoueurs.isConnected) remplirJoueurs(zoneJoueurs, j); remplirAlertes(zoneAlertes, j); }).catch(() => { /* pas administrateur : rien à montrer */ });
  const zoneAcceptees = app.querySelector<HTMLElement>('.zone-photos-acceptees')!;
  const zoneSignalements = app.querySelector<HTMLElement>('.zone-signalements')!;
  const zoneSujets = app.querySelector<HTMLElement>('.zone-sujets')!;
  const zoneQuestions = app.querySelector<HTMLElement>('.zone-questions-jarvis')!;
  void pret.then((oui) => { if (oui && zoneQuestions.isConnected) remplirQuestionsJarvis(zoneQuestions); });
  void pret.then((oui) => { if (oui && zoneSujets.isConnected) remplirSujets(zoneSujets); });
  void pret.then(() => lireSignalements()).then((l) => { if (zoneSignalements.isConnected) remplirSignalements(zoneSignalements, l); }).catch(() => { /* pas administrateur, ou règles pas encore en ligne */ });
  const zoneCollection = app.querySelector<HTMLElement>('.zone-collection-photos')!;
  void pret.then(() => lirePhotosAdmin('acceptee')).then((p) => { if (zoneAcceptees.isConnected) { remplirAcceptees(zoneAcceptees, p); remplirCollectionPhotos(zoneCollection, p); } }).catch(() => { /* pas administrateur */ });
  void pret.then(() => lirePhotosEnAttente()).then((p) => { if (zonePhotos.isConnected) remplirPhotos(zonePhotos, p); }).catch((e) => {
    if (zonePhotos.isConnected && !(e instanceof PasAdminPhotos)) zonePhotos.innerHTML = '<section class="bloc tb-bloc"><h2>Photos à vérifier</h2><p class="note">Lecture impossible pour le moment.</p></section>';
  });
  const zoneMarques = document.createElement('div');
  zone.after(zoneMarques);
  void pret.then(() => lireFiches(20_000, EVENEMENTS_MARQUES)).then((f) => { if (zoneMarques.isConnected) zoneMarques.innerHTML = blocMarques(analyserMarques(f)); }).catch(() => { /* pas administrateur : déjà dit plus haut */ });
  const aujourdhui = new Date().toISOString().slice(0, 10);
  void pret.then(() => lireFiches()).then((f) => { if (zone.isConnected) zone.innerHTML = rendu(analyser(f, aujourdhui)); }).catch((e) => {
    if (!zone.isConnected) return;
    zone.innerHTML = e instanceof PasAdmin
      ? `<section class="bloc"><p>${icone('cadenas')} Ce tableau est réservé aux administrateurs.</p><p class="note">Pour t'ajouter : connecte-toi avec ton compte Google (Mon compte), puis dans la console Firebase → Firestore, crée la collection <b>admins</b> avec un document nommé :</p><p><code>${echap(e.uid)}</code></p><p class="note">avec un champ <b>email</b> qui contient l'adresse de ce compte, puis recharge cette page.</p></section>`
      : '<section class="bloc"><p>Lecture impossible pour le moment. Vérifie ta connexion internet.</p></section>';
  });
}
