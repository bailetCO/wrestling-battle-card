// Écran du monde ouvert (#monde), en construction (Corentin, 07/12/2026). Réservé à l'administrateur dans le jeu, ouvert
// dans l'aperçu d'essai (canal « apercu », coupé du serveur). La 3D est dans src/monde/scene.ts : dans le jeu, construite
// à part (fichier monde.js) et chargée seulement à l'ouverture de cet écran ; dans l'aperçu, incluse dans la page.
// Étape 3 : une porte ouvre l'écran actuel du jeu ; en revenant à l'accueil, on retrouve le monde devant cette porte ;
// bouton « Menus » (raccourci vers les menus actuels) ; coup de pouce de Darius après un moment sans toucher l'écran.

import { REGLES } from '../../moteur';
import { adminConnu } from '../admin';
import { versionApercu } from '../canal';
import { BATIMENTS } from '../../monde/ile-principale';
import { conseilDarius } from '../coup-de-pouce';
import { app, echap } from './commun';
import { etatJoueur } from './coup-de-pouce';

interface Lance { arreter: () => void; placer: (x: number, z: number) => void }
interface ModuleMonde { lancerMonde: (conteneur: HTMLElement, options?: { ouvrir?: (b: { id: string; ecran: string | null }) => void }) => Lance }

const IMG = import.meta.env?.BASE_URL ?? './';
let enCours: Lance | null = null;
let minuteur = 0;
// Maison dont le joueur vient de passer la porte (null : il n'est pas parti du monde par une porte).
let porteQuittee: string | null = null;

export const mondeOuvert = () => versionApercu || adminConnu();

// Quitter l'écran (changement d'adresse) arrête la 3D et libère la mémoire du téléphone.
export function arreterMonde() {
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
    <p class="monde-titre">Monde ouvert · étape 3</p>
    <p class="monde-aide" id="monde-aide">Glissez le doigt pour marcher. Approchez une porte pour entrer.</p>
    <p class="monde-charge" id="monde-charge">Chargement du monde…</p>
  </main>`;
  app.querySelector('[data-menus]')!.addEventListener('click', () => { porteQuittee = null; location.hash = '#menu'; });
  const scene = document.getElementById('monde-scene')!;
  const retour = porteQuittee;
  porteQuittee = null;
  chargerModule()
    .then((m) => {
      if (!document.body.contains(scene)) return; // le joueur est déjà reparti
      document.getElementById('monde-charge')?.remove();
      enCours = m.lancerMonde(scene, {
        ouvrir: (b) => {
          if (!b.ecran) return;
          porteQuittee = b.id;
          location.hash = b.ecran;
        },
      });
      if (versionApercu) (window as unknown as { __monde?: Lance }).__monde = enCours; // essais automatiques de l'aperçu
      // De retour d'une maison : devant sa porte, un pas plus loin que la bulle (elle ne s'ouvre pas toute seule).
      const b = BATIMENTS.find((x) => x.id === retour);
      if (b) {
        const dx = b.porte.x - b.x, dz = b.porte.z - b.z, d = Math.hypot(dx, dz) || 1;
        enCours.placer(b.porte.x + (dx / d) * 1.4, b.porte.z + (dz / d) * 1.4);
        document.getElementById('monde-aide')?.remove();
      }
      scene.addEventListener('pointerdown', () => document.getElementById('monde-aide')?.remove(), { once: true });
      scene.addEventListener('touchstart', () => document.getElementById('monde-aide')?.remove(), { once: true, passive: true });
      brancherCoupDePouce(scene);
    })
    .catch(() => {
      const c = document.getElementById('monde-charge');
      if (c) c.textContent = 'Le monde n’a pas pu se charger. Vérifiez la connexion, puis revenez.';
    });
}
