// Écran du monde ouvert (#monde), en construction (Corentin, 07/12/2026). Réservé à l'administrateur dans le jeu, ouvert
// dans l'aperçu d'essai (canal « apercu », coupé du serveur). La 3D est dans src/monde/scene.ts : dans le jeu, construite
// à part (fichier monde.js) et chargée seulement à l'ouverture de cet écran ; dans l'aperçu, incluse dans la page.
// Étape 3 : une porte ouvre l'écran actuel du jeu ; en revenant à l'accueil, on retrouve le monde devant cette porte ;
// bouton « Menus » (raccourci vers les menus actuels) ; coup de pouce de Darius après un moment sans toucher l'écran.

import { REGLES } from '../../moteur';
import { adminConnu } from '../admin';
import { versionApercu } from '../canal';
import { conseilDarius } from '../coup-de-pouce';
import { S, app, echap } from './commun';
import { etatJoueur } from './coup-de-pouce';

interface Ou { lieu: string; x: number; z: number }
interface Lance { arreter: () => void; placer: (x: number, z: number) => void; etat: () => Ou }
interface ModuleMonde { lancerMonde: (conteneur: HTMLElement, options?: { ouvrir?: (b: { id: string; ecran: string | null }) => void; depart?: Ou | null; surLieu?: (nom: string) => void }) => Lance }

const IMG = import.meta.env?.BASE_URL ?? './';
let enCours: Lance | null = null;
let minuteur = 0;
// Le joueur a quitté le monde en utilisant un élément (meuble, panneau) : le retour de l'écran le ramène au monde.
let porteQuittee: string | null = null;
// Où il était dans le monde (lieu et position), pour l'y remettre à son retour.
let memo: Ou | null = null;

export const mondeOuvert = () => versionApercu || adminConnu();

// Quitter l'écran (changement d'adresse) arrête la 3D et libère la mémoire du téléphone.
export function arreterMonde() {
  if (enCours) memo = enCours.etat();
  enCours?.arreter();
  enCours = null;
  clearTimeout(minuteur);
  document.body.classList.remove('dans-monde');
}

// Revenu à l'accueil après être entré dans une maison du monde : on retourne au monde, devant sa porte.
export function retourVersMonde(h: string): boolean {
  if (!porteQuittee || !mondeOuvert() || !(h === '' || h === '#' || h === '#menu')) return false;
  location.replace('#monde');
  return true;
}

function chargerModule(): Promise<ModuleMonde> {
  // En développement et dans l'aperçu : le fichier source (inclus dans la page) ; en ligne : monde.js, publié à côté.
  if (import.meta.env.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene');
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<ModuleMonde>;
}

// Coup de pouce de Darius dans le monde : après REGLES.coupDePouce.inactiviteMs sans toucher l'écran, son rond apparaît ;
// un appui ouvre son conseil (le même que sur les menus), avec un bouton qui y mène.
function brancherCoupDePouce(zone: HTMLElement) {
  const ecran = zone.parentElement!;
  const rond = document.createElement('button');
  rond.type = 'button';
  rond.className = 'monde-darius';
  rond.hidden = true;
  rond.setAttribute('aria-label', 'Un conseil de Darius');
  rond.innerHTML = `<img src="${IMG}personnages/darius/visage.webp" alt="">`;
  ecran.append(rond);
  const relancer = () => {
    clearTimeout(minuteur);
    rond.hidden = true;
    minuteur = window.setTimeout(() => { if (!ecran.querySelector('.monde-conseil')) rond.hidden = false; }, REGLES.coupDePouce.inactiviteMs);
  };
  zone.addEventListener('pointerdown', relancer);
  zone.addEventListener('touchstart', relancer, { passive: true });
  rond.addEventListener('click', () => {
    rond.hidden = true;
    const c = conseilDarius(etatJoueur());
    const bulle = document.createElement('div');
    bulle.className = 'monde-conseil';
    bulle.innerHTML = `<img src="${IMG}personnages/darius/visage.webp" alt=""><p><b>Darius</b> ${echap(c.texte)}</p>
      <div class="mc-boutons"><button type="button" data-plus-tard>Plus tard</button><button type="button" class="mc-aller" data-aller>${echap(c.bouton)}</button></div>`;
    ecran.append(bulle);
    bulle.querySelector('[data-plus-tard]')!.addEventListener('click', () => { bulle.remove(); relancer(); });
    bulle.querySelector('[data-aller]')!.addEventListener('click', () => { bulle.remove(); porteQuittee = 'conseil'; location.hash = c.lien || '#menu'; });
  });
  relancer();
}

export function ecranMonde() {
  arreterMonde();
  if (!mondeOuvert()) {
    app.innerHTML = `<main class="sous-menu"><header class="titre"><h1>Monde ouvert</h1><p>En construction : bientôt dans le jeu.</p></header>
      <a class="principal lien-bouton" href="#">Retour</a></main>`;
    return;
  }
  document.body.classList.add('dans-monde');
  app.innerHTML = `<main class="monde">
    <div class="monde-scene" id="monde-scene"></div>
    <button type="button" class="monde-menus" data-menus aria-label="Ouvrir les menus du jeu">☰ Menus</button>
    <p class="monde-titre" id="monde-titre">Monde ouvert</p>
    <p class="monde-aide" id="monde-aide">Glissez le doigt pour marcher. Approchez une porte pour entrer.</p>
    <p class="monde-charge" id="monde-charge">Chargement du monde…</p>
  </main>`;
  app.querySelector('[data-menus]')!.addEventListener('click', () => { porteQuittee = null; location.hash = '#menu'; });
  const scene = document.getElementById('monde-scene')!;
  porteQuittee = null;
  chargerModule()
    .then((m) => {
      if (!document.body.contains(scene)) return; // le joueur est déjà reparti
      document.getElementById('monde-charge')?.remove();
      if (memo) document.getElementById('monde-aide')?.remove();
      enCours = m.lancerMonde(scene, {
        depart: memo,
        surLieu: (nom) => { const t = document.getElementById('monde-titre'); if (t) t.textContent = nom; },
        ouvrir: (b) => {
          if (!b.ecran) return;
          porteQuittee = b.id;
          location.hash = b.ecran;
        },
      });
      if (versionApercu) (window as unknown as { __monde?: Lance }).__monde = enCours; // essais automatiques de l'aperçu
      scene.addEventListener('pointerdown', () => document.getElementById('monde-aide')?.remove(), { once: true });
      scene.addEventListener('touchstart', () => document.getElementById('monde-aide')?.remove(), { once: true, passive: true });
      brancherCoupDePouce(scene);
    })
    .catch(() => {
      const c = document.getElementById('monde-charge');
      if (c) c.textContent = 'Le monde n’a pas pu se charger. Vérifiez la connexion, puis revenez.';
    });
}

// Bouton « Monde », sur tous les écrans du jeu quand le monde est ouvert (aperçu d'essai, administrateur) : le retour
// au monde, toujours au même endroit. Jamais pendant un combat, le tutoriel ou un combat en ligne.
let boutonMonde: HTMLButtonElement | null = null;
let surveille = false;
export function majBoutonMonde() {
  if (!surveille) { surveille = true; new MutationObserver(() => majBoutonMonde()).observe(app, { childList: true }); }
  const visible = mondeOuvert() && location.hash !== '#monde' && !!S.collection.coach && !S.partie && S.mode !== 'ligne' && !S.engage && !S.tuto;
  if (!visible) { boutonMonde?.remove(); boutonMonde = null; return; }
  if (boutonMonde) return;
  boutonMonde = document.createElement('button');
  boutonMonde.type = 'button';
  boutonMonde.className = 'retour-monde';
  boutonMonde.textContent = '↩ Monde';
  boutonMonde.setAttribute('aria-label', 'Retourner dans le monde ouvert');
  boutonMonde.addEventListener('click', () => { porteQuittee = null; location.hash = '#monde'; });
  document.body.append(boutonMonde);
}
