// La preuve en une prise (combats 3D, lots 0 et 1 ; Corentin, 15/12/2026) : la double jambe et la simple jambe en clips à
// deux, en 4 versions relevées sur ses vidéos, jouée par deux lutteurs à squelette sur un tapis de club, avec la sensation d'impact. À regarder sur iPhone.
// Construction : node outils/preuve-prise/construire.mjs → outils/preuve-prise/dist/ (à publier en artifact).
import { lancerClip, prechargerPrise } from '../../src/monde/scene-clip';
import type { Version } from '../../src/moteur/clip-a-deux';

const NOTES: Record<string, Record<Version, string>> = {
  'double-jambe': {
    reussie: 'L’attaque passe : il prend les deux jambes, le soulève sur son épaule, le renverse et le suit au sol.',
    bloquee: 'Même famille, personne ne marque : le défenseur jette ses jambes en arrière, puis les deux se relèvent en garde.',
    contree: 'Le contre gagne : le défenseur l’enferme, s’assoit, le fait passer par-dessus lui et finit dessus.',
    ecrasee: 'La défense gagne : sprawl, l’attaquant tombe à quatre pattes, le défenseur passe dans son dos.',
  },
  'simple-jambe': {
    reussie: 'L’attaque passe : il prend une jambe, se relève avec, fauche l’autre et le met sur le dos.',
    bloquee: 'Même famille, personne ne marque : le défenseur s’écrase sur lui, puis les deux se relèvent en garde.',
    contree: 'Le contre gagne : le défenseur fait la roue pour libérer sa jambe, le soulève et le met sur le dos.',
    ecrasee: 'La défense gagne : sprawl, l’attaquant tombe à quatre pattes, le défenseur passe derrière lui.',
  },
};
const scene = document.getElementById('scene')!, note = document.getElementById('note')!, ralenti = document.getElementById('ralenti')!;
const clip = lancerClip(scene, { attaquant: 'aventurier-sport', defenseur: 'malik', sol: 'tapis' });
let prise = 'simple-jambe', version: Version = 'reussie'; // la dernière prise relevée s'ouvre en premier
const jouer = () => { note.textContent = NOTES[prise][version]; void clip.jouer(prise, version, ralenti.getAttribute('aria-pressed') === 'true' ? 0.4 : 1); };
clip.figer(prise, 'reussie', 0);
void Promise.all([clip.prets(), prechargerPrise(prise)]).then(() => { document.getElementById('charge')?.remove(); setTimeout(jouer, 400); for (const p of Object.keys(NOTES)) void prechargerPrise(p); });
/** Un groupe de boutons dont un seul est choisi (la prise, la version) : le toucher rejoue aussitôt. */
const choix = (attribut: 'prise' | 'version', choisir: (valeur: string) => void) => {
  const boutons = document.querySelectorAll<HTMLButtonElement>(`[data-${attribut}]`);
  for (const b of boutons) b.addEventListener('click', () => { choisir(b.dataset[attribut]!); boutons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); jouer(); });
};
choix('prise', (v) => { prise = v; });
choix('version', (v) => { version = v as Version; });
ralenti.addEventListener('click', () => { ralenti.setAttribute('aria-pressed', String(ralenti.getAttribute('aria-pressed') !== 'true')); jouer(); });
document.getElementById('jouer')!.addEventListener('click', jouer);
// Pour les essais : figer un instant.
(window as unknown as { __clip?: object }).__clip = { ...clip, precharger: prechargerPrise };
