import { verifierParrainage } from './parrainage';
import { programmerPublication } from '../classement';
import { brancherPays, choixPays } from './classement';
// Écrans du compte joueur (27/11/2026) : se connecter (Google ou e-mail), choisir la sauvegarde à
// garder si le téléphone et le compte en ont deux différentes, proposition après quelques victoires,
// indicateur « Sauvegardé ».

import { ceQuiSeraPerdu, supprimerMonCompte, ajouterMotDePasse, fournisseursDuCompte, appareilPerime, collectionEnLigne, compteActuel, etaitPerime, quandConflit, signalerConflit, vientDAilleurs, connexionEmail, connexionGoogle, creerCompteEmail, decision, deconnexion, ecrireEnLigne, lireEnLigne, messageErreur, motDePasseOublie, programmerEnregistrement, resumeDe, surEtatSauvegarde, type Resume, type SauvegardeEnLigne } from '../compte';
import { exporterSauvegarde } from '../beta';
import { accorderInvitation, invitationOk } from './beta';
import { effacerCollectionLocale, nouvelleCollection, sauver, surSauvegarde } from '../collection';
import { REGLES } from '../../moteur/config';
import { FIREBASE } from '../firebase';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';
import { annoncer } from './progression';
import { exigerRafraichir } from '../rafraichir';
import { route } from './navigation';
import { icone } from './icones';

const CLE_SYNCHRO = 'wbc-compte-synchro'; // code de la dernière sauvegarde envoyée ou reprise
const lireSynchro = () => { try { return localStorage.getItem(CLE_SYNCHRO); } catch { return null; } };
const noterSynchro = (code: string) => { try { localStorage.setItem(CLE_SYNCHRO, code); } catch { /* navigation privée */ } };
const VICTOIRES_PROPOSITION = 3; // le compte est proposé après ce nombre de victoires
const MARQUE_PROPOSITION = 'proposition-compte';

const texteResume = (r: Resume) => `${r.cartes} cartes · ${r.medailles} médaille${r.medailles > 1 ? 's' : ''} · ${r.victoires} victoire${r.victoires > 1 ? 's' : ''} · mode histoire quête ${Math.min(r.etape + 1, 33)}${r.etape >= 33 ? ' (fini)' : ''}`;

// Au démarrage : l'enregistrement automatique, et la synchronisation avec le compte.
export function demarrerCompte() {
  quandConflit(bloquerAppareil);
  surSauvegarde((c) => programmerEnregistrement(c));
  // Retour sur le jeu (onglet ou appli remis au premier plan) : un autre appareil a-t-il joué entre-temps ?
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void verifierAutreAppareil(); });
  surEtatSauvegarde((e) => {
    document.querySelectorAll('.etat-cloud').forEach((x) => { x.textContent = e === 'en-cours' ? '☁ Sauvegarde…' : e === 'ok' ? '☁ Sauvegardé ✓' : '☁ Hors ligne'; });
    if (e === 'ok') void exporterSauvegarde(S.collection).then(noterSynchro);
  });
  if (compteActuel()) premiereSynchro = synchroniser(false);
}
// La synchronisation du lancement (pour l'écran « Bon retour », 30/11/2026).
export let premiereSynchro: Promise<void> = Promise.resolve();

// État du chargement de la collection du compte (29/11/2026) : 'echec' si elle n'a pas pu être lue
// (pas de réseau, session expirée…) ; l'accueil et le profil proposent alors « Recharger ma progression ».
export let etatSynchro: 'attente' | 'ok' | 'echec' = 'attente';

// Compare la sauvegarde du téléphone et celle du compte. `connexion` : juste après s'être connecté.
// `changement` : « Changer de compte » (on prend toujours la collection du nouveau compte).
async function synchroniser(connexion: boolean, dejaLu?: SauvegardeEnLigne | null, changement = false) {
  let enLigne: SauvegardeEnLigne | null;
  if (dejaLu !== undefined) enLigne = dejaLu;
  else try { enLigne = await lireEnLigne(); } catch {
    // Hors ligne ou session expirée : l'accueil et le profil proposent « Recharger ma progression ».
    etatSynchro = 'echec';
    if (!S.tapisLigne && ['', '#', '#menu', '#accueil', '#profil'].includes(location.hash) && !document.querySelector('.voile, .scene-dialogue')) route(); // jamais par-dessus un combat 3D (25/12/2026)
    return;
  }
  etatSynchro = 'ok';
  const local = await exporterSauvegarde(S.collection);
  // Bloqué au lancement précédent parce qu'un autre appareil avait joué : on reprend le compte sans demander.
  if (etaitPerime() && enLigne?.code) return reprendre(enLigne);
  const d = await decision(S.collection, enLigne, changement);
  if (d === 'neuf') { S.collection = nouvelleCollection(); sauver(S.collection); noterSynchro(''); return route(); }
  if (d === 'identiques') return noterSynchro(local);
  if (d === 'envoyer') { if ((await ecrireEnLigne(S.collection).catch(() => false)) === true) noterSynchro(local); return; }
  if (d === 'reprendre') return reprendre(enLigne!);
  // Deux sauvegardes différentes. Hors connexion : si un seul côté a changé depuis la dernière synchro,
  // on suit ce côté sans rien demander.
  const synchro = lireSynchro();
  if (!connexion && synchro === local) return reprendre(enLigne!); // le téléphone n'a pas bougé : le compte est plus récent
  if (!connexion && synchro === enLigne!.code) { if ((await ecrireEnLigne(S.collection).catch(() => false)) === true) noterSynchro(local); return; }
  fenetreChoix(enLigne!);
}

// ---------- Deux appareils en même temps (0.70.1, bug B-A ; choix de Corentin, 03/12/2026) ----------
// L'appareil en retard ne doit rien écraser : un message bloque le jeu et demande de le recharger.
// Au rechargement, il reprend la collection du compte (etaitPerime, plus haut).
function bloquerAppareil() {
  exigerRafraichir('ailleurs', true); // fenêtre « Rafraîchir » (étape 7), tout de suite, même en combat en ligne
}

let verificationEnCours = false;
async function verifierAutreAppareil() {
  if (!compteActuel() || appareilPerime() || verificationEnCours || etatSynchro !== 'ok') return;
  verificationEnCours = true;
  try {
    const enLigne = await lireEnLigne().catch(() => null);
    // Le compte a une sauvegarde que cet appareil n'a jamais envoyée ni reprise : un autre appareil a joué.
    if (enLigne && vientDAilleurs(enLigne, lireSynchro(), await exporterSauvegarde(S.collection))) signalerConflit();
  } finally { verificationEnCours = false; }
}

async function reprendre(enLigne: SauvegardeEnLigne) {
  const c = await collectionEnLigne(enLigne);
  if (typeof c === 'string') { etatSynchro = 'echec'; return; }
  S.collection = c;
  sauver(S.collection);
  noterSynchro(enLigne.code);
  if (!S.tapisLigne) route(); // un combat 3D en cours : l'écran se redessine en le quittant
}

function fenetreChoix(enLigne: SauvegardeEnLigne) {
  const f = ouvrirFenetre(`
    <h2>Deux sauvegardes différentes</h2>
    <p>Ce téléphone et ton compte n'ont pas la même collection. Laquelle veux-tu garder ? L'autre sera remplacée.</p>
    <div class="choix-sauvegardes">
      <button class="carte-choix" data-garder="compte"><b>${icone('sauvegarde')} Mon compte</b><small>${echap(enLigne.resume.coach ? `Coach ${enLigne.resume.coach}` : '')}</small><span>${texteResume(enLigne.resume)}</span></button>
      <button class="carte-choix" data-garder="telephone"><b>📱 Ce téléphone</b><small>${echap(S.collection.coach ? `Coach ${S.collection.coach}` : '')}</small><span>${texteResume(resumeDe(S.collection))}</span></button>
    </div>`, false);
  f.querySelector('[data-garder="compte"]')!.addEventListener('click', () => { fermerFenetre(); void reprendre(enLigne); });
  f.querySelector('[data-garder="telephone"]')!.addEventListener('click', async () => {
    fermerFenetre();
    if ((await ecrireEnLigne(S.collection).catch(() => false)) === true) noterSynchro(await exporterSauvegarde(S.collection));
    route(); // le menu affiche maintenant « Sauvegardé »
  });
}

// ---------- Fenêtre « Mon compte » ----------

// `retour` : le joueur ouvre le jeu sur un nouvel appareil et a déjà un compte (écran du code
// d'invitation ou du pseudo) : seulement « se connecter », pas de création de compte.
let modeRetour = false;
const K = REGLES.primeTime.compte;
/** La suppression sûre (19/12/2026) : d'abord « plutôt me déconnecter », ce qui sera perdu, puis un mot à taper. */
function fenetreSuppression(): void {
  const f = ouvrirFenetre(`
    <h2 class="compte-danger">${echap(K.titreSuppression)}</h2>
    <p>${echap(K.perdus)}</p>
    <ul class="compte-perdus">${ceQuiSeraPerdu(S.collection).map((x) => `<li>${echap(x)}</li>`).join('')}</ul>
    <button class="principal" data-plutot>${echap(K.plutot)}</button>
    <label class="compte-mot">${echap(K.taper.replace('{mot}', K.mot))}<input data-mot autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <button class="secondaire compte-danger" data-supprimer disabled>${echap(K.confirmer)}</button>
    <p class="etat-compte" role="status"></p>
    <button class="lien" data-fermer>Fermer</button>`, true);
  const bouton = f.querySelector<HTMLButtonElement>('[data-supprimer]')!, etat = f.querySelector<HTMLElement>('.etat-compte')!;
  f.querySelector<HTMLInputElement>('[data-mot]')!.addEventListener('input', (ev) => { bouton.disabled = (ev.target as HTMLInputElement).value.trim().toUpperCase() !== K.mot; });
  f.querySelector('[data-plutot]')!.addEventListener('click', () => { deconnexion(); fenetreCompte(''); });
  bouton.addEventListener('click', async () => {
    bouton.disabled = true; etat.textContent = K.enCours; etat.className = 'etat-compte';
    try {
      await supprimerMonCompte();
      effacerCollectionLocale();
      etat.textContent = K.fait;
      setTimeout(() => location.reload(), 1500);
    } catch (err) { etat.textContent = messageErreur(err); etat.className = 'etat-compte erreur'; bouton.disabled = false; }
  });
}

export function fenetreCompte(message = '', retour = false, erreur = false) {
  modeRetour = retour;
  const compte = compteActuel();
  if (compte) {
    const f = ouvrirFenetre(`
      <h2>${retour ? 'Retrouver mon compte' : 'Mon compte'}</h2>
      ${message ? `<p class="${erreur ? 'erreur' : 'succes'}">${echap(message)}</p>` : ''}
      ${erreur && retour ? '<button class="principal" data-reessayer>Réessayer</button>' : ''}
      <p>Connecté avec ${compte.fournisseur === 'google.com' ? 'Google' : 'ton e-mail'} : <b>${echap(compte.email)}</b></p>
      <p class="etat-cloud">☁ Ta collection est sauvegardée en ligne automatiquement.</p>
      <p class="note">Sur un autre téléphone ou un ordinateur, connecte-toi avec le même compte pour retrouver ta collection.</p>
      ${etatSynchro === 'echec' ? '<p class="alerte">Ta collection en ligne n\'a pas pu être chargée.</p><button class="principal" data-recharger>Recharger ma progression</button>' : ''}
      ${choixPays()}
      <button class="secondaire" data-changer>Changer de compte</button>
      ${compte.fournisseur === 'google.com' ? `<form class="form-mdp" data-form-mdp hidden novalidate>
        <p class="note">Ajoute un mot de passe à ce compte : tu pourras aussi te connecter avec ${echap(compte.email)} et ce mot de passe. C'est le même compte, avec la même progression.</p>
        <label>Nouveau mot de passe<input type="password" name="mdp" autocomplete="new-password" minlength="6" required><small>6 caractères au moins</small></label>
        <button class="principal" type="submit">Ajouter ce mot de passe</button>
      </form><button class="lien" type="button" data-mot-de-passe hidden>Ajouter un mot de passe à ce compte</button>` : ''}
      <section class="compte-liees" data-liees><h3>${echap(K.liees)}</h3>
        <div class="cl-ligne"><span>${echap(K.google)}</span><b data-lie="google.com">…</b></div>
        <div class="cl-ligne"><span>${echap(K.email)}</span><b data-lie="password">…</b></div>
        <div class="cl-ligne"><span>${echap(K.apple)}</span><b class="cl-bientot">${echap(K.bientot)}</b></div>
      </section>
      <p class="etat-compte" role="status"></p>
      <button class="secondaire" data-deconnexion>Se déconnecter</button>
      <button class="lien compte-supprimer" data-supprimer-compte>${echap(K.supprimer)}</button>
      <button class="lien" data-fermer>Fermer</button>`, true);
    // Connexions liées (19/12/2026) : cochées d'après Firebase.
    void fournisseursDuCompte().then((l) => f.querySelectorAll<HTMLElement>('[data-lie]').forEach((x) => {
      const ok = l.includes(x.dataset.lie!); x.textContent = ok ? K.liee : K.ajouter; x.classList.toggle('ok', ok);
    })).catch(() => f.querySelectorAll<HTMLElement>('[data-lie]').forEach((x) => { x.textContent = '—'; }));
    f.querySelector('[data-supprimer-compte]')!.addEventListener('click', () => fenetreSuppression());
    brancherPays(f, () => {});
    const etat = (t: string, err = false) => { const p = f.querySelector('.etat-compte')!; p.textContent = t; p.className = `etat-compte ${err ? 'erreur' : ''}`; };
    f.querySelector('[data-recharger]')?.addEventListener('click', () => { fermerFenetre(); void rechargerProgression(); });
    f.querySelector('[data-changer]')!.addEventListener('click', () => void changerDeCompte(etat));
    // Un seul compte, deux façons d'y entrer (06/12/2026) : le mot de passe s'ajoute au compte Google lui-même.
    const boutonMdp = f.querySelector<HTMLButtonElement>('[data-mot-de-passe]');
    const formMdp = f.querySelector<HTMLFormElement>('[data-form-mdp]');
    if (boutonMdp && formMdp) {
      const montrer = () => { if (formMdp.hidden) boutonMdp.hidden = false; }; // pas par-dessus le formulaire déjà ouvert
      void fournisseursDuCompte().then((l) => { if (!l.includes('password')) montrer(); }).catch(montrer);
      boutonMdp.addEventListener('click', () => { boutonMdp.hidden = true; formMdp.hidden = false; formMdp.querySelector('input')?.focus(); });
      formMdp.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const mdp = formMdp.querySelector<HTMLInputElement>('input')!.value;
        if (mdp.length < 6) return etat(messageErreur(new Error('Firebase : WEAK_PASSWORD')), true);
        const b = formMdp.querySelector<HTMLButtonElement>('button')!; b.disabled = true;
        try {
          await ajouterMotDePasse(mdp);
          formMdp.hidden = true;
          etat(`Mot de passe ajouté ! Tu peux aussi te connecter avec ${compte.email} et ce mot de passe : c'est le même compte.`);
        } catch (err) { etat(messageErreur(err), true); b.disabled = false; }
      });
    }
    f.querySelector('[data-reessayer]')?.addEventListener('click', () => { modeRetour = true; void retrouverCollection(); });
    f.querySelector('[data-deconnexion]')!.addEventListener('click', () => {
      deconnexion();
      fenetreCompte('');
    });
    return;
  }
  const f = ouvrirFenetre(`
    <h2>${retour ? 'Retrouver mon compte' : 'Mon compte'}</h2>
    ${message ? `<p class="erreur">${echap(message)}</p>` : ''}
    ${retour ? '<p>Connecte-toi avec ton compte pour <b>retrouver ta collection</b>, ton pseudo et ta progression.</p>' : '<p>Crée un compte gratuit pour <b>ne jamais perdre ta collection</b> et la retrouver sur tous tes appareils. Elle sera sauvegardée en ligne automatiquement.</p>'}
    ${retour ? '' : '<label class="case-age" data-zone-age><input type="checkbox" data-age> J\'ai 15 ans ou plus, ou un de mes parents est d\'accord pour que je crée ce compte.</label>'}
    ${FIREBASE.googleClientId ? `<div class="bouton-google" aria-label="Continuer avec Google"></div>${GUIDE_GOOGLE}<p class="separateur"><span>ou</span></p>` : ''}
    <form class="form-compte" novalidate>
      ${retour ? '' : `<div class="onglets-compte" role="tablist">
        <button type="button" class="actif" data-mode="creer" role="tab" aria-selected="true">Créer un compte</button>
        <button type="button" data-mode="connexion" role="tab" aria-selected="false">J'ai déjà un compte</button>
      </div>`}
      <label>E-mail<input type="email" name="email" autocomplete="email" required></label>
      <label>Mot de passe<input type="password" name="mdp" autocomplete="${retour ? 'current' : 'new'}-password" minlength="6" required>${retour ? '' : '<small>6 caractères au moins</small>'}</label>
      <button class="principal" type="submit" data-valider>${retour ? 'Me connecter' : 'Créer mon compte'}</button>
      <button class="lien" type="button" data-oubli${retour ? '' : ' hidden'}>Mot de passe oublié ?</button>
      <p class="etat-compte" role="status"></p>
    </form>
    <p class="note">Ton e-mail sert seulement à te connecter. Il n'est jamais montré aux autres joueurs.</p>
    <button class="lien" data-fermer>Fermer</button>`, true);
  let mode: 'creer' | 'connexion' = retour ? 'connexion' : 'creer';
  // Comptes et moins de 15 ans (29/11/2026) : en France, un compte qui garde un e-mail demande
  // 15 ans ou l'accord d'un parent. La case est demandée pour créer un compte, pas pour se connecter.
  const ageOk = () => !!f.querySelector<HTMLInputElement>('[data-age]')?.checked;
  const form = f.querySelector<HTMLFormElement>('.form-compte')!;
  const etat = (t: string, erreur = false) => { const p = f.querySelector('.etat-compte')!; p.textContent = t; p.className = `etat-compte ${erreur ? 'erreur' : ''}`; };
  f.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode as typeof mode;
    f.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((x) => { x.classList.toggle('actif', x === b); x.setAttribute('aria-selected', String(x === b)); });
    f.querySelector<HTMLButtonElement>('[data-valider]')!.textContent = mode === 'creer' ? 'Créer mon compte' : 'Me connecter';
    f.querySelector<HTMLButtonElement>('[data-oubli]')!.hidden = mode === 'creer';
    const zoneAge = f.querySelector<HTMLElement>('[data-zone-age]');
    if (zoneAge) zoneAge.hidden = mode !== 'creer';
    form.querySelector<HTMLInputElement>('[name=mdp]')!.autocomplete = mode === 'creer' ? 'new-password' : 'current-password';
    etat('');
  }));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const email = form.querySelector<HTMLInputElement>('[name=email]')!.value;
    const mdp = form.querySelector<HTMLInputElement>('[name=mdp]')!.value;
    const bouton = form.querySelector<HTMLButtonElement>('[data-valider]')!;
    if (mode === 'creer' && !ageOk()) return etat(MESSAGE_AGE, true);
    bouton.disabled = true;
    etat(mode === 'creer' ? 'Création du compte…' : 'Connexion…');
    try {
      if (mode === 'creer') await creerCompteEmail(email, mdp); else await connexionEmail(email, mdp);
      await apresConnexion(mode === 'creer' ? 'Compte créé ! Ta collection est maintenant sauvegardée en ligne.' : 'Connecté ! ');
    } catch (err) {
      etat(messageErreur(err), true);
      bouton.disabled = false;
    }
  });
  f.querySelector('[data-oubli]')!.addEventListener('click', async () => {
    const email = form.querySelector<HTMLInputElement>('[name=email]')!.value;
    if (!email) return etat('Écris d\'abord ton e-mail.', true);
    try { await motDePasseOublie(email); etat('Un e-mail pour choisir un nouveau mot de passe vient d\'être envoyé.'); } catch (err) { etat(messageErreur(err), true); }
  });
  const zone = f.querySelector<HTMLElement>('.bouton-google');
  // Google crée le compte s'il n'existe pas : même condition d'âge, sauf dans l'onglet « J'ai déjà un compte ».
  if (zone) brancherGoogle(zone, (err) => etat(err, true), () => mode !== 'creer' || ageOk());
}

async function apresConnexion(message: string) {
  if (modeRetour) return retrouverCollection();
  fermerFenetre();
  await synchroniser(true);
  if (document.querySelector('.voile')) return; // le joueur choisit sa sauvegarde
  route(); // le menu affiche maintenant « Sauvegardé »
  programmerPublication(S.collection, 500); // les points du mois entrent dans le classement
  void verifierParrainage(); // filleul : le parrain reçoit son cadeau
  fenetreCompte(message.trim() || 'Connecté !');
}

// Connexion depuis un nouvel appareil : on reprend la collection du compte. Un compte qui a une
// sauvegarde prouve que le joueur a déjà été invité : plus besoin du code d'invitation.
async function retrouverCollection() {
  let enLigne: SauvegardeEnLigne | null;
  try { enLigne = await lireEnLigne(); } catch (err) {
    fermerFenetre();
    return fenetreCompte(`Ta collection n'a pas pu être chargée. Vérifie ta connexion internet et réessaie. (${err instanceof Error ? err.message : 'erreur'})`, true, true);
  }
  if (!enLigne?.code && changementEnCours) {
    // Changement de compte vers un compte sans collection : on repart d'une collection neuve.
    changementEnCours = false;
    fermerFenetre();
    accorderInvitation();
    await synchroniser(true, null, true);
    return annoncer('Compte connecté', '#', 'Ce compte n\'a pas encore de collection : choisis ton pseudo pour commencer.');
  }
  if (!enLigne?.code) {
    // Compte sans sauvegarde : on n'y envoie rien de ce téléphone vide.
    const suite = invitationOk() ? 'Choisis ton pseudo pour commencer : ta collection y sera sauvegardée.' : 'Entre ton code d\'invitation pour commencer.';
    fermerFenetre();
    return fenetreCompte(`Ce compte n'a pas encore de collection. ${suite}`);
  }
  fermerFenetre();
  accorderInvitation();
  await synchroniser(true, enLigne, changementEnCours);
  changementEnCours = false;
  if (document.querySelector('.voile')) return; // deux sauvegardes : le joueur choisit
  route();
  programmerPublication(S.collection, 500);
  void verifierParrainage();
  if (S.collection.coach) annoncer(`Bon retour, Coach ${S.collection.coach} !`, '#', 'Ta collection est de retour sur cet appareil.');
}

// ---------- Aide à la connexion Google, recharger, changer de compte (29/11/2026) ----------

// Petit guide : sur iPhone, Google propose parfois une « clé d'accès » qui échoue, puis « Réessayer »
// mène à une page « 400 » sans issue (vécu par Corentin le 29/11/2026).
const GUIDE_GOOGLE = `<details class="guide-connexion">
  <summary>Un souci pour te connecter avec Google ?</summary>
  <ol>
    <li>Si Google affiche « Cette clé d'accès ne peut pas encore être utilisée », ne touche pas « Réessayer » : choisis <b>« Essayer une autre méthode »</b> (ou saisis ton adresse), puis entre le <b>mot de passe de ton compte Google</b>.</li>
    <li>Si une page « 400 » ou une erreur s'affiche, ferme-la avec la croix, puis touche à nouveau « Continuer avec Google ».</li>
    <li>Toujours bloqué ? Ouvre le jeu dans Safari (ou Chrome) plutôt que depuis l'icône, et connecte-toi là.</li>
    <li>Une fois connecté, dans « Mon compte », touche « Ajouter un mot de passe » : tu pourras ensuite te connecter aussi avec ton e-mail et ce mot de passe.</li>
  </ol>
</details>`;

// Relit la collection du compte (après un échec au lancement).
export async function rechargerProgression() {
  annoncer('Chargement de ta progression…', '#', 'Un instant.');
  await synchroniser(false);
  if (etatSynchro === 'echec') return fenetreCompte('Ta collection n\'a pas pu être chargée. Vérifie ta connexion internet et réessaie.', false, true);
  route();
  annoncer('Progression chargée', '#profil', 'Ta collection est à jour.');
}

// Changer de compte : la collection actuelle est d'abord enregistrée sur le compte connecté ; puis le
// joueur se connecte à l'autre compte, dont la collection est reprise sans rien demander.
let changementEnCours = false;
export async function changerDeCompte(etat: (t: string, erreur?: boolean) => void = () => {}) {
  if (compteActuel()) {
    etat('Enregistrement de ta collection sur ce compte…');
    const ok = (await ecrireEnLigne(S.collection).catch(() => false)) === true;
    if (!ok) return etat('Ta collection n\'a pas pu être enregistrée en ligne (pas de réseau ?). Réessaie avant de changer de compte, pour ne rien perdre.', true);
    deconnexion();
    changementEnCours = true;
    fermerFenetre();
    return fenetreCompte('Ta collection est bien enregistrée sur ton ancien compte. Connecte-toi au compte que tu veux utiliser.', true);
  }
  // Sans compte : la collection de ce téléphone serait remplacée.
  const f = ouvrirFenetre(`
    <h2>Changer de compte</h2>
    <p class="alerte">Ta collection actuelle n'est enregistrée que sur ce téléphone : elle sera remplacée par celle du compte auquel tu te connectes.</p>
    <p>Pour la garder, crée d'abord un compte : elle y sera sauvegardée.</p>
    <button class="principal" data-creer>Créer un compte pour la garder</button>
    <button class="secondaire" data-remplacer>Me connecter quand même</button>
    <button class="lien" data-fermer>Annuler</button>`, true);
  f.querySelector('[data-creer]')!.addEventListener('click', () => { fermerFenetre(); fenetreCompte(); });
  f.querySelector('[data-remplacer]')!.addEventListener('click', () => { changementEnCours = true; fermerFenetre(); fenetreCompte('', true); });
}

// ---------- Bouton « Continuer avec Google » (Google Identity Services) ----------

type Google = { accounts: { id: { initialize: (o: object) => void; renderButton: (el: HTMLElement, o: object) => void } } };
let chargement: Promise<Google> | null = null;
function chargerGoogle(): Promise<Google> {
  const w = window as unknown as { google?: Google };
  if (w.google?.accounts) return Promise.resolve(w.google);
  chargement ??= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => (w.google ? ok(w.google) : ko(new Error('Google indisponible')));
    s.onerror = () => { chargement = null; ko(new Error('Google indisponible')); };
    document.head.append(s);
  });
  return chargement;
}

const MESSAGE_AGE = 'Coche d\'abord la case : il faut avoir 15 ans ou plus, ou l\'accord d\'un parent, pour créer un compte.';

function brancherGoogle(zone: HTMLElement, erreur: (t: string) => void, autorise: () => boolean = () => true) {
  chargerGoogle().then((g) => {
    g.accounts.id.initialize({
      client_id: FIREBASE.googleClientId,
      callback: async (r: { credential: string }) => {
        if (!autorise()) return erreur(MESSAGE_AGE);
        try {
          await connexionGoogle(r.credential, location.origin + location.pathname);
          await apresConnexion('Connecté avec Google ! Ta collection est sauvegardée en ligne.');
        } catch (err) { erreur(messageErreur(err)); }
      },
    });
    g.accounts.id.renderButton(zone, { theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', locale: 'fr', width: 280 });
  }).catch(() => { zone.innerHTML = '<p class="note">Connexion Google indisponible pour le moment : utilise ton e-mail.</p>'; });
}

// ---------- Proposition dans le menu, après quelques victoires ----------

export function bandeauCompte(): string {
  if (compteActuel()) return '';
  if (S.collection.victoires < VICTOIRES_PROPOSITION || S.collection.menusVus.includes(MARQUE_PROPOSITION)) return '';
  return `<div class="bandeau-compte"><p>${icone('cadenas')} <b>Ne perds jamais ta collection.</b> Crée un compte gratuit : elle sera sauvegardée en ligne et tu la retrouveras sur tous tes appareils.</p>
    <div class="bc-boutons"><button class="principal" data-compte-oui>Créer mon compte</button><button class="lien" data-compte-non>Plus tard</button></div></div>`;
}

export function brancherBandeauCompte(racine: ParentNode) {
  const fermer = () => { if (!S.collection.menusVus.includes(MARQUE_PROPOSITION)) S.collection.menusVus.push(MARQUE_PROPOSITION); sauver(S.collection); racine.querySelector('.bandeau-compte')?.remove(); };
  racine.querySelector('[data-compte-oui]')?.addEventListener('click', () => { fermer(); fenetreCompte(); });
  racine.querySelector('[data-compte-non]')?.addEventListener('click', fermer);
}

// Petit indicateur dans l'en-tête du menu.
// « J'ai déjà un compte » sur les premiers écrans (code d'invitation, pseudo) d'un nouvel appareil.
export const lienCompteExistant = () => '<p class="compte-existant">Déjà joué sur un autre téléphone ou navigateur ? <button class="lien" type="button" data-compte-existant>J\'ai déjà un compte</button></p>';
export function brancherCompteExistant(racine: ParentNode) {
  racine.querySelector('[data-compte-existant]')?.addEventListener('click', () => fenetreCompte('', true));
}

// Bouton « Mon compte » sous le pseudo, dans le menu (27/11/2026) : toujours visible. Connecté, il
// montre l'état de la sauvegarde en ligne ; sinon il invite à protéger sa collection.
export const indicateurCompte = () => (compteActuel()
  ? '<button class="bouton-compte connecte" data-mon-compte>👤 Mon compte · <span class="etat-cloud">☁ Sauvegardé ✓</span></button>'
  : '<button class="bouton-compte" data-mon-compte>👤 Mon compte · <span>non sauvegardé</span></button>');
