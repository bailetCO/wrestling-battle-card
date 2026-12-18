// Point d'entrée de la page (01/12/2026). La version de test (voir canal.ts) n'ouvre le jeu qu'au compte
// administrateur : les autres voient « Version de test réservée » et un bouton vers la version normale,
// sans que le jeu démarre (rien n'est lu ni écrit dans leur sauvegarde).

import './style.css';
import './collection-monde.css';
import './montre.css';
import './trottinette.css';
import './or-email.css'; // « Or & Émail » : en dernier, il l'emporte (docs/studio/GUIDE-DE-STYLE.md)
import './nexus.css'; // le Nexus WBC, « Minuit Doré » (GUIDE-DE-STYLE § 9)
import { versionTest } from './canal';
import { adminConnu, verifierAdmin } from './admin';
import { afficherPorteTest } from './ecrans/porte-test';

if (versionTest && !adminConnu()) {
  afficherPorteTest();
} else {
  void import('./main');
  // Vérification en ligne : un compte qui n'est plus administrateur repart sur l'écran réservé.
  if (versionTest) void verifierAdmin().then((oui) => { if (!oui) location.reload(); }).catch(() => {});
}
