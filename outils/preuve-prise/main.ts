// La preuve en une prise (combats 3D, lots 0 et 1 ; Corentin, 15/12/2026) : la double jambe en clip à deux, en 4
// versions relevées sur ses vidéos, jouée par deux lutteurs à squelette sur un tapis de club, avec la sensation d'impact. À regarder sur iPhone.
// Construction : node outils/preuve-prise/construire.mjs → outils/preuve-prise/dist/ (à publier en artifact).
import { lancerClip, prechargerPrise } from '../../src/monde/scene-clip';
import type { Version } from '../../src/moteur/clip-a-deux';

const NOTES: Record<Version, string> = {
  reussie: 'L’attaque passe : il prend les deux jambes, le soulève sur son épaule, le renverse et le suit au sol.',
  bloquee: 'Même famille, personne ne marque : le défenseur jette ses jambes en arrière, puis les deux se relèvent en garde.',
  contree: 'Le contre gagne : le défenseur l’enferme, s’assoit, le fait passer par-dessus lui et finit dessus.',
  ecrasee: 'La défense gagne : sprawl, l’attaquant tombe à quatre pattes, le défenseur passe dans son dos.',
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
