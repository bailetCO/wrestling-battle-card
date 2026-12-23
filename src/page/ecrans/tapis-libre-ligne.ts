// Le Tapis Libre à deux, en ligne (Corentin, 19/12/2026) : le salon (créer une salle ou en rejoindre une) et la salle, vue d'un
// téléphone. Le dialogue est dans src/moteur/tapis-libre-ligne.ts, le fil dans ../tapis-fil.ts (relais publics, rien chez nous),
// l'écran du combat dans ../tapis-libre/jeu.ts (on lui donne un meneur). Chacun vient avec son lutteur de Mon lutteur (tenue ou
// skin, tag du club, célébration). Étape 3 (QCM du 19/12/2026, « quêtes + récompenses ») : la fin d'une partie compte une fois
// (src/moteur/tapis-deux-compte.ts) : médailles et boosters du jour, quêtes « en ligne », quête du jour, événements, histoire.
import { REGLES, modeleApercu, objetPorte, objetsCasier, skinPorte, skinsProposes, trouverSkin } from '../../moteur';
import { creerHasard } from '../../moteur/hasard';
import { lireAvatar } from '../../moteur/monde';
import type { Mode } from '../../moteur/tapis-libre';
import { encoderLigne, HoteLibre, InviteLibre, lireMessageHoteLibre, lireMessageInviteLibre, type PhaseLigne, type Profil, type ReglageLigne } from '../../moteur/tapis-libre-ligne';
import { cheminImage } from '../../moteur/menu-principal';
import type { Role } from '../enligne';
import { NOMS_MODELES_JEU } from '../noms-modeles';
import { jouer } from '../son';
import { codeTapisValide, filLocal, filRelais, filRobot, nouveauCodeTapis, type FilTapis } from '../tapis-fil';
import { TEXTES_FIL, derniereMesure, filEssai, filFirebase, filMesure, noterMesure } from '../fil-option';
import { versionApercu } from '../canal';
import { GABARIT_TAPIS } from '../tapis-libre/gabarit';
import { demarrerTapisLibre, type MeneurLigne } from '../tapis-libre/jeu';
import '../tapis-libre/tapis-libre.css';
import { acces, relaisPerso } from './amis';
import { S, app, echap, moiNom, nouvelleGraine } from './commun';
import { coucherEcran } from './menu-principal';
import { majAffichageMonde } from './monde';
import { ouvrirPause } from '../pause';
import { diagnosticPause } from '../diagnostic-pause';
import { contexteSkins } from './skins';
import { badgeTag } from './tag-club';
import { bilanTapisDeux, cleTapisDeux, resultatLigne, type RaisonFinLigne } from '../../moteur/tapis-deux-compte';
import { MAX_RECOMPENSES_EN_LIGNE, consoler, recompenser, sauver } from '../collection';
import { baremeTapis, issueClasseTapis, texteFinClasse } from '../../moteur/classe-tapis';
import { noterFin } from '../combats-classes';
import { combatEnLigneClassement } from './fin';
import { histoire, mettreEnBoite, quete } from './progression';
import { verifierLuttes } from '../luttes-deblocage';
import { charger, tagLicence } from './tapis-libre';
import { garderChargement, type GardeChargement } from '../tapis-libre/garde-chargement';
import { inviterSalle, texteApresInvitation } from '../lien-salle';
import { texteRechercheSalle } from './connexion-salle';

const L = REGLES.combat3d.tapisLibre.ligne, TL = REGLES.primeTime.tapis;
const IMG = import.meta.env?.BASE_URL ?? './';
const maintenant = () => performance.now() / 1000;
const NOMS_MODES: Record<Mode, string> = { libre: 'Lutte libre', folk: 'Folkstyle', reflexe: 'Réflexe' };
/** Le sujet du fil : deux salles de même code, dans deux modes de jeu, ne se croisent pas. */
const SUJET = 'tapislibre';

/** Le modèle 3D de mon lutteur : le skin porté, sinon mon personnage dans sa tenue (comme l'aperçu de Mon lutteur). */
export function monModele(): string {
  const c = contexteSkins(NOMS_MODELES_JEU);
  const porte = objetPorte(objetsCasier(S.collection.tenues, skinsProposes(c), skinPorte(S.collection.skin, c)?.id ?? null, S.collection.casierFavoris));
  return modeleApercu(porte, lireAvatar(S.collection.avatar) ?? 'lutteur', porte?.skin ? trouverSkin(porte.skin)?.modele : undefined);
}
function monProfil(): Profil {
  const club = S.collection.identiteClub;
  return { nom: moiNom(), modele: monModele(), tag: club?.tag ?? '', couleurs: club?.tag ? [club.couleurs[0], club.couleurs[1]] : ['', ''], celebration: S.collection.celebration ?? '' };
}

let enCours: { arreter: () => void } | null = null;
/** Où l'on revient en quittant le salon (l'écran Tapis Libre). */
let retourSalon: () => void = () => { location.hash = TL.adresse; };

// ---------- Le salon : créer une salle, ou en rejoindre une ----------

/** Le salon « Entre amis » du Tapis Libre. `retour` : où l'on revient avec « Retour ». */
export function ecranSalonTapisLibre(retour?: () => void, message = ''): void {
  enCours?.arreter();
  if (retour) retourSalon = retour;
  let mode: Mode = 'libre', sol = false;
  const ailleurs = acces() === 'ailleurs';
  app.innerHTML = `<main class="pt-menu pt-ecran-aventure pt-ecran-tapis pt-ecran tll" aria-label="Tapis Libre entre amis">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-tll="retour">‹ Retour</button>
      <h1 class="pt-titre pt-av-titre">Entre amis</h1>
      <span class="pt-vide"></span>
    </header>
    ${message ? `<p class="tll-message" role="status">${echap(message)}</p>` : ''}
    ${derniereMesure().length ? `<p class="tll-message" data-tll="mesure">${derniereMesure().map(echap).join('<br>')}</p>` : ''}
    <div class="pt-av-cartes tll-deux">
      <section class="pt-av-carte" style="--pt-img:url(${IMG}${cheminImage('prime-time/carte-duel-ligne')})" aria-label="Créer une salle">
        <div class="pt-etiquettes"><span class="pt-vif">Tu invites</span></div>
        <h2 class="pt-titre">Créer une salle</h2>
        <p>Choisis le style, puis donne le code à ton ami.</p>
        <div class="tll-choix" role="group" aria-label="Le style">${(Object.keys(NOMS_MODES) as Mode[]).map((m) => `<button type="button" data-mode="${m}" aria-pressed="${m === mode}">${NOMS_MODES[m]}</button>`).join('')}</div>
        <label class="tll-sol" hidden><input type="checkbox" data-tll="sol"> Le combat continue au sol</label>
        <button type="button" class="pt-titre pt-vif-bouton" data-tll="creer"${ailleurs ? ' disabled' : ''}>Créer ▸</button>
      </section>
      <section class="pt-av-carte" style="--pt-img:url(${IMG}${cheminImage('prime-time/carte-duel-ligne')})" aria-label="Rejoindre une salle">
        <div class="pt-etiquettes"><span>Tu es invité</span></div>
        <h2 class="pt-titre">Rejoindre</h2>
        <p>Écris le code de 5 lettres que ton ami t'a donné.</p>
        <input class="tll-code" data-tll="code" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="5" placeholder="CODE" aria-label="Le code de la salle">
        <button type="button" class="pt-titre pt-contour-bouton" data-tll="rejoindre"${ailleurs ? ' disabled' : ''}>Rejoindre ▸</button>
      </section>
    </div>
    <p class="tll-note">${ailleurs ? 'Le combat entre amis se joue sur le jeu en ligne.' : 'Chacun sur son téléphone, avec son lutteur. Une victoire rapporte des médailles, des boosters et fait avancer tes quêtes.'}</p>
  </main>`;
  const page = app.querySelector<HTMLElement>('.tll')!;
  const q = <T extends HTMLElement>(nom: string) => page.querySelector<T>(`[data-tll="${nom}"]`)!;
  q('retour').addEventListener('click', () => { jouer('clic'); retourSalon(); });
  page.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic'); mode = b.dataset.mode as Mode;
    page.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    page.querySelector<HTMLElement>('.tll-sol')!.hidden = mode !== 'reflexe';
  }));
  q<HTMLInputElement>('sol').addEventListener('change', (x) => { sol = (x.target as HTMLInputElement).checked; });
  q('creer').addEventListener('click', () => { jouer('clic'); ouvrirSalleTapisLibre(nouveauCodeTapis(), 'hote', { mode, sol: mode === 'reflexe' && sol }); });
  const champ = q<HTMLInputElement>('code');
  const rejoindre = () => {
    const code = champ.value.trim().toLowerCase();
    if (!codeTapisValide(code)) { champ.classList.add('faux'); champ.focus(); return; }
    jouer('clic'); ouvrirSalleTapisLibre(code, 'invite');
  };
  champ.addEventListener('input', () => { champ.classList.remove('faux'); champ.value = champ.value.replace(/[^a-zA-Z]/g, '').toUpperCase(); });
  champ.addEventListener('keydown', (x) => { if (x.key === 'Enter') rejoindre(); });
  q('rejoindre').addEventListener('click', rejoindre);
  coucherEcran(page);
}

// ---------- La salle ----------

/**
 * Ouvre (hôte) ou rejoint (invité) la salle de ce code. L'attente se passe ici ; le tapis s'ouvre dès que les deux se voient.
 * `classe` (étape 3b) : un combat classé trouvé par la recherche (ecrans/recherche-tapis.ts) : il compte au classement.
 */
export function ouvrirSalleTapisLibre(code: string, role: Role, reglage: ReglageLigne = { mode: 'libre' }, classe = false): void {
  enCours?.arreter();
  const a = acces();
  if (a === 'ailleurs') return ecranSalonTapisLibre();
  const perso = relaisPerso();
  // Le fil du robot d'essai (aperçu, ou jeu ouvert sur l'ordinateur du studio) passe avant les autres, s'il est là.
  // WBC-RELAIS (23/12/2026) : l'essai du fil Firebase (éteint par défaut, administrateur seulement, jamais en classé) ; avec
  // `?fil=relais`, le relais est seulement mesuré, pour comparer. Sans essai, rien ne change.
  const essai = filEssai(classe);
  const brut: FilTapis = (versionApercu || a === 'local' ? filRobot() : null) ?? (essai === 'firebase' ? filFirebase(code, role) : a === 'local' ? filLocal(code, role, SUJET) : filRelais(code, role, perso ? [perso] : undefined, SUJET));
  const { fil, mesure } = essai ? filMesure(brut) : { fil: brut, mesure: null };
  const profil = monProfil();
  const hote = role === 'hote' ? new HoteLibre(profil, creerHasard(nouvelleGraine()), reglage) : null;
  const invite = role === 'invite' ? new InviteLibre(profil) : null;
  fil.surMessage((texte) => {
    if (hote) { const m = lireMessageInviteLibre(texte); if (m) hote.recevoir(m, maintenant()); }
    if (invite) { const m = lireMessageHoteLibre(texte); if (m) invite.recevoir(m, maintenant()); }
  });
  let ferme = false, battement = 0, jeu: { arreter: () => void } | null = null, surTapis = false;
  let garde: GardeChargement | null = null; // WBC-05 : l'écran de chargement du tapis, jamais sans sortie
  // La partie en cours (revanches comprises) et l'heure de son départ : pour ne compter chaque partie qu'une fois, et la durée.
  let partieVue = -1, partieComptee = -1, debut = maintenant();
  const envoyer = (x: number, z: number, force = false) => {
    const t = maintenant(), m = hote ? hote.message(t, force) : invite!.message(t, x, z, force);
    if (m) fil.envoyer(encoderLigne(m));
  };
  /** F3 (lot F, 22/12/2026) : l'invité cache son appli (autre appli, écran verrouillé, onglet changé) ; sa boucle d'images s'arrête
   *  avec la page : il dit tout de suite à l'hôte qu'il lâche son joystick. L'hôte qui revient reprend le combat où il était.
   *  F3 bis (Corentin, QCM J7 à J9 du 22/12/2026) : le message dit aussi « je quitte l'appli » (l'hôte fait jouer l'ordinateur à la
   *  place de l'invité ; chacun sait que le silence de l'autre est un départ, pas une coupure de réseau). Revenu après plus de
   *  `absenceS` en plein combat : l'hôte arrête le combat (« parti »), l'invité le note (revenuTard) ; COMMENT le combat a fini est
   *  dit par l'hôte (finPar), et resultatLigne (src/moteur/tapis-deux-compte.ts) en tire ce qui compte, sur les deux téléphones. */
  let cacheA: number | null = null, revenuTard = -1, phaseVue: PhaseLigne = 'attente';
  const seCacher = () => {
    if (ferme) return;
    const t = maintenant();
    if (phaseVue === 'depart' || phaseVue === 'combat') cacheA ??= t;
    if (invite) fil.envoyer(encoderLigne(invite.cacher(t)));
    else { const m = hote!.cacher(t); if (m) fil.envoyer(encoderLigne(m)); }
  };
  const surVisibilite = () => {
    if (document.hidden) return seCacher();
    const t = maintenant(), loin = cacheA !== null && t - cacheA > L.absenceS && (phaseVue === 'depart' || phaseVue === 'combat');
    cacheA = null;
    if (invite) { invite.revenir(t); if (loin) revenuTard = invite.partie; }
    else { hote!.reprendre(t); if (loin) hote!.revenuTropTard(); }
  };
  /** Tout arrêter : le fil se ferme un instant plus tard, le temps que le dernier message parte. */
  const arreter = () => {
    if (ferme) return; ferme = true;
    // Classé : quitter un combat commencé et pas encore compté est un abandon (comme aux cartes).
    if (classe && partieVue >= 0 && partieVue !== partieComptee) { partieComptee = partieVue; compterClasse(false, 'abandon', maintenant() - debut, false, `${cleTapisDeux(code, partieVue)}-classe`); }
    clearInterval(battement); garde?.arreter(); window.removeEventListener('hashchange', partir);
    document.removeEventListener('visibilitychange', surVisibilite); window.removeEventListener('pagehide', seCacher); // F3
    if (hote) hote.quitter(); else invite!.quitter();
    for (let i = 0; i < 3; i++) envoyer(0, 0, true);
    setTimeout(() => fil.fermer(), 500);
    if (mesure && essai) { mesure.arreter(maintenant()); noterMesure(mesure, essai, role); }
    jeu?.arreter(); enCours = null;
    if (surTapis) { S.tapisLigne = false; document.documentElement.classList.remove('tl-ouvert'); if (app.querySelector('main.tl')) app.innerHTML = ''; majAffichageMonde(); }
  };
  /** Quitter la salle et revenir au salon. */
  const quitter = (message = '') => { arreter(); if (classe) { location.hash = '#amis'; return; } ecranSalonTapisLibre(undefined, message); };
  /** Une autre page s'ouvre : la salle s'arrête, sans rien redessiner. */
  const partir = () => arreter();
  enCours = { arreter };
  window.addEventListener('hashchange', partir);
  document.addEventListener('visibilitychange', surVisibilite); window.addEventListener('pagehide', seCacher); // F3

  // L'attente : le code en grand (hôte), la recherche de la salle (invité).
  const CODE = code.toUpperCase(), INV = REGLES.primeTime.tapis.entreAmis.invitation;
  app.innerHTML = `<main class="pt-menu pt-ecran-aventure pt-ecran-tapis pt-ecran tll" aria-label="Salle ${echap(CODE)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-tll="annuler">‹ Annuler</button>
      <h1 class="pt-titre pt-av-titre">${classe ? echap(REGLES.classement.tapis.bouton) : hote ? 'Ta salle' : 'Salle'}</h1>
      <span class="pt-vide"></span>
    </header>
    <div class="tll-attente">
      <p class="tll-sur">${classe ? 'Adversaire trouvé : la salle s’ouvre…' : hote ? `Donne ce code à ton ami · ${echap(NOMS_MODES[reglage.mode])}${reglage.sol ? ' avec le sol' : ''}` : 'Tu rejoins la salle'}</p>
      ${classe ? '' : `<p class="pt-titre tll-grand" aria-label="Code ${echap(CODE.split('').join(' '))}">${echap(CODE)}</p>`}
      ${hote && !classe ? `<button type="button" class="pt-titre pt-vif-bouton tll-inviter" data-tll="inviter">${echap(INV.bouton)}</button>
      <p class="tll-note" data-tll="inviter-note" role="status">${echap(INV.note)}</p>` : ''}
      <p class="tll-etat" data-tll="etat" role="status">Connexion…</p>
      ${essai ? `<p class="tll-note" data-tll="essai">${echap(TEXTES_FIL[essai])}</p>` : ''}
    </div>
  </main>`;
  const salle = app.querySelector<HTMLElement>('.tll')!, etat = salle.querySelector<HTMLElement>('[data-tll="etat"]')!;
  salle.querySelector('[data-tll="annuler"]')!.addEventListener('click', () => { jouer('clic'); quitter(); });
  // WBC-08 (Corentin, 22/12/2026, choix a) : « Inviter » envoie le lien de la salle (menu de partage du téléphone, sinon copié).
  salle.querySelector('[data-tll="inviter"]')?.addEventListener('click', () => {
    jouer('clic');
    void inviterSalle(code, 'tapis').then((r) => { const t = texteApresInvitation(r, code), note = salle.querySelector('[data-tll="inviter-note"]'); if (t && note) note.textContent = t; });
  });
  coucherEcran(salle);
  const depuis = maintenant();
  battement = window.setInterval(() => {
    const t = maintenant();
    if (hote) hote.avancer(t, { x: 0, z: 0, touches: [] });
    envoyer(0, 0);
    const vu = hote ? !!hote.profilInvite : !!invite!.reglage;
    if (vu) { clearInterval(battement); return ouvrirTapis(); }
    // F5 (22/12/2026) : le texte et le délai de l'invité sont ceux des cartes (connexion-salle.ts, config.ts).
    const texte = fil.note?.() ?? (hote ? (fil.connecte() ? 'En attente de ton ami…' : 'Connexion…') : texteRechercheSalle(fil.connecte(), t - depuis, classe));
    if (etat.textContent !== texte) etat.textContent = texte;
  }, 60);

  /** Les deux se voient : le tapis s'ouvre ; le compte à rebours part quand les deux écrans sont prêts. */
  function ouvrirTapis() {
    clearInterval(battement); garde?.arreter(); // « Réessayer » (WBC-05) rouvre le tapis : l'ancien battement et l'ancienne garde s'arrêtent
    const adverse = hote ? hote.profilInvite! : invite!.profils[1], style = hote ? reglage : invite!.reglage!;
    const nomAdverse = adverse.nom && adverse.nom !== 'Toi' ? adverse.nom : classe ? 'Ton adversaire' : 'Ton ami'; // sans nom de coach, le jeu dit « Toi » : ce serait trompeur ici
    surTapis = true; S.tapisLigne = true; majAffichageMonde(); // le monde s'efface, comme pour un combat
    document.documentElement.classList.add('tl-ouvert');
    app.innerHTML = GABARIT_TAPIS.replace('<main class="tl"', '<main class="tl tl-jeu"');
    const page = app.querySelector<HTMLElement>('main.tl')!;
    // WBC-05 : jamais sans sortie. « Retour » quitte la salle : avant le coup d'envoi, rien ne compte (resultatLigne).
    garde = garderChargement(page, { retour: () => quitter(), reessayer: ouvrirTapis });
    // Pendant le chargement de la scène, la salle continue de se parler (sinon l'autre nous croirait parti).
    battement = window.setInterval(() => { if (hote) hote.avancer(maintenant(), { x: 0, z: 0, touches: [] }); envoyer(0, 0); }, 60);
    const meneur: MeneurLigne = {
      invite: !!invite, nomAdverse,
      ...(adverse.celebration ? { celebrationAdverse: adverse.celebration } : {}),
      ...(adverse.tag ? { badgeAdverse: badgeTag(adverse.tag, adverse.couleurs[0] && adverse.couleurs[1] ? adverse.couleurs : undefined) } : {}),
      pret: () => { clearInterval(battement); if (hote) hote.pret(); else invite!.pret = true; },
      image: (x, z, touches) => {
        const t = maintenant();
        const r = (() => {
          if (hote) {
            const faits = hote.avancer(t, { x, z, touches }); envoyer(0, 0);
            // F3 bis (J7) : l'ordinateur joue à la place de l'invité parti (ou muet) : l'écran le dit.
            return { etat: hote.etat, faits, phase: hote.phase, dans: hote.dans(t), partie: hote.partie, muet: hote.phase === 'combat' && hote.remplace };
          }
          const i = invite!;
          for (const cle of touches) i.jouer(cle);
          envoyer(x, z);
          return { etat: i.etat(t), faits: i.evenements(), phase: i.hotePerdu(t) ? 'fin' : i.phase, dans: Math.max(0, i.dans - i.silence(t)), partie: i.partie, muet: i.phase !== 'fin' && i.silence(t) > L.alerteS };
        })();
        if (r.phase === 'combat' && r.partie !== partieVue) { partieVue = r.partie; debut = t; mesure?.commencer(t); if (classe) marquerClasseTapis(`${cleTapisDeux(code, partieVue)}-classe`, false); }
        if (r.phase === 'fin') mesure?.arreter(t);
        phaseVue = r.phase;
        return r;
      },
      // F3 bis (J8, J9 ; relecture du 22/12/2026) : une seule règle, sur les deux téléphones, à partir du motif dit par l'hôte.
      resultat: () => resultatLigne({
        hote: !!hote, classe, finPar: hote ? hote.finPar : invite!.finPar,
        commencee: partieVue >= 0 && partieVue === (hote ? hote.partie : invite!.partie),
        vainqueurEstMoi: (hote ? hote.vainqueur() : invite!.vainqueur()) === 0,
        hotePerdu: !!invite && invite.hotePerdu(maintenant()) && invite.phase !== 'fin',
        hoteCache: !!invite && invite.hoteCache, revenuTard: !!invite && revenuTard === invite.partie,
      }),
      revanche: () => {
        const t = maintenant();
        if (hote) return { moi: hote.revanche[0], lui: hote.revanche[1], possible: hote.abandon === null && !hote.inviteParti && hote.silence(t) < L.absenceS };
        return { moi: invite!.revanche[0], lui: invite!.revanche[1], possible: invite!.abandon === null && !invite!.hotePerdu(t) };
      },
    };
    void charger().then((m) => {
      if (ferme) return;
      try { jeu = demarrerTapisLibre(page, {
        ...tagLicence(), ligne: meneur, mode: style.mode, nom: nomAdverse, quitter: () => quitter(),
        scene: (c) => m.lancerTapisLibre(c, { joueur: profil.modele, ...(adverse.modele ? { adversaire: adverse.modele } : {}) }),
        ...(profil.celebration ? { celebration: profil.celebration } : {}),
        // Pas de pause à deux : la fenêtre propose les règles, et de quitter (l'ami gagne).
        pause: (p) => ouvrirPause({ mode: 'Tapis Libre entre amis', reprendre: p.reprendre, sortie: { nom: classe ? `Abandonner (−${REGLES.classement.abandonEnLigne} au classement)` : 'Quitter le combat (ton ami gagne)', faire: () => quitter() }, reglages: [{ nom: 'Règles du combat', faire: p.regles }], diagnostic: diagnosticPause(p.diagnostic) }),
        fin: (_gagne, info) => {
          const x = meneur.resultat();
          partieComptee = partieVue;
          if (classe) return compterClasse(x.gagne, x.raison, maintenant() - debut, false, `${cleTapisDeux(code, partieVue)}-classe`, info);
          return compterFin(code, partieVue, x.gagne, x.raison, maintenant() - debut, nomAdverse, info);
        },
      });
      } catch (erreur) { garde?.echec(erreur); } // la 3D refusée (WebGL) : le message au lieu d'un écran bloqué
    }, (erreur) => garde?.echec(erreur, 'reseau'));
  }
}

// ---------- Ce que compte la fin d'une partie (étape 3) ----------

/** Applique le bilan d'une partie une seule fois (clé par salle et par partie) ; renvoie la phrase de la carte de fin. */
function compterFin(code: string, partie: number, gagne: boolean, raison: RaisonFinLigne, dureeS: number, nomAdverse: string, info?: { score: [number, number]; raison: string }): string {
  const b = bilanTapisDeux({ gagne, raison, dureeS });
  const cle = cleTapisDeux(code, partie);
  if (!b.recompense && !b.quetes) return b.texte;
  const c = S.collection;
  if (c.recompensesEnLigne.includes(cle)) return b.texte;
  c.recompensesEnLigne = [...c.recompensesEnLigne, cle].slice(-MAX_RECOMPENSES_EN_LIGNE);
  if (b.recompense) {
    histoire({ type: 'enLigne' }); // la quête d'histoire « Entre amis »
    mettreEnBoite(`Victoire contre ${nomAdverse}`, 'amis', recompenser(c, 'enLigne', Math.random, 1, true, { type: 'ami', id: nomAdverse.toLowerCase() }));
  }
  sauver(c);
  if (b.quetes) queteTapis(gagne, 'enLigne', info);
  return b.texte;
}

/** Le combat compte pour les quêtes. Pas de carte dans ce combat : les quêtes qui demandent une nation ou un niveau de carte ne bougent pas. */
function queteTapis(gagne: boolean, mode: 'enLigne' | 'rapide', info?: { score: [number, number]; raison: string }): void {
  const [moi, lui] = info?.score ?? [0, 0];
  quete({ type: 'combat', mode, gagne, niveau: null, auto: false, tombe: info?.raison === 'tombe', ecart: moi - lui, points: moi, nation: '', niveauCarte: '', feintes: 0, contres: 0, champion: false });
  histoire({ type: 'combat', gagne, combos: 0, enchainement: false, infini: false, auto: false });
}

/**
 * Le classé sur le tapis (étape 3b) : classement (barème du tapis), boosters du classé, consolation, quêtes. Une fois par clé.
 * `demi` : contre l'ordinateur (personne trouvé) : compté à moitié, et ses quêtes comme un combat contre l'ordinateur (comme aux cartes).
 */
function compterClasse(gagne: boolean, raison: RaisonFinLigne, dureeS: number, demi: boolean, cle: string, info?: { score: [number, number]; raison: string }): string {
  const c = S.collection;
  effacerMarqueClasse(cle);
  if (c.recompensesEnLigne.includes(cle)) return '';
  c.recompensesEnLigne = [...c.recompensesEnLigne, cle].slice(-MAX_RECOMPENSES_EN_LIGNE);
  const r = issueClasseTapis({ gagne, raison, dureeS });
  S.pointsFin = 0;
  if (r.issue === 'victoire') {
    histoire({ type: 'enLigne' });
    mettreEnBoite('Victoire classée sur le tapis', 'classement', recompenser(c, 'enLigne', Math.random, 1, true, { type: 'classe' }));
    const avant = c.classement.division;
    combatEnLigneClassement(true, demi, false, false, baremeTapis(demi));
    // Une montée de division au classé sur le tapis débloque des Luttes du monde (19/12/2026), après la carte de fin.
    if (c.classement.division > avant) verifierLuttes(c.classement.division, 9500);
  } else if (r.issue) {
    combatEnLigneClassement(false, demi, r.issue === 'abandon', false, baremeTapis(demi));
    const conso = r.consolation ? consoler(c, Math.random) : null;
    if (conso) mettreEnBoite('Booster rare de consolation', 'classement', [conso]);
  }
  noterFin(S.idClasse, raison === 'abandon' ? 'abandon' : 'fin');
  sauver(c);
  if (r.quetes) queteTapis(gagne, demi ? 'rapide' : 'enLigne', info);
  return texteFinClasse(r.issue, S.pointsFin ?? 0);
}

// Faille d'abandon (Corentin, 19/12/2026, comme la faille T3 des cartes) : un combat classé sur le tapis commencé est noté sur le
// téléphone ; fermer l'appli avant sa fin le laisse noté, et le prochain lancement le compte comme un abandon.
const CLE_CLASSE = 'wbc-classe-tapis';
/** Un combat classé sur le tapis commence (sa clé de comptage, et s'il est contre l'ordinateur). */
export function marquerClasseTapis(cle: string, demi: boolean): void {
  try { localStorage.setItem(CLE_CLASSE, JSON.stringify({ cle, demi })); } catch { /* pas de sauvegarde possible */ }
}
function effacerMarqueClasse(cle: string): void {
  try { const x = JSON.parse(localStorage.getItem(CLE_CLASSE) ?? 'null') as { cle?: string } | null; if (x?.cle === cle) localStorage.removeItem(CLE_CLASSE); } catch { /* rien */ }
}
/** Au lancement : un combat classé sur le tapis resté ouvert (appli fermée en plein combat) compte comme un abandon. */
export function abandonClasseTapisEnSuspens(): boolean {
  let x: { cle?: unknown; demi?: unknown } | null = null;
  try { x = JSON.parse(localStorage.getItem(CLE_CLASSE) ?? 'null'); localStorage.removeItem(CLE_CLASSE); } catch { return false; }
  if (!x || typeof x.cle !== 'string') return false;
  compterClasse(false, 'abandon', 0, x.demi === true, x.cle);
  return true;
}

/** Le classé contre l'ordinateur (personne trouvé), sur le tapis : appelé par ecrans/recherche-tapis.ts. */
export function compterClasseOrdi(gagne: boolean, raison: RaisonFinLigne, dureeS: number): string {
  return compterClasse(gagne, raison, dureeS, true, `${S.idClasse ?? 'ordi'}-tapis`);
}

// Essais automatiques de l'aperçu : ouvrir une salle sans passer par les menus.
if (versionApercu) Object.assign(window, { __salleTapisLibre: (code: string, role: Role, reglage?: ReglageLigne) => ouvrirSalleTapisLibre(code, role, reglage) });
