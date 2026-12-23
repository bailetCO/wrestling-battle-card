import { chargerHeureServeur } from './firebase';
import { lireLienClan } from './clan';
import { lireLienSalle } from './lien-salle';
import { annoncer } from './ecrans/progression';
// La page du jeu : point d'entrée. Les écrans sont dans le dossier « ecrans » ; ici, la navigation.

import './style.css';
import './collection-monde.css';
import './montre.css';
import './trottinette.css';
import './or-email.css'; // « Or & Émail » : en dernier, il l'emporte (docs/studio/GUIDE-DE-STYLE.md)
import './nexus.css'; // le Nexus WBC, « Minuit Doré » (GUIDE-DE-STYLE § 9)
import './or-email-arene.css'; // le combat de l'arène en Or & Émail (audit premium 8A, 8C)
import './prime-time.css'; // « Prime Time » : le menu principal et la Pause commune (GUIDE-DE-STYLE § 10)
import { S } from './ecrans/commun';
import { route } from './ecrans/navigation';
import { chargerTournoi } from './ecrans/tournois';
import { demarrerBeta } from './ecrans/beta';
import { chargerFinsEvenements } from './dates-evenements';
import { chargerFinBeach } from './beach-en-ligne';
import { demarrerParrainage } from './ecrans/parrainage';
import { demarrerQuotidien } from './ecrans/quotidien';
import { demarrerAvis, installerBoutonBug } from './ecrans/avis';
import { demarrerCoupDePouce } from './ecrans/coup-de-pouce';
import { finirStudio } from './studio';
import { signalerMaPresence } from './joueurs-en-ligne';
import { demarrerStats } from './ecrans/stats';
import { demarrerCompte } from './ecrans/compte';
import { demarrerClassement } from './ecrans/classement';
import { demarrerMisesAJour } from './mise-a-jour';
import { surveillerRafraichir, type EtatJeu } from './rafraichir';
import { brancherClics, brancherDeblocage, preparerSonAuChargement } from './son';
import { demarrerOrchestre } from './orchestre';
import { demarrerOrEmail } from './or-email';
import { rafraichirNotifications } from './notifications';
import { demarrerOnglets } from './ecrans/onglets';
import { demarrerCartes } from './carte';
import { finirChargement } from './chargement';
import { retourPaiement } from './ecrans/achat';
import { accueillirRetour, ouvertureParLien, quandLibre } from './ecrans/retour';
import { fenetreAccueil } from './accueil-unique';
import { annoncerDecisionPhoto, noterGradePhoto, redessinerSiPossible } from './ecrans/photo';
import { chargerMaPhoto } from './photos-cartes';
import { adminConnu, verifierAdmin } from './admin';
import { surveillerAutresOnglets } from './collection';
import { brancherStylesSerie } from './carte';
import { styleDe } from './series';
import { demarrerPresence, noterVisite } from './visites';
import { surveillerRecalage } from './recaler';
import { brancherCompteurBeta } from './ecrans/beta-testeurs';
import { surveillerQuestionsJarvis } from './ecrans/questions-jarvis';
import { surveillerInvitations } from './ecrans/invitations-classe';
import { surveillerAppelsAmis } from './ecrans/amis-en-ligne';
import { abandonClasseTapisEnSuspens } from './ecrans/tapis-libre-ligne';
import { montrerAbandonEnAttente, surveillerAbsenceClasse, verifierAbandonsClasses } from './ecrans/abandon-classe';
import { verifierLuttes } from './luttes-deblocage';
import { surveillerOrientation } from './orientation';
const adminAvant = adminConnu();

const parLien = ouvertureParLien(); // avant que les paramètres de l'adresse ne soient retirés

// Démarrage : tournoi en cours relu, puis premier écran.
demarrerBeta(); // code d'invitation, nouveautés, installation
void chargerFinBeach(); // événement Beach : terminé ou non par l'administrateur (07/12/2026)
void chargerFinsEvenements(); // dates de fin de Noël et Nemea choisies par l'administrateur (08/12/2026)
demarrerQuotidien(); // visite du jour, cadeau de retour après une longue absence
demarrerParrainage(); // lien de parrainage (fait entrer dans la bêta), récompenses du parrain
// Lien d'invitation de clan (?clan=CODE) : gardé pour la session, proposé dans Social (étape C1, 29/11/2026).
if (lireLienClan()) setTimeout(() => annoncer('Invitation dans un pôle', '#social', 'Touche ici pour la voir'), 2500);
// WBC-08 (22/12/2026) : lien d'invitation d'une salle entre amis (?salle=CODE) : on ouvre « Combat entre amis », qui entre dans
// la salle ; un joueur pas encore prêt (compte, premier lancement) y est conduit en arrivant au menu (navigation.ts).
if (lireLienSalle()) history.replaceState(history.state, '', '#amis');
finirStudio(); // écran d'ouverture STUDIO COCOACH (02/12/2026)
demarrerAvis(); // avis en attente d'envoi, rapport si la page plante
installerBoutonBug(); // bouton 🐞 sur chaque écran : signaler un problème avec une capture (02/12/2026)
demarrerStats(); // statistiques anonymes en attente d'envoi
void noterVisite(); demarrerPresence(() => S.mode === 'ligne' && !!S.duel, () => void signalerMaPresence(S.collection, !!S.partie || (S.mode === 'ligne' && !!S.duel))); // visite du jour et joueurs en ligne, anonyme (mesure d'audience pour l'administrateur, 02/12/2026)
brancherCompteurBeta(); // bêta 2.0 : compteur des joueurs qui ont testé (un joueur = 1) et fenêtre avant d'entrer (10/12/2026)
demarrerCompte(); // compte joueur : sauvegarde en ligne automatique
void chargerHeureServeur(); // 0.70.2 (T8) : le jour des récompenses suit l'heure du serveur
void demarrerClassement(); // classement : nouveau mois, récompenses de fin de mois
S.tournoi = chargerTournoi();
demarrerOnglets(); // barre d'onglets du bas (refonte visuelle v1)
demarrerCoupDePouce(); // rond de Darius après quelques secondes sans rien toucher (06/12/2026)
surveillerRecalage(); // barre du bas remise en place au retour du menu de partage (iPhone, 02/12/2026)
demarrerCartes(); // cartes : fiche détaillée au toucher, inclinaison 3D
window.addEventListener('hashchange', route);
// Un lien vers l'écran dont l'adresse est déjà affichée ne déclenche pas « hashchange » : sans ceci,
// un écran ouvert sans changer d'adresse (ex. combat contre l'ordinateur après une recherche en ligne,
// ouvert depuis #amis) gardait ses boutons Retour sans effet (retour de Corentin, 28/11/2026).
document.addEventListener('click', (ev) => {
  const a = (ev.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
  if (!a || ev.defaultPrevented) return;
  const cible = a.getAttribute('href') ?? '#';
  const ici = location.hash || '#';
  if (cible === ici || (cible === '#' && ici === '#menu')) { ev.preventDefault(); route(); }
});
// Portrait uniquement (1er/12/2026) : verrouillage quand le navigateur le permet (Android, application
// installée) ; sinon l'écran « Remets ton téléphone droit » prend le relais (style.css, #tourner).
try { void (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.('portrait')?.catch(() => {}); } catch { /* non permis */ }
surveillerOrientation(); // écran « Remets ton téléphone droit » selon l'orientation réelle, jamais pendant une saisie (14/12/2026)
// Deux onglets du jeu ouverts (audit du 1er/12/2026) : quand l'autre enregistre, celui-ci s'arrête
// (il n'enregistre plus) et propose de reprendre ici avec la sauvegarde à jour.
brancherStylesSerie((id) => styleDe(S.collection.stylesSerie, id)); // cartes habillées d'un style (02/12/2026)
surveillerAutresOnglets(() => {
  const voile = document.createElement('div');
  voile.className = 'autre-onglet';
  voile.setAttribute('role', 'alertdialog');
  voile.innerHTML = '<div><h2>Jeu ouvert ailleurs</h2><p>Wrestling Battle Card a été utilisé dans un autre onglet ou une autre fenêtre. Pour ne rien perdre, cet onglet est mis en pause.</p><button class="principal" type="button">Reprendre ici</button></div>';
  voile.querySelector('button')!.addEventListener('click', () => location.reload());
  document.body.append(voile);
});
verifierAbandonsClasses(); // F4 bis (J3, J6) : classé aux cartes quitté (appli fermée, ou parti trop longtemps) : abandon, avant le menu
route();
void chargerMaPhoto(redessinerSiPossible).then(() => noterGradePhoto(false)); // photo acceptée sur ma carte Personnage (30/11/2026)
void verifierAdmin().then((oui) => { if (oui !== adminAvant) redessinerSiPossible(); }); // bouton « Tableau de bord » (administrateur)
surveillerQuestionsJarvis(); // administrateur : questions de JARVIS et modifications en ligne (03/12/2026)
surveillerInvitations(); // invitations au combat classé des autres joueurs (03/12/2026)
surveillerAppelsAmis(); // invitations et messages de mes amis mutuels (04/12/2026)
abandonClasseTapisEnSuspens(); // classé sur le tapis quitté en fermant l'appli : abandon (19/12/2026)
setTimeout(() => montrerAbandonEnAttente(), 2500); // F4 bis : « Combat classé compté comme abandon », après l'écran de chargement
setTimeout(() => verifierLuttes(), 4000); // Luttes du monde : le mode histoire déjà avancé en débloque peut-être (19/12/2026)
finirChargement(); // retire l'écran de chargement (au moins 1,5 s après l'ouverture)
void accueillirRetour(parLien).finally(() => annoncerDecisionPhoto(async () => (await quandLibre()) && fenetreAccueil('photo'))); // WBC-10 : une seule fenêtre d'accueil // « Bon retour » : état de la connexion et de la sauvegarde (30/11/2026) ; puis décision sur la photo du joueur
retourPaiement(); // retour de la page de paiement Stripe (?paiement=ok) : les achats arrivent
rafraichirNotifications(); // joueur inscrit aux notifications : inscription tenue à jour
demarrerOrEmail(); // « Or & Émail » : images du style, texte des bulles qui s'écrit (audit 4A, 13/12/2026)
brancherClics(); // petit clic sur les boutons (sons et vibrations : src/page/son.ts)
brancherDeblocage(); // le son s'ouvre au premier toucher (iPhone) et se tait quand le jeu passe en arrière-plan
preparerSonAuChargement(); // le haut-parleur se prépare pendant la barre de chargement : plus de gel au premier toucher (23/12/2026)
demarrerOrchestre(() => S.lieuMonde); // bruits du monde selon le lieu (src/page/orchestre.ts)
// Nouvelle version en ligne : rechargement (un combat contre l'ordinateur est annulé, pas un combat en ligne).
const etatJeu = () => (S.mode === 'ligne' ? 'enLigne' : (S.partie && !S.partie.etat.termine) || S.tuto ? 'combat' : 'libre') as EtatJeu;
surveillerAbsenceClasse(); // F4 bis (J3, J6) : AVANT « Rafraîchir », qui annulerait le combat classé sans rien compter
surveillerRafraichir(etatJeu); // fenêtre « Rafraîchir » après une absence ou une coupure (étape 7)
demarrerMisesAJour(etatJeu);
