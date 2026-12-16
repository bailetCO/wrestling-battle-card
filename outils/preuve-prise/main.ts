// La maquette des prises (combats 3D, lots 0 et 1 ; Corentin, 15 et 16/12/2026) : les clips à deux relevés sur ses vidéos,
// chacun en 4 versions (et les six gestes de poussée), joués par deux lutteurs à squelette sur un tapis de club, avec la
// sensation d'impact. À regarder sur iPhone.
// Construction : node outils/preuve-prise/construire.mjs → outils/preuve-prise/dist/ (à publier en artifact).
import { lancerClip, prechargerPrise } from '../../src/monde/scene-clip';
import type { Version } from '../../src/moteur/clip-a-deux';

/** Un bouton du bas : le clip joué (une prise et sa version) et la phrase qui l'explique. */
interface Scene { nom: string; action: string; version: Version; note: string }
const quatre = (action: string, n: Record<Version, string>): Scene[] =>
  ([['Réussie', 'reussie'], ['Écrasée', 'ecrasee'], ['Contrée', 'contree'], ['Bloquée', 'bloquee']] as const).map(([nom, version]) => ({ nom, action, version, note: n[version] }));
const geste = (nom: string, action: string, note: string): Scene => ({ nom, action, version: 'reussie', note });
const PRISES: Record<string, { nom: string; scenes: Scene[] }> = {
  'double-jambe': { nom: 'Double jambe', scenes: quatre('double-jambe', {
    reussie: 'L’attaque passe : il prend les deux jambes, le soulève sur son épaule, le renverse et le suit au sol.',
    ecrasee: 'La défense gagne : sprawl, l’attaquant tombe à quatre pattes, le défenseur passe dans son dos.',
    contree: 'Le contre gagne : le défenseur l’enferme, s’assoit, le fait passer par-dessus lui et finit dessus.',
    bloquee: 'Personne ne marque : le défenseur jette ses jambes en arrière, puis les deux se relèvent en garde.',
  }) },
  'simple-jambe': { nom: 'Simple jambe', scenes: quatre('simple-jambe', {
    reussie: 'L’attaque passe : il prend une jambe, se relève avec, fauche l’autre et le met sur le dos.',
    ecrasee: 'La défense gagne : sprawl, l’attaquant tombe à quatre pattes, le défenseur passe derrière lui.',
    contree: 'Le contre gagne : le défenseur fait la roue pour libérer sa jambe, le soulève et le met sur le dos.',
    bloquee: 'Personne ne marque : le défenseur s’écrase sur lui, puis les deux se relèvent en garde.',
  }) },
  'ceinture-arriere': { nom: 'Ceinture arrière', scenes: quatre('ceinture-arriere', {
    reussie: 'L’attaque passe : il se glisse dans le dos, le ceinture, s’assoit en arrière et le fait rouler par-dessus lui.',
    ecrasee: 'La défense gagne : le défenseur se retourne, lui prend la taille à son tour, le fait rouler et finit sur son dos.',
    contree: 'Le contre gagne : le défenseur file sous son bras, passe dans son dos, le fait rouler et le garde au sol.',
    bloquee: 'Personne ne marque : le défenseur se baisse, se retourne et lui fait face, puis les deux se lâchent.',
  }) },
  arrache: { nom: 'Arraché', scenes: quatre('arrache', {
    reussie: 'L’attaque passe : il enferme la tête et un bras, s’assoit, le fait rouler par-dessus lui et le garde au sol.',
    ecrasee: 'La défense gagne : le défenseur sort la tête, passe dans le dos, ceinture et l’écrase à plat ventre.',
    contree: 'Le contre gagne : le défenseur prend les deux jambes, le soulève et le renverse sur le dos.',
    bloquee: 'Personne ne marque : le défenseur sort la tête, passe derrière, puis les deux se remettent en garde.',
  }) },
  'tour-de-hanche': { nom: 'Tour de hanche', scenes: quatre('tour-de-hanche', {
    reussie: 'L’attaque passe : il serre la tête et le bras, tourne le dos et le fait rouler par-dessus sa hanche.',
    ecrasee: 'La défense gagne : le défenseur le ceinture, s’assoit en arrière avec lui et finit dessus.',
    contree: 'Le contre gagne : le défenseur le ceinture, le soulève, le renverse en arrière et finit sur lui.',
    bloquee: 'Personne ne marque : le défenseur sort la tête et le repousse, puis les deux reviennent en garde.',
  }) },
  'bras-roule': { nom: 'Bras roulé', scenes: quatre('bras-roule', {
    reussie: 'L’attaque passe : il serre le bras sur son épaule, tombe à genoux et l’enroule par-dessus son dos.',
    ecrasee: 'La défense gagne : le défenseur l’attrape par la taille et le met à genoux, plié sous lui.',
    contree: 'Le contre gagne : le défenseur le ceinture, le soulève, le projette par-dessus lui et finit dessus.',
    bloquee: 'Personne ne marque : le défenseur arrache son bras et le repousse dans le dos, retour en garde.',
  }) },
  // Au sprawl, les rôles s’inversent : le défenseur plonge dans les jambes, l’attaquant l’écrase.
  sprawl: { nom: 'Sprawl', scenes: quatre('sprawl', {
    reussie: 'Le sprawl passe : l’autre plonge dans les jambes, il jette les siennes en arrière, l’écrase et finit sur son dos.',
    ecrasee: 'La défense gagne : le rouge lui lève le bras, passe la tête dessous et le ceinture dans le dos.',
    contree: 'Le contre gagne : le rouge fait semblant de plonger, puis passe par-dessus lui et retombe sur son dos.',
    bloquee: 'Personne ne marque : il repousse le rouge des deux mains, puis les deux se relèvent en garde.',
  }) },
  poussee: { nom: 'Poussée debout', scenes: [
    geste('Pousser tirer', 'poussee-tirer', 'Il le pousse, l’autre recule, puis il recule à son tour et le ramène vers lui.'),
    geste('Rotation', 'poussee-rotation', 'Il tient les bras et tourne autour de lui à grands pas : ils échangent leurs places.'),
    geste('Repousser', 'poussee-repousser', 'L’autre pousse de tout son poids : il plie les jambes, tend les bras et le renvoie en arrière.'),
    geste('Subir', 'poussee-subir', 'L’autre pousse fort : il recule à petits pas, puis se remet en garde.'),
    geste('Tirer le bras', 'poussee-bras', 'Il attrape un bras et le tire sur le côté : l’autre, emporté, passe derrière lui.'),
    geste('Tirer en bas', 'poussee-bas', 'Il s’accroupit et tire les bras vers le bas : l’autre plonge et se rattrape d’un grand pas.'),
  ] },
};
const id = <T extends HTMLElement = HTMLElement>(n: string) => document.getElementById(n) as T;
const note = id('note'), ralenti = id('ralenti'), face = id('face'), prises = id('prises'), versions = id('versions');
const clip = lancerClip(id('scene'), { attaquant: 'aventurier-sport', defenseur: 'malik', sol: 'tapis' });
const appuye = (b: HTMLElement) => b.getAttribute('aria-pressed') === 'true';
let prise = 'ceinture-arriere', scene = PRISES[prise].scenes[0];
const jouer = () => { note.textContent = scene.note; void clip.jouer(scene.action, scene.version, appuye(ralenti) ? 0.4 : 1); };
/** Un groupe de boutons dont un seul est choisi : le toucher rejoue aussitôt. */
const groupe = <T>(nav: HTMLElement, entrees: [string, T][], choisi: number, choisir: (x: T) => void) => {
  nav.replaceChildren(...entrees.map(([nom, valeur], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = nom; b.setAttribute('aria-pressed', String(i === choisi));
    b.addEventListener('click', () => { for (const x of nav.children) x.setAttribute('aria-pressed', String(x === b)); choisir(valeur); jouer(); });
    return b;
  }));
};
const montrerVersions = () => {
  const s = PRISES[prise].scenes;
  scene = s[0];
  versions.dataset.nombre = String(s.length);
  groupe(versions, s.map((x) => [x.nom, x] as [string, Scene]), 0, (x) => { scene = x; });
  for (const x of s) void prechargerPrise(x.action);
};
groupe(prises, Object.entries(PRISES).map(([k, p]) => [p.nom, k] as [string, string]), Object.keys(PRISES).indexOf(prise), (k) => { prise = k; montrerVersions(); });
montrerVersions();
clip.figer(scene.action, scene.version, 0);
void Promise.all([clip.prets(), prechargerPrise(scene.action)]).then(async () => {
  document.getElementById('charge')?.remove();
  setTimeout(jouer, 400);
  // Les autres prises arrivent ensuite, une par une : chaque bouton répond aussitôt.
  for (const p of Object.values(PRISES)) for (const a of new Set(p.scenes.map((x) => x.action))) await prechargerPrise(a);
});
const bascule = (b: HTMLElement, apres: () => void) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(!appuye(b))); apres(); });
bascule(ralenti, jouer);
bascule(face, () => { clip.vue(appuye(face) ? 'face' : 'profil'); jouer(); });
id('jouer').addEventListener('click', jouer);
// Pour les essais : figer un instant.
(window as unknown as { __clip?: object }).__clip = { ...clip, precharger: prechargerPrise };
