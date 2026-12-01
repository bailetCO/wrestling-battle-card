// Écran « Version de test réservée » (01/12/2026) : ce que voit un joueur qui ouvre l'adresse de test
// sans être l'administrateur. Un seul bouton, vers la version normale du jeu (sa partie l'y attend).

import { adresseNormale } from '../canal';
import { poserFond } from '../fonds';

export function afficherPorteTest() {
  document.title = 'Wrestling Battle Card — version de test';
  poserFond('leger');
  document.getElementById('chargement')?.remove();
  document.getElementById('studio')?.remove(); // écran d'ouverture « Studio Cocoach »
  const app = document.getElementById('app')!;
  app.innerHTML = `
    <main class="porte-test">
      <header class="titre"><h1>Version de test réservée</h1>
        <p>Cette adresse sert à essayer les nouveautés avant leur sortie. Elle est réservée à l'administrateur du jeu.</p></header>
      <section class="bloc">
        <p>Ta partie t'attend dans la version normale du jeu. Les nouveautés y arrivent chaque soir à 20 h.</p>
        <a class="principal lien-bouton" href="${adresseNormale()}">Aller au jeu</a>
      </section>
    </main>`;
}
