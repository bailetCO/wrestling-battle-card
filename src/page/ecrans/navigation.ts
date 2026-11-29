import { ecranClassement } from './classement';
// Navigation entre les écrans (adresse après le #).

import { ecranLegal } from './legal';
import { ecranPass } from './pass';
import { sauver } from '../collection';
import { noterVisite } from '../menu';
import { ecranAccueil, ecranMenu } from './accueil';
import { ecranAmis } from './amis';
import { ecranArene, ecranCombatMenu } from './carriere';
import { ecranMonClub, ecranSocial, quitterEchange } from './club';
import { ecranCollection, ecranFusion } from './collection';
import { fermerFenetre } from './combat';
import { S, app } from './commun';
import { doitChoisirDepart, ecranBienvenue, ecranInvitation, invitationOk } from './beta';
import { ecranHistoire, ecranQuetes, ecranRecompenses, ecranSaison } from './progression';
import { ecranTournois } from './tournois';
import { ecranTableau } from './tableau';
import { ecranProfil } from './profil';
import { ecranChallenges } from './createurs';
import { ecranRegles, ecranTutoriel } from './tutoriel';
import { doitCreerPersonnage, ecranCreationPersonnage, ecranPersonnage } from './personnage';

// ---------- Navigation ----------

export function route() {
  fermerFenetre();
  const h = location.hash;
  if (doitChoisirDepart()) return ecranBienvenue(); // appareil neuf : nouveau joueur ou compte existant
  if (!invitationOk()) return ecranInvitation(); // bêta fermée
  if (!S.collection.coach || h === '#pseudo') return ecranAccueil();
  // Carte Personnage : créée avec Darius avant tout le reste (les anciens joueurs peuvent remettre à plus tard).
  if (doitCreerPersonnage() && !S.tuto && S.mode !== 'ligne' && h !== '#legal') return ecranCreationPersonnage();
  if (noterVisite(S.collection, h)) sauver(S.collection); // la tuile ne porte plus « Nouveau »
  if (h === '#amis') { S.ordiEnLigne = false; return ecranAmis(); }
  if (S.mode === 'ligne') return; // un combat en ligne est en cours : on n'y touche pas
  if (h === '#collection' || h === '#galerie') return ecranCollection();
  if (h === '#fusion') return ecranFusion();
  if (h === '#social') return ecranSocial();
  // Onglet Boutique (refonte v1) : la boutique est encore dans Social, on y va directement.
  if (h === '#boutique') { ecranSocial(); app.querySelector('.boutique-jour, .boutique')?.scrollIntoView({ block: 'start' }); return; }
  if (h === '#club') return ecranMonClub();
  if (h === '#histoire') return ecranHistoire();
  if (h === '#personnage') return ecranPersonnage();
  if (h === '#saison') return ecranSaison();
  if (h === '#legal') return ecranLegal();
  if (h === '#pass') return ecranPass();
  if (h === '#quetes') return ecranQuetes();
  if (h === '#tableau') return ecranTableau();
  if (h === '#profil') return ecranProfil();
  if (h === '#challenges') return ecranChallenges();
  if (h === '#recompenses') return ecranRecompenses();
  if (h === '#tournois') return ecranTournois();
  if (h === '#classement') return ecranClassement();
  if (h === '#rapide') return ecranArene(true);
  quitterEchange();
  if (h === '#combat') return ecranCombatMenu();
  if (h === '#regles') return ecranRegles();
  if (h === '#tutoriel') return ecranTutoriel();
  if (h === '#arene') { S.defiChoisi = null; S.ordiEnLigne = false; return ecranArene(); }
  if (!S.partie) ecranMenu();
}
