// Écran « Ma photo » de la carte Personnage (étape 1, 30/11/2026) : le joueur connecté envoie une ou
// deux photos, qui partent en vérification. Logique et Firebase : ../photos.ts ; image : ../photos-image.ts.
// Étape 2 : le joueur est prévenu une fois de la décision (fenêtre de Darius à l'ouverture du jeu) ;
// après un refus, il peut envoyer une autre photo.

import { REGLES } from '../../moteur';
import { compteActuel } from '../compte';
import { PROPOSITIONS_RARETE, TEXTE_MAJEURS, TEXTE_RENVOI, TEXTE_TYPE_PHOTO, doitRenvoyer, noterRenvoiDemande, renvoiDejaDemande, photoVerrouillee, typePhoto, decisionAAnnoncer, envoyerPhoto, lireMaPhoto, noterDecisionVue, retirerPhoto, verifierEnvoi, type ImagePhoto, type MaPhoto } from '../photos';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { chargerMaPhoto, oublierMaPhoto } from '../photos-cartes';
import { route } from './navigation';
import { preparerOriginal } from '../photos-image';
import { portraitPersonnage } from '../portrait';
import { fenetreCompte } from './compte';
import { S, app, echap, enTete } from './commun';
import type { NiveauCarte } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { gradeDe, sauver } from '../collection';
import { ID_PERSONNAGE } from '../personnage';
import { PHOTOS_CARTES } from '../portrait';
import { niveauDe } from './accueil';
import { ecrireMaCarte, lireMaCarte } from '../cartes-joueurs';

// Photo verrouillée (1er/12/2026, choix de Corentin) : après acceptation, nouvelle photo seulement après
// une montée de rareté. Darius demande une photo à l'entraînement (Commune, Rare) ou en compétition
// (Épique, Légendaire, Champion du Monde).
const verrouillee = () => photoVerrouillee(gradeDe(S.collection, ID_PERSONNAGE), S.collection.photoGrade);
const photoDemandee = () => TEXTE_TYPE_PHOTO[typePhoto(niveauDe(ID_PERSONNAGE))];
const TEXTE_VERROU = '🔒 Ta photo est validée. Tu pourras en mettre une nouvelle quand ta carte montera de rareté : je te le proposerai.';

// Ancienne photo (avant le 02/12/2026) : plus de verrou, le joueur peut la renvoyer. Rend vrai si ça a changé.
function deverrouillerAncienne(): boolean {
  if (!S.collection.photoGrade) return false;
  S.collection.photoGrade = 0;
  sauver(S.collection);
  return true;
}

// Note le grade de la carte quand sa photo est acceptée (`force` : décision qui vient d'arriver ; sinon
// seulement si rien n'est noté, pour les photos acceptées avant le 1er/12/2026).
export function noterGradePhoto(force: boolean) {
  const c = S.collection;
  if (!c.personnage || (!force && (c.photoGrade > 0 || !PHOTOS_CARTES[ID_PERSONNAGE]))) return;
  c.photoGrade = gradeDe(c, ID_PERSONNAGE);
  sauver(c);
}

// Ordre des photos (30/11/2026, demande de Corentin) : la 1re est la photo de profil, la 2e (facultative)
// celle de la carte. Envoyées telles quelles depuis le 02/12/2026 (ni filtre ni recadrage) : Corentin en fait
// l'illustration de la carte.
interface Choisie { image: ImagePhoto; apercu: string }
const etat: { premiere: Choisie | null; deuxieme: Choisie | null; accord: boolean; majeur: boolean; message: string; envoi: boolean } = {
  premiere: null, deuxieme: null, accord: false, majeur: false, message: '', envoi: false,
};
const envoi = () => ({ compte: true, photo1: etat.premiere?.image ?? null, photo2: etat.deuxieme?.image ?? null, accord: etat.accord, majeur: etat.majeur });

const STATUTS: Record<MaPhoto['statut'], string> = {
  attente: 'En préparation : elle est vérifiée, puis transformée en illustration de carte avant d\'apparaître.',
  acceptee: 'Acceptée : son illustration est sur ta carte.',
  refusee: 'Pas retenue : tu peux en envoyer une autre.',
};
const etatPhoto = (p: MaPhoto) => `${STATUTS[p.statut]}${p.statut === 'refusee' && p.motif ? `<small>${echap(p.motif)}</small>` : ''}`;

function darius(texte: string): string {
  return `<section class="darius-bulle marge"><span class="db-medaillon">${portraitPersonnage('darius', 'content')}</span><p class="db-texte"><b>Darius</b>${texte}</p></section>`;
}

// Bloc de l'écran « Mon lutteur » : état de la photo et bouton vers cet écran.
export function blocPhoto(): string {
  return `<section class="bloc marge photo-bloc"><h2>Ma photo</h2>
    <div class="zone-ma-photo"><p class="note">${compteActuel() ? 'Chargement…' : 'Dès 18 ans, mets ta propre photo sur ta carte ! Il faut être connecté à ton compte.'}</p></div>
    ${compteActuel() && verrouillee() ? `<p class="note">${TEXTE_VERROU}</p><a class="lien" href="#photo">Retirer ma photo</a>` : `<button class="secondaire" data-ma-photo>${compteActuel() ? 'Mettre ma photo' : 'Me connecter pour mettre ma photo'}</button>`}</section>`;
}
// À la création du lutteur (30/11/2026, demande de Corentin) : Darius propose tout de suite la photo.
export function blocPhotoCreation(): string {
  const compte = !!compteActuel();
  return `${darius(compte
    ? `Tu as 18 ans ou plus et tu veux mettre ta propre photo sur ta carte ? Envoie-moi ${photoDemandee()} : je la vérifie, puis on la transforme en illustration pour ta carte.`
    : 'Si tu as 18 ans ou plus, tu pourras aussi mettre ta propre photo sur ta carte ! Il faut être connecté à ton compte.')}
    <div class="fin-boutons marge"><button class="secondaire" data-photo-creation>${compte ? 'Mettre ma photo' : 'Me connecter pour mettre ma photo'}</button></div>
    <p class="note marge">${TEXTE_MAJEURS} Tu peux aussi le faire plus tard, dans « Mon lutteur ».</p>`;
}
export function brancherBlocPhotoCreation() {
  app.querySelector('[data-photo-creation]')?.addEventListener('click', () => (compteActuel() ? (location.hash = '#photo') : fenetreCompte()));
}

export function brancherBlocPhoto() {
  app.querySelector('[data-ma-photo]')?.addEventListener('click', () => (compteActuel() ? (location.hash = '#photo') : fenetreCompte()));
  const zone = app.querySelector<HTMLElement>('.zone-ma-photo');
  if (!zone || !compteActuel()) return;
  lireMaPhoto().then((p) => {
    if (!zone.isConnected) return;
    zone.innerHTML = p
      ? `<div class="photo-etat">${p.carte ? `<img src="${p.carte}" alt="Ta photo">` : ''}<p class="photo-statut photo-${p.statut}">${etatPhoto(p)}</p></div>`
      : `<p class="note">Pas encore de photo : ta carte garde son illustration. ${TEXTE_MAJEURS}</p>`;
    const b = app.querySelector('[data-ma-photo]');
    if (b && p) b.textContent = p.statut === 'refusee' ? 'Envoyer une autre photo' : 'Changer de photo';
    // Ancienne photo (avant le 02/12/2026) : le verrou est levé, Darius demande de la renvoyer.
    if (doitRenvoyer(p)) {
      if (deverrouillerAncienne()) return route();
      zone.insertAdjacentHTML('beforeend', `<p class="note">✨ Nouveau style d'illustration : renvoie ta photo pour avoir ta vraie illustration de carte.</p>`);
      if (b) b.textContent = 'Renvoyer ma photo';
    }
    if (p?.statut === 'acceptee' && !p.ancienne) blocCollectionnable(zone, p.age15);
  }).catch(() => { if (zone.isConnected) zone.innerHTML = '<p class="note">Impossible de vérifier ta photo pour le moment.</p>'; });
}

export function ecranPhoto() {
  S.partie = null;
  if (!compteActuel()) { location.hash = '#personnage'; return; }
  const corps = verrouillee()
    ? `${darius(TEXTE_VERROU)}
      ${etat.message ? `<p class="message marge" role="alert">${echap(etat.message)}</p>` : ''}
      <div class="fin-boutons marge"><a class="principal lien-bouton" href="#personnage">Retour</a><button class="lien" data-retirer>Retirer ma photo actuelle</button></div>`
    : contenuEnvoi(verifierEnvoi(envoi()));
  app.innerHTML = `
    <main class="sous-menu photo-ecran">
      ${enTete('Ma photo', 'Ta propre photo sur ta carte Personnage.')}
      ${corps}
    </main>`;
  brancher();
  window.scrollTo(0, 0);
}

function contenuEnvoi(erreurEnvoi: string | null): string {
  return `
      ${darius(`Montre-nous le vrai lutteur ! Envoie-moi ${photoDemandee()}. Je la vérifie, puis on la transforme en illustration de carte, dans le style du jeu.`)}
      <section class="bloc marge">
        <h2>1. Ta photo de profil</h2>
        <p class="note">Envoie-la telle quelle : pas besoin de la recadrer ni de la retoucher. Seule, elle sert pour la carte et les petits cadres.</p>
        <label class="secondaire lien-bouton photo-choisir">Choisir une photo<input type="file" accept="image/*" data-fichier="premiere" hidden></label>
        ${etat.premiere ? `<div class="photo-apercu entiere"><img src="${etat.premiere.apercu}" alt="Aperçu de ta 1re photo"></div>` : ''}
      </section>
      <section class="bloc marge">
        <h2>2. Ta photo pour la carte <small>(facultatif)</small></h2>
        <p class="note">Une autre photo pour l'illustration de ta carte. Sans 2e photo, la 1re sert pour tout.</p>
        <label class="secondaire lien-bouton photo-choisir">Choisir une 2e photo<input type="file" accept="image/*" data-fichier="deuxieme" hidden></label>
        ${etat.deuxieme ? `<div class="photo-apercu entiere"><img src="${etat.deuxieme.apercu}" alt="Aperçu de ta 2e photo"></div><button class="lien" data-sans-deuxieme>Enlever la 2e photo</button>` : ''}
      </section>
      <section class="bloc marge">
        <h2>3. Ton accord</h2>
        <div class="av-cases photo-cases">
          <label class="av-case"><input type="checkbox" data-case="majeur" ${etat.majeur ? 'checked' : ''}> J'ai 18 ans ou plus.</label>
          <label class="av-case"><input type="checkbox" data-case="accord" ${etat.accord ? 'checked' : ''}> C'est moi sur la photo. J'accepte qu'elle soit transformée avec ChatGPT, et que l'illustration soit vue par les autres joueurs.</label>
        </div>
        <p class="note">Tu as moins de 18 ans ? L'envoi est fermé pour le moment. Ta carte garde son illustration, et rien d'autre ne change dans le jeu.</p>
        <p class="note">Ta photo est transformée à la main par l'équipe du jeu, avec ChatGPT, l'intelligence artificielle d'OpenAI (une entreprise américaine). Les autres joueurs voient seulement l'illustration, jamais ta photo.</p>
        <p class="note">Pas de photo d'une autre personne, ni de texte, de logo ou de geste déplacé : elle serait refusée. Tu pourras la retirer quand tu veux.</p>
      </section>
      ${etat.message ? `<p class="message marge" role="alert">${echap(etat.message)}</p>` : ''}
      <div class="fin-boutons marge validation">
        <button class="principal gros" data-envoyer ${erreurEnvoi || etat.envoi ? 'disabled' : ''}>${etat.envoi ? 'Envoi…' : 'Envoyer ma photo'}</button>
        <button class="lien" data-retirer>Retirer ma photo actuelle</button>
        <a class="lien" href="#personnage">Retour</a>
      </div>
      ${erreurEnvoi && etat.premiere ? `<p class="note marge">${echap(erreurEnvoi)}</p>` : ''}
      <p class="note marge">Très grande photo : elle est seulement réduite (${REGLES.photos.original.coteMax} pixels au plus), jamais coupée ni retouchée.</p>`;
}

function brancher() {
  app.querySelectorAll<HTMLInputElement>('[data-fichier]').forEach((champ) => champ.addEventListener('change', () => {
    const fichier = champ.files?.[0];
    if (!fichier) return;
    void traiterFichier(fichier, champ.dataset.fichier as 'premiere' | 'deuxieme');
  }));
  brancherSuite();
}

// Photo choisie : gardée entière, seulement réduite et allégée pour l'envoi.
async function traiterFichier(fichier: File, quoi: 'premiere' | 'deuxieme') {
  const image = await preparerOriginal(fichier);
  if (typeof image === 'string') { etat.message = image; return ecranPhoto(); }
  if (etat[quoi]) URL.revokeObjectURL(etat[quoi]!.apercu);
  etat[quoi] = { image, apercu: URL.createObjectURL(new Blob([image.octets as BlobPart], { type: 'image/jpeg' })) };
  etat.message = '';
  ecranPhoto();
}

function brancherSuite() {
  app.querySelectorAll<HTMLInputElement>('[data-case]').forEach((c) => c.addEventListener('change', () => {
    etat[c.dataset.case as 'accord' | 'majeur'] = c.checked;
    ecranPhoto();
  }));
  app.querySelector('[data-sans-deuxieme]')?.addEventListener('click', () => {
    if (etat.deuxieme) URL.revokeObjectURL(etat.deuxieme.apercu);
    etat.deuxieme = null;
    ecranPhoto();
  });
  app.querySelector('[data-envoyer]')?.addEventListener('click', async () => {
    etat.envoi = true; etat.message = ''; ecranPhoto();
    const erreur = await envoyerPhoto({ ...envoi(), compte: !!compteActuel() }, S.collection.coach ?? '').catch(() => 'L\'envoi n\'a pas marché. Réessaie dans un moment.');
    etat.envoi = false;
    if (erreur) { etat.message = erreur; return ecranPhoto(); }
    oublier();
    location.hash = '#personnage';
  });
  app.querySelector('[data-retirer]')?.addEventListener('click', async () => {
    if (!confirm('Retirer ta photo ? Ta carte reprendra son illustration.')) return;
    const ok = await retirerPhoto().catch(() => false);
    if (ok) { oublierMaPhoto(); void ecrireMaCarte(S.collection, false).catch(() => false); } // plus collectionnable sans image (04/12/2026)
    etat.message = ok ? 'Ta photo est retirée : ta carte reprend son illustration.' : 'Impossible de retirer ta photo pour le moment.';
    ecranPhoto();
  });
}

// Après un envoi : on repart de zéro la prochaine fois.
function oublier() {
  for (const k of ['premiere', 'deuxieme'] as const) { if (etat[k]) URL.revokeObjectURL(etat[k]!.apercu); etat[k] = null; }
  etat.accord = false; etat.majeur = false; etat.message = '';
}

// À l'ouverture du jeu (étape 2) : si Corentin a accepté ou refusé la photo depuis la dernière fois,
// Darius le dit au joueur, une seule fois. `quandLibre` : attend qu'aucune autre fenêtre ne soit ouverte.
export async function annoncerDecisionPhoto(quandLibre: () => Promise<boolean>) {
  if (!compteActuel()) return;
  const ma = await lireMaPhoto().catch(() => null);
  const p = decisionAAnnoncer(ma);
  if (!p && doitRenvoyer(ma)) { deverrouillerAncienne(); if (!renvoiDejaDemande()) await demanderRenvoi(quandLibre); return; }
  if (!p || !(await quandLibre()) || S.mode === 'ligne' || S.tuto) return;
  noterDecisionVue(p);
  if (p.statut === 'acceptee') { noterGradePhoto(true); await chargerMaPhoto(redessinerSiPossible); }
  const f = p.statut === 'acceptee'
    ? ouvrirFenetre(`${darius('Ta photo est validée ! Son illustration apparaît maintenant sur ta carte Personnage. Tes adversaires vont voir à qui ils ont affaire.')}
      ${PHOTOS_CARTES[ID_PERSONNAGE]?.carte ? `<div class="photo-apercu"><img src="${PHOTOS_CARTES[ID_PERSONNAGE]!.carte}" alt="L'illustration de ta carte"></div>` : ''}
      <div class="fin-boutons"><a class="principal lien-bouton" href="#personnage" data-fermer-photo>Voir mon lutteur</a><button class="lien" data-fermer-photo>Fermer</button></div>`)
    : ouvrirFenetre(`${darius(`Ta photo n'a pas été retenue${p.motif ? ` : ${echap(p.motif)}` : '.'} Pas de souci, envoie-m'en une autre !`)}
      <div class="fin-boutons"><a class="principal lien-bouton" href="#photo" data-fermer-photo>Envoyer une autre photo</a><button class="lien" data-fermer-photo>Plus tard</button></div>`);
  f.querySelectorAll('[data-fermer-photo]').forEach((b) => b.addEventListener('click', () => fermerFenetre()));
}

// Nouveau style d'illustration (02/12/2026) : une seule fois, Darius demande aux joueurs dont la photo a été
// acceptée avant de la renvoyer telle quelle.
async function demanderRenvoi(quandLibre: () => Promise<boolean>) {
  if (!(await quandLibre()) || S.mode === 'ligne' || S.tuto) return;
  noterRenvoiDemande();
  const f = ouvrirFenetre(`${darius(TEXTE_RENVOI)}
    <div class="fin-boutons"><a class="principal lien-bouton" href="#photo" data-fermer-photo>Renvoyer ma photo</a><button class="lien" data-fermer-photo>Plus tard</button></div>`);
  f.querySelectorAll('[data-fermer-photo]').forEach((b) => b.addEventListener('click', () => fermerFenetre()));
}

// Redessine l'écran affiché quand la photo de ma carte change (hors combat et hors jeu en ligne).
export function redessinerSiPossible() {
  if (S.partie || S.mode === 'ligne' || S.tuto || S.tapisLigne || document.querySelector('.voile, .scene-dialogue')) return; // tapisLigne : un combat 3D en cours, l'écran redessiné l'effaçait (25/12/2026)
  if (['', '#', '#menu', '#accueil', '#personnage', '#collection', '#profil'].includes(location.hash)) route();
}

// Étape 3 : après une montée de rareté (nouvelle action choisie), Darius raconte une anecdote et propose
// une nouvelle photo. `suite` : « Plus tard » (retour à « Mon lutteur »). Rend faux s'il n'y a rien à dire.
export function proposerPhotoRarete(niveau: NiveauCarte, suite: () => void): boolean {
  const texte = PROPOSITIONS_RARETE[niveau];
  if (!texte) return false;
  S.partie = null;
  const compte = !!compteActuel();
  app.innerHTML = `
    <main class="sous-menu photo-ecran">
      ${enTete(`Niveau ${NOM_RARETE[niveau]} !`, 'Ton lutteur monte de rareté.', '#personnage')}
      ${darius(echap(texte))}
      ${compte ? '' : '<p class="note marge">Pour mettre ta photo sur ta carte, connecte-toi à ton compte.</p>'}
      <p class="note marge">${TEXTE_MAJEURS}</p>
      <div class="fin-boutons marge">
        <button class="principal gros" data-envoyer-photo>${compte ? 'Envoyer une photo' : 'Me connecter'}</button>
        <button class="lien" data-plus-tard>Plus tard</button>
      </div>
    </main>`;
  app.querySelector('[data-envoyer-photo]')!.addEventListener('click', () => (compteActuel() ? (location.hash = '#photo') : fenetreCompte()));
  app.querySelector('[data-plus-tard]')!.addEventListener('click', () => suite());
  window.scrollTo(0, 0);
  return true;
}

// Carte collectionnable (Corentin, 04/12/2026) : avec une image stylisée acceptée, le joueur peut donner sa carte
// à ses amis (onglet Personnage de leur Collection), toujours à jour. Décochée au départ ; moins de 15 ans :
// l'administrateur l'autorise d'abord, avec l'accord des parents.
function blocCollectionnable(zone: HTMLElement, age15: boolean) {
  const bloc = document.createElement('div');
  bloc.className = 'carte-collectionnable';
  bloc.innerHTML = '<p class="note">Chargement…</p>';
  zone.append(bloc);
  lireMaCarte().then((etat) => {
    if (!bloc.isConnected) return;
    const possible = age15 || etat.autorise;
    bloc.innerHTML = `<label class="case-age"><input type="checkbox" data-collectionnable ${etat.actif ? 'checked' : ''} ${possible ? '' : 'disabled'}> Rendre ma carte collectionnable</label>
      <p class="note">${possible ? 'Tes amis reçoivent ta carte dans leur Collection (onglet Personnage), toujours à jour. Tu peux décocher quand tu veux.'
        : 'Moins de 15 ans : c\'est l\'administrateur du jeu qui l\'active, avec l\'accord de tes parents. Demande-lui avec le bouton 🐞.'}</p>`;
    bloc.querySelector<HTMLInputElement>('[data-collectionnable]')?.addEventListener('change', async (ev) => {
      const c = ev.currentTarget as HTMLInputElement;
      c.disabled = true;
      const ok = await ecrireMaCarte(S.collection, c.checked).catch(() => false);
      if (!ok) { c.checked = !c.checked; bloc.querySelector('.note')!.textContent = 'Impossible pour le moment : vérifie ta connexion et réessaie.'; }
      c.disabled = false;
    });
  }).catch(() => { if (bloc.isConnected) bloc.innerHTML = ''; });
}
