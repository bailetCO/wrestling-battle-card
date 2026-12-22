// La maquette des prises (combats 3D, lots 0 et 1 ; Corentin, 15 et 16/12/2026) : les clips à deux relevés sur ses vidéos,
// chacun en 4 versions (et les six gestes de poussée), joués par deux lutteurs à squelette sur un tapis de club, avec la
// sensation d'impact. À regarder sur iPhone.
// Construction : node outils/preuve-prise/construire.mjs → outils/preuve-prise/dist/ (à publier en artifact).
import { lancerClip, prechargerPrise } from '../../src/monde/scene-clip';
import type { Version } from '../../src/moteur/clip-a-deux';

/** Un bouton du bas : le clip joué (une prise et sa version) et la phrase qui l'explique. */
interface Scene { nom: string; action: string; version: Version; note: string; boucle?: boolean }
const quatre = (action: string, n: Record<Version, string>): Scene[] =>
  ([['Réussie', 'reussie'], ['Écrasée', 'ecrasee'], ['Contrée', 'contree'], ['Bloquée', 'bloquee']] as const).map(([nom, version]) => ({ nom, action, version, note: n[version] }));
const geste = (nom: string, action: string, note: string): Scene => ({ nom, action, version: 'reussie', note });
const PRISES: Record<string, { nom: string; scenes: Scene[] }> = {
  // La garde de Corentin (16/12/2026) : la posture de base, qui tourne en boucle, et les déplacements sans contact.
  garde: { nom: 'Garde', scenes: [
    { ...geste('Immobile', 'garde-base', 'La garde de base : jambe avant fléchie, jambe arrière prête à pousser, dos penché, mains au bassin, paumes vers le sol, regard sur l’autre.'), boucle: true },
    { ...geste('Avancer', 'garde-avancer', 'Le bleu avance à pas chassés et le rouge recule, puis c’est l’inverse. Les pieds ne se croisent jamais.'), boucle: true },
    { ...geste('Tourner', 'garde-tourner', 'Ils tournent l’un autour de l’autre à petits pas, toujours face à face, d’un côté puis de l’autre.'), boucle: true },
  ] },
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
/** Les scènes d’un lutteur seul (Corentin, 16/12/2026), d’après ses vidéos. */
const SOLOS: typeof PRISES = {
  entrees: { nom: 'Entrées', scenes: [
    geste('Salut', 'entree-salut', 'Il entre en marchant, lève la main droite et salue le public d’un côté, puis de l’autre.'),
    geste('Bras levés', 'entree-bras', 'Il arrive en petite course, freine face au public et agite ses deux bras levés en V.'),
    geste('Doigt au ciel', 'entree-doigt', 'Il arrive en courant, lève les deux bras, puis pointe l’index vers le ciel en pivotant.'),
    geste('Roue', 'entree-roue', 'Il arrive par une roue, enchaîne un flip arrière sur les mains et se met en garde, poings devant.'),
    geste('Double roue', 'entree-double-roue', 'Il fait une roue, s’accroupit, repart en flip arrière sur les mains et finit en garde en sautillant.'),
  ] },
  victoires: { nom: 'Victoires', scenes: [
    geste('Bras levés', 'victoire-bras', 'Il lève les deux bras vers le public, saute en se retournant, puis lance un grand coup de poing de joie.'),
    geste('Grand écart', 'victoire-sol', 'Il descend au sol, s’étale en grand écart sur les avant-bras, puis jaillit d’un bond, les bras en V.'),
    geste('Poings au ciel', 'victoire-poings', 'Il arme le bras, frappe le tapis du poing, puis se redresse et lève les deux poings vers le ciel.'),
    geste('Appel', 'victoire-appel', 'À quatre pattes, il tend le bras vers le public, se relève les bras en V, puis pointe le poing vers nous.'),
    geste('Acrobatie', 'victoire-acrobatie', 'Il prend son élan, passe une roue sans les mains, se reçoit au tapis, puis se tient la tête à deux mains.'),
  ] },
  defaites: { nom: 'Défaites', scenes: [
    geste('Sur le dos', 'defaite-dos', 'Il s’accroupit, tombe sur le dos en étoile, claque les bras au tapis, se cache le visage et reste là.'),
    geste('À genoux', 'defaite-genoux', 'À genoux, il martèle le tapis du poing, lance les bras au ciel, puis s’effondre en avant.'),
    geste('Effondré', 'defaite-effondre', 'À genoux, il s’assoit, bascule sur le dos jambes en l’air, tend les bras au ciel et lâche tout.'),
  ] },
  sumo: { nom: 'Sumo', scenes: [
    geste('Shiko', 'sumo-shiko', 'Accroupi face à nous, il lève une jambe puis l’autre sur le côté et frappe le tapis du pied.'),
    geste('Shiko haut', 'sumo-shiko-haut', 'Il lance la jambe plus haut que la hanche, penche tout le corps, puis écrase le pied au sol.'),
    geste('Départ', 'sumo-depart', 'Il descend les mains au tapis, jaillit vers nous et s’arrête bas, bras devant.'),
    geste('Poussées', 'sumo-poussees', 'Mains au tapis, il se relève et avance vers nous en poussant des paumes, l’une après l’autre.'),
  ] },
  laamb: { nom: 'Laamb', scenes: [
    geste('Entrée', 'laamb-entree', 'Il salue le public, l’index levé, se retourne, porte la main à sa bouche, puis pointe vers nous.'),
    geste('La danse', 'laamb-danse', 'Il entre en dansant, tourne, avance et fouette l’air deux fois, puis se balance et lève un bras au ciel.'),
    geste('Frappe au sol', 'laamb-frappe', 'Il avance en levant les deux bras, plonge frapper le sol du poing, puis se redresse fièrement.'),
  ] },
};
const FAMILLES = { 'Les prises': PRISES, 'Scènes solo': SOLOS };
const id = <T extends HTMLElement = HTMLElement>(n: string) => document.getElementById(n) as T;
const note = id('note'), ralenti = id('ralenti'), face = id('face'), familles = id('familles'), prises = id('prises'), versions = id('versions');
const clip = lancerClip(id('scene'), { attaquant: 'aventurier-sport', defenseur: 'malik', sol: 'tapis' });
const appuye = (b: HTMLElement) => b.getAttribute('aria-pressed') === 'true';
let famille: typeof PRISES = PRISES, prise = Object.keys(famille)[0], scene = famille[prise].scenes[0];
let passage = 0; // une scène en boucle (la garde) se rejoue tant qu'on n'a rien touché d'autre
const jouer = () => {
  const s = scene, n = ++passage; note.textContent = s.note;
  const tour = (): void => { void clip.jouer(s.action, s.version, appuye(ralenti) ? 0.4 : 1).then(() => { if (s.boucle && n === passage) tour(); }); };
  tour();
};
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
  const s = famille[prise].scenes;
  scene = s[0];
  versions.dataset.nombre = String(s.length);
  groupe(versions, s.map((x) => [x.nom, x] as [string, Scene]), 0, (x) => { scene = x; });
  for (const x of s) void prechargerPrise(x.action);
};
const montrerPrises = () => {
  prise = Object.keys(famille)[0];
  prises.dataset.nombre = String(Object.keys(famille).length);
  groupe(prises, Object.entries(famille).map(([k, p]) => [p.nom, k] as [string, string]), 0, (k) => { prise = k; montrerVersions(); });
  montrerVersions();
};
groupe(familles, Object.entries(FAMILLES), Object.values(FAMILLES).indexOf(famille), (f) => { famille = f; montrerPrises(); });
montrerPrises();
clip.figer(scene.action, scene.version, 0);
void Promise.all([clip.prets(), prechargerPrise(scene.action)]).then(async () => {
  document.getElementById('charge')?.remove();
  setTimeout(jouer, 400);
  // Les autres prises arrivent ensuite, une par une : chaque bouton répond aussitôt.
  for (const p of [...Object.values(SOLOS), ...Object.values(PRISES)]) for (const a of new Set(p.scenes.map((x) => x.action))) await prechargerPrise(a);
});
const bascule = (b: HTMLElement, apres: () => void) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(!appuye(b))); apres(); });
bascule(ralenti, jouer);
bascule(face, () => { clip.vue(appuye(face) ? 'face' : 'profil'); jouer(); });
id('jouer').addEventListener('click', jouer);
// Pour les essais : figer un instant.
(window as unknown as { __clip?: object }).__clip = { ...clip, precharger: prechargerPrise, figer: (...a: Parameters<typeof clip.figer>) => { passage++; clip.figer(...a); } };
