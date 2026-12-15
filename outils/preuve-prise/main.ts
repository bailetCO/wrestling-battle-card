// La preuve en une prise (combats 3D, lot 0, étape 4 ; Corentin, 14/12/2026) : la double jambe en clip à deux, en 3
// versions, jouée par deux lutteurs à squelette sur un tapis de club, avec la sensation d'impact. À regarder sur iPhone.
// Construction : node outils/preuve-prise/construire.mjs → outils/preuve-prise/dist/ (à publier en artifact).
import { lancerClip, prechargerPrise } from '../../src/monde/scene-clip';
import type { Version } from '../../src/moteur/clip-a-deux';

const NOTES: Record<Version, string> = {
  reussie: 'L’attaque passe : il plonge, saisit les deux jambes par l’extérieur, la tête contre la hanche, et renverse.',
  bloquee: 'Même famille, personne ne marque : le plongeon est stoppé net, puis les deux reviennent en garde.',
  contree: 'Le contre gagne : l’attaque ralentit, le défenseur le contourne, passe dans son dos, et finit à genoux, les mains sur son dos.',
  ecrasee: 'La défense gagne : sprawl, l’attaquant s’écrase à plat ventre, le défenseur reste en planche, mains sur ses épaules.',
};
const scene = document.getElementById('scene')!, note = document.getElementById('note')!, ralenti = document.getElementById('ralenti')!;
const clip = lancerClip(scene, { attaquant: 'aventurier-sport', defenseur: 'malik', sol: 'tapis' });
let version: Version = 'reussie';
const jouer = () => { note.textContent = NOTES[version]; void clip.jouer('double-jambe', version, ralenti.getAttribute('aria-pressed') === 'true' ? 0.4 : 1); };
clip.figer('double-jambe', 'reussie', 0);
void Promise.all([clip.prets(), prechargerPrise('double-jambe')]).then(() => { document.getElementById('charge')?.remove(); setTimeout(jouer, 400); });
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-version]')) b.addEventListener('click', () => {
  version = b.dataset.version as Version;
  document.querySelectorAll('[data-version]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  jouer();
});
ralenti.addEventListener('click', () => { ralenti.setAttribute('aria-pressed', String(ralenti.getAttribute('aria-pressed') !== 'true')); jouer(); });
document.getElementById('jouer')!.addEventListener('click', jouer);
// Pour les essais : figer un instant.
(window as unknown as { __clip?: typeof clip }).__clip = clip;
