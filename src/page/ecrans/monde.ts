// Écran du monde ouvert (#monde), en construction (Corentin, 07/12/2026). Réservé à l'administrateur dans le jeu, ouvert
// dans l'aperçu d'essai (canal « apercu », coupé du serveur). La 3D est dans src/monde/scene.ts : dans le jeu, construite
// à part (fichier monde.js) et chargée seulement à l'ouverture de cet écran ; dans l'aperçu, incluse dans la page.
//
// Refonte « tout dans le monde », étape A (07/12/2026) : le joueur ne quitte plus le monde.
// - Le monde vit dans sa propre couche, posée à côté de #app (les écrans du jeu réécrivent #app) : il reste affiché.
// - Toucher la bulle d'un meuble, d'un panneau ou d'un personnage ouvre la petite fenêtre : nom, illustration, choix.
// - Un choix affiche la section actuelle du jeu dans #app, présenté en fenêtre par-dessus le monde (classe
//   « monde-fenetre » sur la page), avec une barre (nom et croix). La croix, ou un bouton « Retour » de la section,
//   ramène au monde, au même endroit, sans rien recharger.
// - Un combat prend tout l'écran (le monde s'arrête pour libérer la mémoire), puis on retrouve le monde.
// Les règles (quels choix, fenêtre ou plein écran) sont dans src/moteur/monde.ts ; les tailles dans REGLES.monde.fenetre.

import { REGLES } from '../../moteur';
import { affichageMonde, choixDe, type Batiment } from '../../moteur/monde';
import { adminConnu } from '../admin';
import { versionApercu } from '../canal';
import { conseilDarius } from '../coup-de-pouce';
import { fondDe } from '../fonds';
import { ECRANS_DU_COMBAT } from '../retour-accueil';
import { S, app } from './commun';
import { etatJoueur } from './coup-de-pouce';

interface Ou { lieu: string; x: number; z: number }
interface Lance { arreter: () => void; placer: (x: number, z: number) => void; etat: () => Ou; figer: (oui: boolean) => void }
interface ModuleMonde { lancerMonde: (conteneur: HTMLElement, options?: { ouvrir?: (b: Batiment) => void; depart?: Ou | null; surLieu?: (nom: string) => void }) => Lance }

const IMG = import.meta.env?.BASE_URL ?? './';
const DARIUS = `${IMG}personnages/darius/visage.webp`;
let couche: HTMLElement | null = null; // la couche du monde, hors de #app
let enCours: Lance | null = null;
let minuteur = 0;
// Le joueur est entré dans le monde : depuis, les sections s'ouvrent en fenêtre et l'accueil ramène au monde.
let dedans = false;
// Où il était dans le monde (lieu et position), pour l'y remettre après un combat.
let memo: Ou | null = null;
let nomLieu = 'Monde ouvert';
let petite: HTMLElement | null = null; // la petite fenêtre d'interaction (nom, illustration, choix)
let entete: HTMLElement | null = null; // la barre de la fenêtre d'une section (nom et croix)
let titreSection = 'Menus';
let relancerConseil: () => void = () => {};

export const mondeOuvert = () => versionApercu || adminConnu();

// Un combat est à l'écran ou en cours (le tutoriel et les combats en ligne aussi) : il prend tout l'écran.
function enCombat(): boolean {
  const p = S.partie as { etat: { termine: unknown } } | null;
  const fini = !!p && !!p.etat.termine && !app.querySelector(ECRANS_DU_COMBAT);
  return (!!p && !fini) || S.mode === 'ligne' || !!S.engage || !!S.tuto;
}
const actif = () => dedans && mondeOuvert() && !!S.collection.coach;

// La 3D s'arrête et sa couche disparaît (mémoire du téléphone libérée) ; on retient où était le joueur.
export function arreterMonde() {
  if (enCours) memo = enCours.etat();
  enCours?.arreter();
  enCours = null;
  clearTimeout(minuteur);
  petite = null;
  couche?.remove();
  couche = null;
  entete?.remove();
  entete = null;
  document.body.classList.remove('dans-monde', 'monde-fenetre');
}

// À chaque changement d'adresse : le monde ne s'arrête que si le joueur n'y est pas entré, ou pour un combat.
export function quitterMondeSiBesoin(h: string) {
  if (!actif() || affichageMonde(h, enCombat()) === 'plein') arreterMonde();
}

// Dans le monde, l'accueil du jeu n'existe plus : y revenir (bouton « Retour » d'une section, fin d'un combat) ramène
// au monde.
export function retourVersMonde(h: string): boolean {
  if (h === '#monde' || !actif() || affichageMonde(h, enCombat()) !== 'monde') return false;
  location.replace('#monde');
  return true;
}

function chargerModule(): Promise<ModuleMonde> {
  // En développement et dans l'aperçu : le fichier source (inclus dans la page) ; en ligne : monde.js, publié à côté.
  if (import.meta.env.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene');
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<ModuleMonde>;
}

// ---------- La petite fenêtre d'interaction ----------

interface Petite { nom: string; image?: string | null; portrait?: boolean; texte?: string; choix: { nom: string; ecran: string }[] }

function fermerPetite() {
  if (!petite) return;
  petite.remove();
  petite = null;
  if (location.hash === '#monde') { enCours?.figer(false); relancerConseil(); }
}

// Un choix : sa section s'ouvre dans la fenêtre, sous le nom du lieu.
function ouvrirSection(titre: string, ecran: string) {
  titreSection = titre;
  petite?.remove();
  petite = null;
  location.hash = ecran;
}

function ouvrirPetite(f: Petite) {
  if (!couche) return;
  petite?.remove();
  clearTimeout(minuteur);
  enCours?.figer(true);
  const voile = document.createElement('div');
  voile.className = 'monde-voile';
  const carte = document.createElement('div');
  carte.className = 'monde-carte';
  carte.setAttribute('role', 'dialog');
  carte.setAttribute('aria-label', f.nom);
  const croix = document.createElement('button');
  croix.type = 'button';
  croix.className = 'monde-croix';
  croix.setAttribute('aria-label', 'Fermer et revenir au monde');
  croix.textContent = '✕';
  croix.addEventListener('click', fermerPetite);
  const bandeau = !!f.image && !f.portrait;
  carte.classList.toggle('mc-sans-image', !bandeau);
  if (!bandeau) carte.append(croix);
  if (f.image) {
    const img = document.createElement('img');
    img.className = f.portrait ? 'mc-portrait' : 'mc-image';
    img.src = f.image;
    img.alt = '';
    img.addEventListener('error', () => img.remove()); // image absente : la fenêtre reste lisible sans elle
    carte.append(img);
  }
  const nom = document.createElement('h2');
  nom.textContent = f.nom;
  carte.append(nom);
  if (f.texte) { const t = document.createElement('p'); t.textContent = f.texte; carte.append(t); }
  if (f.choix.length) {
    const liste = document.createElement('div');
    liste.className = 'mc-choix';
    for (const c of f.choix) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.nom;
      b.addEventListener('click', () => ouvrirSection(f.nom, c.ecran));
      liste.append(b);
    }
    carte.append(liste);
  }
  if (bandeau) carte.append(croix);
  voile.append(carte);
  voile.addEventListener('click', (ev) => { if (ev.target === voile) fermerPetite(); });
  couche.append(voile);
  petite = voile;
}

// Dans le monde, un conseil qui renvoie à l'accueil du jeu ouvre les menus.
const lienConseil = (lien: string) => (affichageMonde(lien, false) === 'fenetre' ? lien : '#menu');

// La fenêtre d'un élément du monde. Illustration : celle de la section de son premier choix (src/page/fonds.ts) ;
// Darius a son portrait et ajoute son conseil du moment ; les autres personnages n'ont pas encore d'image.
function fenetreDe(b: Batiment) {
  const choix = choixDe(b);
  if (b.id === 'club-darius') {
    const c = conseilDarius(etatJoueur());
    return ouvrirPetite({ nom: b.nom, image: DARIUS, portrait: true, texte: `${b.dialogue?.texte ?? ''} ${c.texte}`.trim(), choix: [...choix, { nom: c.bouton, ecran: lienConseil(c.lien) }] });
  }
  const fond = choix.length ? fondDe(choix[0].ecran) : null;
  ouvrirPetite({
    nom: b.nom,
    image: fond ? `${IMG}ui/fonds/${fond}.webp` : null,
    texte: b.dialogue?.texte ?? (choix.length ? '' : 'Rien à faire ici pour l’instant.'),
    choix,
  });
}

// Coup de pouce de Darius dans le monde : après REGLES.coupDePouce.inactiviteMs sans toucher l'écran, son rond apparaît ;
// un appui ouvre son conseil (le même que sur les menus) dans la petite fenêtre, avec le choix qui y mène.
function brancherCoupDePouce(zone: HTMLElement) {
  const rond = document.createElement('button');
  rond.type = 'button';
  rond.className = 'monde-darius';
  rond.hidden = true;
  rond.setAttribute('aria-label', 'Un conseil de Darius');
  rond.innerHTML = `<img src="${DARIUS}" alt="">`;
  zone.parentElement!.append(rond);
  relancerConseil = () => {
    clearTimeout(minuteur);
    rond.hidden = true;
    minuteur = window.setTimeout(() => { if (!petite && location.hash === '#monde') rond.hidden = false; }, REGLES.coupDePouce.inactiviteMs);
  };
  zone.addEventListener('pointerdown', relancerConseil);
  zone.addEventListener('touchstart', relancerConseil, { passive: true });
  // Marcher longtemps sans lever le doigt, c'est toucher l'écran : le rond n'apparaît pas pendant la marche.
  zone.addEventListener('touchmove', relancerConseil, { passive: true });
  zone.addEventListener('pointermove', (e) => { if (e.buttons) relancerConseil(); });
  rond.addEventListener('click', () => {
    rond.hidden = true;
    const c = conseilDarius(etatJoueur());
    ouvrirPetite({ nom: 'Darius', image: DARIUS, portrait: true, texte: c.texte, choix: [{ nom: c.bouton, ecran: lienConseil(c.lien) }] });
  });
  relancerConseil();
}

// ---------- La couche du monde ----------

function assurerMonde() {
  if (couche) return;
  const F = REGLES.monde.fenetre;
  const style = document.documentElement.style;
  style.setProperty('--mf-haut', `${F.haut}px`);
  style.setProperty('--mf-marge', `${F.marge}px`);
  style.setProperty('--mf-entete', `${F.entete}px`);
  const c = document.createElement('div');
  c.className = 'monde';
  c.innerHTML = `<div class="monde-scene" id="monde-scene"></div>
    <button type="button" class="monde-menus" data-menus aria-label="Ouvrir les menus du jeu">☰ Menus</button>
    <p class="monde-titre" id="monde-titre">${nomLieu}</p>
    ${memo ? '' : '<p class="monde-aide" id="monde-aide">Glissez le doigt pour marcher. Approchez une porte pour entrer.</p>'}
    <p class="monde-charge" id="monde-charge">Chargement du monde…</p>`;
  document.body.append(c);
  couche = c;
  c.querySelector('[data-menus]')!.addEventListener('click', () => ouvrirSection('Menus', '#menu'));
  const scene = c.querySelector<HTMLElement>('#monde-scene')!;
  chargerModule()
    .then((m) => {
      if (couche !== c) return; // le joueur est déjà reparti (combat)
      c.querySelector('#monde-charge')?.remove();
      enCours = m.lancerMonde(scene, {
        depart: memo,
        surLieu: (nom) => { nomLieu = nom; const t = c.querySelector('#monde-titre'); if (t) t.textContent = nom; },
        ouvrir: fenetreDe,
      });
      if (versionApercu) (window as unknown as { __monde?: Lance }).__monde = enCours; // essais automatiques de l'aperçu
      const oterAide = () => c.querySelector('#monde-aide')?.remove();
      scene.addEventListener('pointerdown', oterAide, { once: true });
      scene.addEventListener('touchstart', oterAide, { once: true, passive: true });
      brancherCoupDePouce(scene);
      majAffichageMonde();
    })
    .catch(() => {
      const t = c.querySelector('#monde-charge');
      if (t) t.textContent = 'Le monde n’a pas pu se charger. Vérifiez la connexion, puis revenez.';
    });
}

function majEntete(visible: boolean) {
  if (!visible) { entete?.remove(); entete = null; return; }
  if (!entete) {
    entete = document.createElement('div');
    entete.className = 'monde-entete';
    entete.innerHTML = '<b></b><button type="button" class="monde-croix" aria-label="Fermer et revenir au monde">✕</button>';
    entete.querySelector('button')!.addEventListener('click', () => { location.hash = '#monde'; });
    document.body.append(entete);
  }
  entete.querySelector('b')!.textContent = titreSection;
}

// Met l'affichage en accord avec la règle (affichageMonde) : le monde seul, une section en fenêtre par-dessus le monde,
// ou un combat en plein écran. Appelée à chaque changement d'adresse et à chaque écran redessiné.
let surveille = false;
let adresseVue = '';
export function majAffichageMonde() {
  if (!surveille) { surveille = true; new MutationObserver(() => majAffichageMonde()).observe(app, { childList: true }); }
  if (!actif()) return;
  const a = affichageMonde(location.hash, enCombat());
  if (a === 'plein') return arreterMonde();
  if (a === 'monde' && location.hash !== '#monde') return location.replace('#monde'); // accueil redessiné sans changer d'adresse
  assurerMonde();
  document.body.classList.add('dans-monde');
  document.body.classList.toggle('monde-fenetre', a === 'fenetre');
  majEntete(a === 'fenetre');
  if (a === 'fenetre') {
    petite?.remove();
    petite = null;
    clearTimeout(minuteur);
    enCours?.figer(true);
    if (adresseVue !== location.hash) app.scrollTop = 0; // nouvelle section : on la lit depuis le haut
  } else if (!petite) {
    enCours?.figer(false);
    if (adresseVue !== location.hash) relancerConseil();
  }
  adresseVue = location.hash;
}

export function ecranMonde() {
  if (!mondeOuvert()) {
    arreterMonde();
    app.innerHTML = `<main class="sous-menu"><header class="titre"><h1>Monde ouvert</h1><p>En construction : bientôt dans le jeu.</p></header>
      <a class="principal lien-bouton" href="#">Retour</a></main>`;
    return;
  }
  dedans = true;
  app.innerHTML = ''; // la section affichée dans la fenêtre s'efface, le monde reste
  majAffichageMonde();
}
