// Profil du joueur (28/11/2026) : en touchant son pseudo dans l'accueil. Compte (sauvegarde en
// ligne, connexion), pseudo, statistiques, pays et créateur soutenu.

import { monBadge } from './tag-club';
import { blocMesReactions } from '../reactions';
import { DIVISIONS, nationsCarriere, scoreSaison, texteSaison } from '../classement';
import { niveauClub, niveauCompte, sauver } from '../collection';
import { compteCollections, doublesToutes } from './collection';
import { compteActuel } from '../compte';
import { ICONE_DIVISION, brancherPays, choixPays, pastilleMonBadge } from './classement';
import { changerDeCompte, etatSynchro, fenetreCompte, indicateurCompte, rechargerProgression } from './compte';
import { fenetreReglagesSon } from './reglages-son';
import { changerReglages, reglages, vibrationsPossibles } from '../son';
import { fenetreNotifications } from './notifications';
import { bandeauAvis, brancherAvis, fenetreAvis } from './avis';
import { brancherPiedMenu, piedMenu } from './beta';
import { icone } from './icones';
import { REGLES } from '../../moteur/config';
import { lireStyleCarte, styleCarteSuivant } from '../../moteur/carte-monde';
import { blocBadges, blocStats, brancherBadges } from './badges';
import { badgesGagnes, noterDivision, prochainBadge, statsPubliques } from '../stats-joueur';
import { VERSION } from '../nouveautes';
import { DEV, estAdmin } from '../dev';
import { adminConnu, ficheAdminManquante } from '../admin';
import { sessionActuelle } from '../firebase';
import { blocAdminCredit, brancherAdminCredit, textePass, verifierPortefeuille } from './portefeuille';
import { blocAdminEvenement, brancherAdminEvenement } from './evenements';
import { blocAdminTournoi, brancherAdminTournoi } from './tournoi-noel';
import { blocAdminChampionnat, brancherAdminChampionnat } from './championnat';
import { S, app, echap, enTete, pastilleNiveau, pastilleSaisons } from './commun';
import { changerInvitations, invitationsActivees } from '../invitations-classe';
import { changerReglageCoupDePouce, coupDePouceEnMarche } from './coup-de-pouce';

const ligne = (titre: string, valeur: string) => `<div class="pf-ligne"><span>${titre}</span><b>${valeur}</b></div>`;
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

// Raccourci du tableau de bord (03/12/2026, demande de Corentin) : ouvre le Profil directement sur le bloc
// « Administration : tournoi en ligne ».
let viserTournoi = false;
export function allerAuBlocTournoi() { viserTournoi = true; location.hash = '#profil'; }
// Bouton « menu » de l'accueil (étape 2, 04/12/2026) : ouvre le Profil sur le menu « Plus », déplié.
let viserPlus = false;
export function allerAuMenuPlus() { viserPlus = true; location.hash = '#profil'; }


// Une page (19/12/2026) : le profil en rubriques ; à gauche l'identité et la liste des rubriques, à droite la rubrique choisie.
const RUBRIQUES: [string, string][] = [['chiffres', 'Mes chiffres'], ['reactions', 'Mes réactions'], ['compte', 'Compte'], ['reglages', 'Réglages'], ['plus', 'Plus']];
let rubrique = 'chiffres';
const rub = (id: string) => `<div class="pf-rub" data-rub="${id}"${id === rubrique ? '' : ' hidden'}>`;

export function ecranProfil() {
  const c = S.collection;
  noterDivision(c);
  const compte = compteActuel();
  const div = DIVISIONS[c.classement.division];
  const soutenu = c.createurs.find((x) => x.code === c.createurSoutenu);
  app.innerHTML = `
    <main class="sous-menu profil">
      ${enTete('Mon profil', 'Ton compte, ton pseudo et tes chiffres.', '#')}
      <div class="pf-gauche">
      <section class="bloc pf-tete">
        <span class="avatar" aria-hidden="true">${echap((c.coach ?? '?').slice(0, 1).toUpperCase())}</span>
        <div><small>Coach</small><b class="pf-nom">${monBadge()}${echap(c.coach ?? '')}</b>
          <span>${pastilleNiveau(niveauCompte(c))}${pastilleSaisons(c.saison.terminees)}${pastilleMonBadge()}</span>
          ${indicateurCompte()}</div>
      </section>
      ${bandeauAvis()}
      <nav class="pf-nav" aria-label="Rubriques du profil">${RUBRIQUES.map(([id, nom]) => `<button type="button" data-pf-rub="${id}" aria-pressed="${id === rubrique}">${nom}</button>`).join('')}</nav>
      </div>
      ${rub('chiffres')}
      ${blocStats(statsPubliques(c))}
      ${blocBadges(badgesGagnes(c), 'Badges', prochainBadge(c))}
      <section class="bloc">
        <h2>Statistiques</h2>
        <div class="pf-stats">
          ${ligne('Niveau de compte', String(niveauCompte(c)))}
          ${(() => { const l = compteCollections(); const n = l.reduce((a, x) => a + x.n, 0), t = l.reduce((a, x) => a + x.total, 0);
            return ligne('Cartes (toutes collections)', `${n}/${t} · ${pluriel(doublesToutes(), 'double')}`) + l.map((x) => ligne(`· ${x.nom}`, `${x.n}/${x.total}`)).join(''); })()}
          ${ligne('Victoires', String(c.victoires))}
          ${ligne('Médailles', String(c.medailles))}
          ${ligne('Mon Club', `niveau ${niveauClub(c)}`)}
          ${ligne('Division en ligne', `${ICONE_DIVISION[div?.id ?? ''] ?? ''} ${echap(div?.nom ?? '')} · ${c.classement.points} pts ce mois`)}
          ${ligne('Victoires contre l\'ordinateur fort', String(c.palmares.fort))}
          ${ligne('Saison sportive', texteSaison(scoreSaison(c), nationsCarriere(c)))}
          ${ligne('Carrières terminées', String(c.carrieres))}
          ${ligne('Challenges ce mois', pluriel(c.challenges.points, 'point'))}
          ${ligne('Mode histoire', `quête ${Math.min(c.histoire.etape + 1, 33)} sur 33`)}
        </div>
      </section>
      </div>
      ${rub('reactions')}
      ${blocMesReactions(c)}
      </div>
      ${rub('compte')}
      <section class="bloc">
        <h2>Compte</h2>
        ${compte
          ? `<p>${icone('sauvegarde')} Connecté avec ${compte.fournisseur === 'google.com' ? 'Google' : 'ton e-mail'} : <b>${echap(compte.email)}</b></p>
             <p class="note">Ta collection est sauvegardée en ligne automatiquement. Sur un autre appareil, connecte-toi avec ce compte pour tout retrouver.</p>`
          : `<p class="alerte">⚠ Ta collection n'est enregistrée que sur cet appareil.</p>
             <p class="note">Sur iPhone, Safari peut effacer les données d'un site après quelques jours sans visite. Crée un compte gratuit pour ne jamais perdre ta collection.</p>`}
        ${estAdmin() ? `<p class="note">🛠 Compte administrateur · outils de test ${DEV ? '<b>activés</b> (pour les retirer : ajoute ?nodev à l\'adresse du jeu)' : 'désactivés (pour les activer : ajoute ?dev à l\'adresse du jeu)'}.</p>` : ''}
        ${compte && etatSynchro === 'echec' ? '<p class="alerte">Ta collection en ligne n\'a pas pu être chargée.</p><button class="principal" data-pf-recharger>Recharger ma progression</button>' : ''}
        <button class="${compte ? 'secondaire' : 'principal'}" data-pf-compte>${compte ? 'Gérer mon compte' : 'Créer un compte'}</button>
        ${compte
          ? '<button class="secondaire" data-pf-changer>Changer de compte</button>'
          : '<button class="secondaire" data-pf-retour>J\'ai déjà un compte : récupérer ma progression</button>'}
      </section>
      ${textePass() ? `<section class="bloc pf-pass"><h2>Pass mensuel</h2><p>⭐ ${textePass()}.</p></section>` : ''}
      ${adminConnu() ? blocAdminCredit() + blocAdminEvenement() + blocAdminTournoi() + blocAdminChampionnat() : ficheAdminManquante() ? blocFicheAdminManquante() : ''}
      <section class="bloc">
        <h2>Pseudo</h2>
        <p>Tes amis et les classements te voient sous le nom <b>${echap(c.coach ?? '')}</b>.</p>
        <a class="secondaire lien-bouton" href="#pseudo">Changer de pseudo</a>
      </section>
      <section class="bloc">
        <h2>Pays</h2>
        <div data-pf-pays>${choixPays()}</div>
        <p class="note">Pour le classement par pays.</p>
      </section>
      <section class="bloc">
        <h2>Créateur soutenu</h2>
        <p>${soutenu ? `${icone('createur')} Tu soutiens <b>${echap(soutenu.nom)}</b>.` : 'Tu ne soutiens encore aucun créateur.'}</p>
        <a class="secondaire lien-bouton" href="#challenges">${soutenu ? 'Voir ses défis' : 'Entrer un code créateur'}</a>
      </section>
      </div>
      ${rub('reglages')}
      <section class="bloc pf-reglages">
        <h2>Réglages</h2>
        ${bascule('data-pf-son', `${icone('son', 'pf-ico')} Son`, reglages().son)}
        ${vibrationsPossibles() ? bascule('data-pf-vib', 'Vibrations', reglages().vibrations) : ''}
        <button type="button" class="pf-interrupteur" data-pf-volume><span>${icone('son', 'pf-ico')} Volume et essai du son</span><i aria-hidden="true">›</i></button>
        ${bascule('data-pf-conseils', '<img class="pf-ico" src="personnages/darius/visage.webp" alt="" width="22" height="22"> Conseils de Darius', coupDePouceEnMarche())}
        <button type="button" class="pf-interrupteur" data-pf-avatar><span><img class="pf-ico" src="ui/joueur-${c.avatar === 'lutteuse' ? 'lutteuse' : 'lutteur'}.webp" alt="" width="22" height="22"> Mon personnage</span><b data-pf-avatar-nom>${c.avatar === 'lutteuse' ? 'Lutteuse' : c.avatar === 'lutteur' ? 'Lutteur' : 'À choisir'}</b></button>
        ${bascule('data-pf-bulles', 'Bulles de dialogue en couleurs vives', c.bulles === 'vif')}
        <button type="button" class="pf-interrupteur" data-pf-carte><span>${icone('monde-carte', 'pf-ico')} Style de la carte</span><i>${REGLES.monde.carteGrande.nomsStyles[lireStyleCarte(c.carteStyle)]} ›</i></button>
        <button type="button" class="pf-interrupteur" data-pf-notifs><span>${icone('notification', 'pf-ico')} Notifications</span><i aria-hidden="true">›</i></button>
        <div class="pf-interrupteur fixe"><span>Langue</span><span class="pf-langues"><b>Français</b><small>English · bientôt</small></span></div>
        <div class="pf-interrupteur fixe"><span>Version</span><b>Bêta ${VERSION}</b></div>
        <a class="pf-interrupteur" href="#support"><span><img class="pf-ico" src="personnages/jarvis/visage-sourire.webp" alt="" width="22" height="22"> Aide et support (JARVIS)</span><i aria-hidden="true">›</i></a>
        <button type="button" class="pf-interrupteur" data-pf-avis><span>${icone('parrainage', 'pf-ico')} Contact : donner mon avis</span><i aria-hidden="true">›</i></button>
      </section>
      <section class="bloc">
        <h2>Invitations au combat classé</h2>
        ${bascule('data-pf-invitations', '⚔️ Me prévenir quand un joueur cherche un adversaire classé', invitationsActivees())}
        <p class="note">Une petite fenêtre « Combattre » s'affiche en haut de l'écran (jamais pendant un combat, un dialogue ou une récompense). Le premier qui la touche affronte ce joueur.</p>
      </section>
      </div>
      ${rub('plus')}
      ${piedMenu()}
      </div>
    </main>`;
  brancherPays(app.querySelector('[data-pf-pays]')!, () => {});
  brancherBadges(app, badgesGagnes(c));
  app.querySelector('[data-pf-compte]')!.addEventListener('click', () => fenetreCompte());
  app.querySelector('[data-mon-compte]')?.addEventListener('click', () => fenetreCompte());
  brancherAdminCredit(app);
  brancherAdminEvenement(app);
  brancherAdminTournoi(app);
  brancherAdminChampionnat(app);
  // Les rubriques : on change de rubrique sans redessiner l'écran.
  app.querySelectorAll<HTMLButtonElement>('[data-pf-rub]').forEach((b) => b.addEventListener('click', () => {
    rubrique = b.dataset.pfRub!;
    app.querySelectorAll<HTMLElement>('.pf-rub').forEach((r) => { r.hidden = r.dataset.rub !== rubrique; });
    app.querySelectorAll<HTMLButtonElement>('[data-pf-rub]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  if (viserPlus) {
    rubrique = 'plus';
    app.querySelectorAll<HTMLElement>('.pf-rub').forEach((r) => { r.hidden = r.dataset.rub !== 'plus'; });
    app.querySelectorAll<HTMLButtonElement>('[data-pf-rub]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.pfRub === 'plus')));
    viserPlus = false;
    const plus = app.querySelector<HTMLDetailsElement>('.pied-plus');
    if (plus) { plus.open = true; requestAnimationFrame(() => plus.scrollIntoView({ behavior: 'smooth', block: 'start' })); }
  }
  if (viserTournoi) {
    viserTournoi = false;
    const bloc = app.querySelector<HTMLElement>('.admin-tournoi');
    if (bloc) requestAnimationFrame(() => { bloc.scrollIntoView({ behavior: 'smooth', block: 'start' }); bloc.classList.add('tb-vise'); });
  }
  void verifierPortefeuille();
  basculer('[data-pf-invitations]', () => { changerInvitations(!invitationsActivees()); return invitationsActivees(); });
  app.querySelector('[data-pf-recharger]')?.addEventListener('click', () => void rechargerProgression());
  app.querySelector('[data-pf-changer]')?.addEventListener('click', () => void changerDeCompte());
  app.querySelector('[data-pf-retour]')?.addEventListener('click', () => fenetreCompte('', true));
  // Refonte 2 (06/12/2026) : son et vibrations en interrupteurs ; le volume et l'essai restent dans leur fenêtre.
  // Mon personnage (monde ouvert) : un appui passe de Lutteur à Lutteuse, et inversement.
  app.querySelector<HTMLButtonElement>('[data-pf-avatar]')?.addEventListener('click', (ev) => {
    c.avatar = c.avatar === 'lutteur' ? 'lutteuse' : 'lutteur';
    sauver(c);
    const b = ev.currentTarget as HTMLButtonElement;
    b.querySelector('[data-pf-avatar-nom]')!.textContent = c.avatar === 'lutteuse' ? 'Lutteuse' : 'Lutteur';
    b.querySelector('img')!.src = `ui/joueur-${c.avatar}.webp`;
  });
  app.querySelector<HTMLButtonElement>('[data-pf-carte]')?.addEventListener('click', (ev) => { c.carteStyle = styleCarteSuivant(c.carteStyle); sauver(c); (ev.currentTarget as HTMLElement).querySelector('i')!.textContent = `${REGLES.monde.carteGrande.nomsStyles[c.carteStyle]} ›`; });
  basculer('[data-pf-bulles]', () => { c.bulles = c.bulles === 'vif' ? 'sombre' : 'vif'; sauver(c); return c.bulles === 'vif'; });
  basculer('[data-pf-son]', () => changerReglages({ son: !reglages().son }).son);
  basculer('[data-pf-vib]', () => changerReglages({ vibrations: !reglages().vibrations }).vibrations);
  app.querySelector('[data-pf-volume]')!.addEventListener('click', () => fenetreReglagesSon());
  app.querySelector('[data-pf-notifs]')!.addEventListener('click', () => fenetreNotifications());
  // Conseils de Darius (06/12/2026) : actifs les 10 premiers jours, puis à rallumer ici (ou à couper).
  basculer('[data-pf-conseils]', () => { changerReglageCoupDePouce(coupDePouceEnMarche() ? 'non' : 'oui'); return coupDePouceEnMarche(); });
  app.querySelector('[data-pf-avis]')!.addEventListener('click', () => fenetreAvis());
  // Depuis le 30/11/2026, l'invitation « Donner mon avis » et le menu « Plus » sont ici (plus sur l'accueil).
  brancherAvis();
  brancherPiedMenu();
  window.scrollTo(0, 0);
}

// Refonte 2 (06/12/2026) : un réglage oui/non en interrupteur à bascule (maquette Compte.dc.html).
// attr : l'attribut qui repère la ligne ; le texte peut contenir une icône.
function bascule(attr: string, texte: string, actif: boolean): string {
  return `<button type="button" class="pf-interrupteur" role="switch" aria-checked="${actif}" ${attr}><span>${texte}</span><i class="bascule" aria-hidden="true"></i></button>`;
}
// Branche un interrupteur : changer() applique le réglage et renvoie son nouvel état.
function basculer(sel: string, changer: () => boolean) {
  app.querySelector<HTMLButtonElement>(sel)?.addEventListener('click', (ev) => {
    (ev.currentTarget as HTMLButtonElement).setAttribute('aria-checked', String(changer()));
  });
}

// Double vérification de l'administrateur (30/11/2026) : e-mail reconnu, mais fiche admins/<identifiant>
// absente ou sans le bon e-mail. Explique à Corentin comment la créer (une seule fois).
function blocFicheAdminManquante(): string {
  const s = sessionActuelle();
  return `<section class="bloc admin-credit">
    <h2>🛠 Administration : une étape à faire</h2>
    <p class="note">Ton e-mail est reconnu, mais il manque ta <b>fiche administrateur</b> dans Firebase (double vérification). Sans elle, le tableau de bord et « Créditer un joueur » restent fermés.</p>
    <p class="note">Console Firebase → Firestore Database → collection <b>admins</b> → « Ajouter un document » :</p>
    <p class="note">ID du document :</p><p><code>${echap(s?.uid ?? '')}</code></p>
    <p class="note">Un champ nommé <b>email</b>, de type texte (string), avec pour valeur :</p><p><code>${echap(s?.compte?.email ?? '')}</code></p>
    <p class="note">Enregistre, puis ferme et relance le jeu.</p>
  </section>`;
}
