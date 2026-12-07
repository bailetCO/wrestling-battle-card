// Écran du monde ouvert (#monde), étape 1 « socle » (Corentin, 07/12/2026) : réservé à l'administrateur tant que le
// monde est en construction. La 3D est dans src/monde/scene.ts, construite à part (fichier monde.js) et chargée
// seulement à l'ouverture de cet écran : les autres joueurs ne téléchargent rien de plus.

import { adminConnu } from '../admin';
import { app } from './commun';

interface ModuleMonde { lancerMonde: (conteneur: HTMLElement, options?: { ouvrir?: (b: { ecran: string | null }) => void }) => { arreter: () => void } }

let enCours: { arreter: () => void } | null = null;

// Quitter l'écran (changement d'adresse) arrête la 3D et libère la mémoire du téléphone.
export function arreterMonde() {
  enCours?.arreter();
  enCours = null;
  document.body.classList.remove('dans-monde');
}

function chargerModule(): Promise<ModuleMonde> {
  // En développement, Vite sert le fichier source ; en ligne, le fichier monde.js publié à côté du jeu.
  if (import.meta.env.DEV) return import('../../monde/scene');
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<ModuleMonde>;
}

export function ecranMonde() {
  arreterMonde();
  if (!adminConnu()) {
    app.innerHTML = `<main class="sous-menu"><header class="titre"><h1>Monde ouvert</h1><p>En construction : bientôt dans le jeu.</p></header>
      <a class="principal lien-bouton" href="#">Retour</a></main>`;
    return;
  }
  document.body.classList.add('dans-monde');
  app.innerHTML = `<main class="monde">
    <div class="monde-scene" id="monde-scene"></div>
    <a class="monde-retour" href="#" aria-label="Retour au jeu">‹ Retour</a>
    <p class="monde-titre">Monde ouvert · étape 2</p>
    <p class="monde-aide" id="monde-aide">Glissez le doigt pour marcher. Plus loin, il court.</p>
    <p class="monde-charge" id="monde-charge">Chargement du monde…</p>
  </main>`;
  const scene = document.getElementById('monde-scene')!;
  chargerModule()
    .then((m) => {
      if (!document.body.contains(scene)) return; // le joueur est déjà reparti
      document.getElementById('monde-charge')?.remove();
      enCours = m.lancerMonde(scene, { ouvrir: (b) => { if (b.ecran) location.hash = b.ecran; } });
      scene.addEventListener('pointerdown', () => document.getElementById('monde-aide')?.remove(), { once: true });
    })
    .catch(() => {
      const c = document.getElementById('monde-charge');
      if (c) c.textContent = 'Le monde n’a pas pu se charger. Vérifiez la connexion, puis revenez.';
    });
}
