// Écran « Ma photo » de la carte Personnage (étape 1, 30/11/2026) : le joueur connecté envoie une ou
// deux photos, qui partent en vérification. Logique et Firebase : ../photos.ts ; image : ../photos-image.ts.
// Étape 2 : le joueur est prévenu une fois de la décision (fenêtre de Darius à l'ouverture du jeu) ;
// après un refus, il peut envoyer une autre photo.

import { REGLES } from '../../moteur';
import { compteActuel } from '../compte';
import { accord } from '../stats';
import { ZOOM_MAX, borner, echelle, placementDepart, rectSource, type Placement, PROPOSITIONS_RARETE, TEXTE_TYPE_PHOTO, photoVerrouillee, typePhoto, decisionAAnnoncer, envoyerPhoto, lireMaPhoto, noterDecisionVue, retirerPhoto, verifierEnvoi, imagesAEnvoyer, type ImagePhoto, type MaPhoto } from '../photos';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { chargerMaPhoto, oublierMaPhoto } from '../photos-cartes';
import { route } from './navigation';
import { preparerImage } from '../photos-image';
import { portraitPersonnage } from '../portrait';
import { fenetreCompte } from './compte';
import { S, app, echap, enTete } from './commun';
import type { NiveauCarte } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { gradeDe, sauver } from '../collection';
import { ID_PERSONNAGE } from '../personnage';
import { PHOTOS_CARTES } from '../portrait';
import { niveauDe } from './accueil';

// Photo verrouillée (1er/12/2026, choix de Corentin) : après acceptation, nouvelle photo seulement après
// une montée de rareté. Darius demande une photo à l'entraînement (Commune, Rare) ou en compétition
// (Épique, Légendaire, Champion du Monde).
const verrouillee = () => photoVerrouillee(gradeDe(S.collection, ID_PERSONNAGE), S.collection.photoGrade);
const photoDemandee = () => TEXTE_TYPE_PHOTO[typePhoto(niveauDe(ID_PERSONNAGE))];
const TEXTE_VERROU = '🔒 Ta photo est validée. Tu pourras en mettre une nouvelle quand ta carte montera de rareté : je te le proposerai.';

// Note le grade de la carte quand sa photo est acceptée (`force` : décision qui vient d'arriver ; sinon
// seulement si rien n'est noté, pour les photos acceptées avant le 1er/12/2026).
export function noterGradePhoto(force: boolean) {
  const c = S.collection;
  if (!c.personnage || (!force && (c.photoGrade > 0 || !PHOTOS_CARTES[ID_PERSONNAGE]))) return;
  c.photoGrade = gradeDe(c, ID_PERSONNAGE);
  sauver(c);
}

// Ordre des photos (30/11/2026, demande de Corentin) : la 1re est la photo de profil (présentation :
// petits cadres, face-à-face, listes), la 2e (facultative) la photo de la carte. Avec une seule photo,
// elle sert pour les deux. Chaque photo est préparée aux deux tailles au moment du choix.
interface Choisie { carte: ImagePhoto; presentation: ImagePhoto; apercu: string }
const etat: { premiere: Choisie | null; deuxieme: Choisie | null; accord: boolean; age15: boolean; parent: boolean; message: string; envoi: boolean } = {
  premiere: null, deuxieme: null, accord: false, age15: accord().age15, parent: false, message: '', envoi: false,
};
const envoi = () => ({ compte: true, ...imagesAEnvoyer(etat.premiere, etat.deuxieme), accord: etat.accord, age15: etat.age15, parent: etat.parent });

const STATUTS: Record<MaPhoto['statut'], string> = {
  attente: 'En vérification : elle apparaîtra sur ta carte dès qu\'elle sera acceptée.',
  acceptee: 'Acceptée : elle est sur ta carte.',
  refusee: 'Pas retenue : tu peux en envoyer une autre.',
};
const etatPhoto = (p: MaPhoto) => `${STATUTS[p.statut]}${p.statut === 'refusee' && p.motif ? `<small>${echap(p.motif)}</small>` : ''}`;

function darius(texte: string): string {
  return `<section class="darius-bulle marge"><span class="db-medaillon">${portraitPersonnage('darius', 'content')}</span><p class="db-texte"><b>Darius</b>${texte}</p></section>`;
}

// Bloc de l'écran « Mon lutteur » : état de la photo et bouton vers cet écran.
export function blocPhoto(): string {
  return `<section class="bloc marge photo-bloc"><h2>Ma photo</h2>
    <div class="zone-ma-photo"><p class="note">${compteActuel() ? 'Chargement…' : 'Mets ta propre photo sur ta carte ! Il faut être connecté à ton compte.'}</p></div>
    ${compteActuel() && verrouillee() ? `<p class="note">${TEXTE_VERROU}</p><a class="lien" href="#photo">Retirer ma photo</a>` : `<button class="secondaire" data-ma-photo>${compteActuel() ? 'Mettre ma photo' : 'Me connecter pour mettre ma photo'}</button>`}</section>`;
}
// À la création du lutteur (30/11/2026, demande de Corentin) : Darius propose tout de suite la photo.
export function blocPhotoCreation(): string {
  const compte = !!compteActuel();
  return `${darius(compte
    ? `Tu veux mettre ta propre photo sur ta carte ? Envoie-moi ${photoDemandee()} : je la vérifie, puis elle remplace l'illustration.`
    : 'Tu pourras aussi mettre ta propre photo sur ta carte ! Il faut juste être connecté à ton compte.')}
    <div class="fin-boutons marge"><button class="secondaire" data-photo-creation>${compte ? 'Mettre ma photo' : 'Me connecter pour mettre ma photo'}</button></div>
    <p class="note marge">Tu peux aussi le faire plus tard, dans « Mon lutteur ».</p>`;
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
      : '<p class="note">Pas encore de photo : ta carte garde son illustration.</p>';
    const b = app.querySelector('[data-ma-photo]');
    if (b && p) b.textContent = p.statut === 'refusee' ? 'Envoyer une autre photo' : 'Changer de photo';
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
      ${darius(`Montre-nous le vrai lutteur ! Envoie-moi ${photoDemandee()}. Je la vérifie avant qu'elle apparaisse sur ta carte.`)}
      <section class="bloc marge">
        <h2>1. Ta photo de profil</h2>
        <p class="note">Elle sert dans les petits cadres (face-à-face, listes, pôle). Seule, elle sert aussi pour la carte.</p>
        <label class="secondaire lien-bouton photo-choisir">Choisir une photo<input type="file" accept="image/*" data-fichier="premiere" hidden></label>
        ${etat.premiere ? `<div class="photo-apercu petite"><img src="${etat.premiere.apercu}" alt="Aperçu de ta photo de profil"></div>` : ''}
      </section>
      <section class="bloc marge">
        <h2>2. Ta photo pour la carte <small>(facultatif)</small></h2>
        <p class="note">Elle remplace l'illustration de ta carte. Sans 2e photo, ta photo de profil sert aussi pour la carte.</p>
        <label class="secondaire lien-bouton photo-choisir">Choisir une 2e photo<input type="file" accept="image/*" data-fichier="deuxieme" hidden></label>
        ${etat.deuxieme ? `<div class="photo-apercu"><img src="${etat.deuxieme.apercu}" alt="Aperçu de ta carte"></div><button class="lien" data-sans-deuxieme>Enlever la 2e photo</button>` : ''}
      </section>
      <section class="bloc marge">
        <h2>3. Ton accord</h2>
        <div class="av-cases photo-cases">
          <label class="av-case"><input type="checkbox" data-case="accord" ${etat.accord ? 'checked' : ''}> C'est moi sur la photo, et j'accepte qu'elle soit vue par les autres joueurs.</label>
          <label class="av-case"><input type="checkbox" data-case="age15" ${etat.age15 ? 'checked' : ''}> J'ai 15 ans ou plus.</label>
          ${etat.age15 ? '' : `<label class="av-case"><input type="checkbox" data-case="parent" ${etat.parent ? 'checked' : ''}> Un de mes parents est d'accord.</label>`}
        </div>
        <p class="note">Pas de photo d'une autre personne, ni de texte, de logo ou de geste déplacé : elle serait refusée. Tu pourras la retirer quand tu veux.</p>
      </section>
      ${etat.message ? `<p class="message marge" role="alert">${echap(etat.message)}</p>` : ''}
      <div class="fin-boutons marge validation">
        <button class="principal gros" data-envoyer ${erreurEnvoi || etat.envoi ? 'disabled' : ''}>${etat.envoi ? 'Envoi…' : 'Envoyer ma photo'}</button>
        <button class="lien" data-retirer>Retirer ma photo actuelle</button>
        <a class="lien" href="#personnage">Retour</a>
      </div>
      ${erreurEnvoi && etat.premiere ? `<p class="note marge">${echap(erreurEnvoi)}</p>` : ''}
      <p class="note marge">Taille maximale après allègement : ${Math.round(REGLES.photos.poidsMax / 1000)} Ko par photo.</p>`;
}

function brancher() {
  app.querySelectorAll<HTMLInputElement>('[data-fichier]').forEach((champ) => champ.addEventListener('change', () => {
    const fichier = champ.files?.[0];
    if (!fichier) return;
    recadrer(fichier, (zone) => void traiterFichier(fichier, champ.dataset.fichier as 'premiere' | 'deuxieme', zone));
  }));
  brancherSuite();
}

// Photo choisie et recadrée : préparée aux deux tailles (carte et profil, même format 3:2).
async function traiterFichier(fichier: File, quoi: 'premiere' | 'deuxieme', zone: { x: number; y: number; l: number; h: number }) {
  {
    const P = REGLES.photos;
    const carte = await preparerImage(fichier, P.largeur, P.hauteur, zone);
    const presentation = typeof carte === 'string' ? carte : await preparerImage(fichier, P.largeurPresentation, P.hauteurPresentation, zone);
    if (typeof carte === 'string' || typeof presentation === 'string') { etat.message = typeof carte === 'string' ? carte : String(presentation); return ecranPhoto(); }
    if (etat[quoi]) URL.revokeObjectURL(etat[quoi]!.apercu);
    const vue = quoi === 'premiere' ? presentation : carte;
    etat[quoi] = { carte, presentation, apercu: URL.createObjectURL(new Blob([vue.octets as BlobPart], { type: `image/${vue.format}` })) };
    etat.message = '';
    ecranPhoto();
  }
}

// Recadrage à la main (1er/12/2026, demande de Corentin) : la photo glisse derrière un cadre fixe au
// format de la carte ; ce qui dépasse est assombri (ne sera pas gardé) ; une réglette l'agrandit.
function recadrer(fichier: File, valider: (zone: { x: number; y: number; l: number; h: number }) => void) {
  const url = URL.createObjectURL(fichier);
  const f = ouvrirFenetre(`
    <h2>Place ta photo</h2>
    <p class="note">Fais glisser ta photo pour la placer dans le cadre. Ce qui est en dehors ne sera pas gardé.</p>
    <div class="recadreur"><img class="rc-img" alt="Ta photo" draggable="false"><div class="rc-cadre" aria-hidden="true"></div></div>
    <label class="rc-zoom">Agrandir <input type="range" min="1" max="${ZOOM_MAX}" step="0.01" value="1" data-zoom></label>
    <div class="fin-boutons"><button class="principal" data-valider-cadre disabled>Valider le cadrage</button><button class="lien" data-annuler-cadre>Annuler</button></div>`);
  const boite = f.querySelector<HTMLElement>('.recadreur')!;
  const img = f.querySelector<HTMLImageElement>('.rc-img')!;
  const cadre = f.querySelector<HTMLElement>('.rc-cadre')!;
  const zoom = f.querySelector<HTMLInputElement>('[data-zoom]')!;
  let p: Placement = { zoom: 1, ox: 0, oy: 0 };
  const mesures = () => {
    const L = boite.clientWidth, cadreL = Math.round(L * 0.86), cadreH = Math.round(cadreL * REGLES.photos.hauteur / REGLES.photos.largeur);
    return { L, H: boite.clientHeight, cadreL, cadreH, fx: Math.round((L - cadreL) / 2), fy: Math.round((boite.clientHeight - cadreH) / 2) };
  };
  const dessiner = () => {
    const m = mesures();
    p = borner(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, p);
    const e = echelle(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, p.zoom);
    Object.assign(cadre.style, { left: `${m.fx}px`, top: `${m.fy}px`, width: `${m.cadreL}px`, height: `${m.cadreH}px` });
    Object.assign(img.style, { left: `${m.fx + p.ox}px`, top: `${m.fy + p.oy}px`, width: `${img.naturalWidth * e}px`, height: `${img.naturalHeight * e}px` });
  };
  img.addEventListener('load', () => {
    const m = mesures();
    p = placementDepart(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH);
    dessiner();
    f.querySelector<HTMLButtonElement>('[data-valider-cadre]')!.disabled = false;
  });
  img.addEventListener('error', () => { fermer(); etat.message = 'Cette photo n\'a pas pu être lue. Essaie une photo en JPEG ou PNG.'; ecranPhoto(); });
  img.src = url;
  // Glisser au doigt ou à la souris.
  let depart: { x: number; y: number; ox: number; oy: number } | null = null;
  boite.addEventListener('pointerdown', (ev) => { depart = { x: ev.clientX, y: ev.clientY, ox: p.ox, oy: p.oy }; boite.setPointerCapture(ev.pointerId); ev.preventDefault(); });
  boite.addEventListener('pointermove', (ev) => { if (!depart) return; p = { ...p, ox: depart.ox + ev.clientX - depart.x, oy: depart.oy + ev.clientY - depart.y }; dessiner(); });
  const lacher = () => { depart = null; };
  boite.addEventListener('pointerup', lacher);
  boite.addEventListener('pointercancel', lacher);
  // Agrandir en gardant le centre du cadre au même endroit de la photo.
  zoom.addEventListener('input', () => {
    const m = mesures();
    const avant = echelle(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, p.zoom);
    const z = Number(zoom.value);
    const apres = echelle(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, z);
    const cx = (m.cadreL / 2 - p.ox) / avant, cy = (m.cadreH / 2 - p.oy) / avant;
    p = { zoom: z, ox: m.cadreL / 2 - cx * apres, oy: m.cadreH / 2 - cy * apres };
    dessiner();
  });
  const fermer = () => { URL.revokeObjectURL(url); fermerFenetre(); };
  f.querySelector('[data-annuler-cadre]')!.addEventListener('click', fermer);
  f.querySelector('[data-valider-cadre]')!.addEventListener('click', () => {
    const m = mesures();
    const zone = rectSource(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, p);
    fermer();
    valider(zone);
  });
}

function brancherSuite() {
  app.querySelectorAll<HTMLInputElement>('[data-case]').forEach((c) => c.addEventListener('change', () => {
    etat[c.dataset.case as 'accord' | 'age15' | 'parent'] = c.checked;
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
    if (ok) oublierMaPhoto();
    etat.message = ok ? 'Ta photo est retirée : ta carte reprend son illustration.' : 'Impossible de retirer ta photo pour le moment.';
    ecranPhoto();
  });
}

// Après un envoi : on repart de zéro la prochaine fois.
function oublier() {
  for (const k of ['premiere', 'deuxieme'] as const) { if (etat[k]) URL.revokeObjectURL(etat[k]!.apercu); etat[k] = null; }
  etat.accord = false; etat.parent = false; etat.message = '';
}

// À l'ouverture du jeu (étape 2) : si Corentin a accepté ou refusé la photo depuis la dernière fois,
// Darius le dit au joueur, une seule fois. `quandLibre` : attend qu'aucune autre fenêtre ne soit ouverte.
export async function annoncerDecisionPhoto(quandLibre: () => Promise<boolean>) {
  if (!compteActuel()) return;
  const p = decisionAAnnoncer(await lireMaPhoto().catch(() => null));
  if (!p || !(await quandLibre()) || S.mode === 'ligne' || S.tuto) return;
  noterDecisionVue(p);
  if (p.statut === 'acceptee') { noterGradePhoto(true); await chargerMaPhoto(redessinerSiPossible); }
  const f = p.statut === 'acceptee'
    ? ouvrirFenetre(`${darius('Ta photo est validée ! Elle apparaît maintenant sur ta carte Personnage. Tes adversaires vont voir à qui ils ont affaire.')}
      ${p.carte ? `<div class="photo-apercu"><img src="${p.carte}" alt="Ta photo acceptée"></div>` : ''}
      <div class="fin-boutons"><a class="principal lien-bouton" href="#personnage" data-fermer-photo>Voir mon lutteur</a><button class="lien" data-fermer-photo>Fermer</button></div>`)
    : ouvrirFenetre(`${darius(`Ta photo n'a pas été retenue${p.motif ? ` : ${echap(p.motif)}` : '.'} Pas de souci, envoie-m'en une autre !`)}
      <div class="fin-boutons"><a class="principal lien-bouton" href="#photo" data-fermer-photo>Envoyer une autre photo</a><button class="lien" data-fermer-photo>Plus tard</button></div>`);
  f.querySelectorAll('[data-fermer-photo]').forEach((b) => b.addEventListener('click', () => fermerFenetre()));
}

// Redessine l'écran affiché quand la photo de ma carte change (hors combat et hors jeu en ligne).
export function redessinerSiPossible() {
  if (S.partie || S.mode === 'ligne' || S.tuto || document.querySelector('.voile, .scene-dialogue')) return;
  if (['', '#', '#menu', '#personnage', '#collection', '#profil'].includes(location.hash)) route();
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
