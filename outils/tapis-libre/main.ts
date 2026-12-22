// La maquette du Tapis Libre (combats 3D, lot 5 ; Corentin, 17/12/2026) : la page seule, téléphone à l'horizontale. L'écran et sa
// logique sont ceux du jeu (src/page/tapis-libre/ : gabarit.ts, jeu.ts, tapis-libre.css) ; ici, on les pose dans la page et on lance.
// Construction : node outils/tapis-libre/construire.mjs → dist/ (artifact privé).
import { GABARIT_TAPIS } from '../../src/page/tapis-libre/gabarit';
import { demarrerTapisLibre } from '../../src/page/tapis-libre/jeu';
import { lancerTapisLibre } from '../../src/monde/scene-tapis-libre';

document.body.insertAdjacentHTML('afterbegin', GABARIT_TAPIS);
demarrerTapisLibre(document.getElementById('page')!, { scene: (c) => lancerTapisLibre(c) });
