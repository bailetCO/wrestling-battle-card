// Monde ouvert (étape 1, socle) : le déplacement du personnage, sans aucun affichage.
// Le joueur glisse le doigt : l'écart entre le point de départ du doigt et sa position actuelle donne la direction
// et la vitesse. Le haut de l'écran correspond à « vers le nord » du monde (la caméra regarde vers le nord).
// Tous les chiffres viennent de REGLES.monde (config.ts).

import { REGLES } from './config';
import { decorVille, type Ville } from './ville';
import { vitesseTrottinette } from './trottinette';
import { vitesseVol } from './parachute';
import { circuitTerrain, dansSommet, decalerContour, distanceRivage, hauteurSol, rayonTerrain, sentiersDuTerrain, surSentier, surTerre, tenirSurTerrain, type Terrain } from './relief';
import { tenirEnMer } from './pirogue';

export interface Position { x: number; z: number }
export interface Personnage { x: number; z: number; angle: number; vitesse: number }

export const nouveauPersonnage = (): Personnage => ({ x: 0, z: 0, angle: 0, vitesse: 0 });

// Doigt : écart en pixels écran (dx vers la droite, dy vers le bas). Renvoie la direction dans le monde (x vers
// l'est, z vers le sud, comme Three.js) et la vitesse voulue, en mètres par seconde.
// `trottinette` : false à pied, true sur la trottinette, 'turbo' sur la trottinette avec COURIR allumé, 'vol' sous le
// parachute (src/moteur/parachute.ts : vitesseVol).
export type Roule = boolean | 'turbo' | 'vol';
export function intention(dx: number, dy: number, trottinette: Roule = false): { dirX: number; dirZ: number; vitesse: number } {
  const R = REGLES.monde;
  const d = Math.hypot(dx, dy);
  if (d < R.glisserMin) return { dirX: 0, dirZ: 0, vitesse: 0 };
  const part = Math.min(1, (d - R.glisserMin) / (R.glisserCourse - R.glisserMin));
  const vitesse = trottinette === 'vol' ? vitesseVol(part) : trottinette ? vitesseTrottinette(part, trottinette === 'turbo') : R.vitesseMarche + (R.vitesseCourse - R.vitesseMarche) * part;
  return { dirX: dx / d, dirZ: dy / d, vitesse };
}

// Le bouton COURIR est un interrupteur : un appui l'allume, un autre l'éteint (Corentin, 14/12/2026). Il bascule dès
// que le doigt le touche (`pointerdown`) : sur iPhone, un toucher pendant qu'un autre doigt fait marcher le coach ne
// donne jamais de « click ». Le « click » ne compte que s'il vient du clavier (`detail` à 0), pour ne pas basculer deux fois.
export function appuiBascule(type: string, detail = 0): boolean {
  return type === 'pointerdown' || (type === 'click' && detail === 0);
}

// Le bouton COURIR (écran du monde au plan complet, 14/12/2026) : appuyé, le moindre glissement compté (au moins
// `glisserMin`) est allongé jusqu'à `glisserCourse` : le joueur court. La direction ne change pas.
export function gesteCourse(dx: number, dy: number): { dx: number; dy: number } {
  const R = REGLES.monde, d = Math.hypot(dx, dy);
  if (d < R.glisserMin || d >= R.glisserCourse) return { dx, dy };
  const k = R.glisserCourse / d;
  return { dx: dx * k, dy: dy * k };
}

// Garde un point sur l'île : un disque de rayon (rayonIle - margeBord) centré en (0, 0).
export function resterSurIle(p: Position): Position {
  const R = REGLES.monde;
  const max = R.rayonIle - R.margeBord;
  const d = Math.hypot(p.x, p.z);
  if (d <= max) return p;
  return { x: (p.x / d) * max, z: (p.z / d) * max };
}

// Plus petit écart entre deux angles, entre -π et π.
export function ecartAngle(de: number, vers: number): number {
  let e = (vers - de) % (2 * Math.PI);
  if (e > Math.PI) e -= 2 * Math.PI;
  if (e < -Math.PI) e += 2 * Math.PI;
  return e;
}

// Fait avancer le personnage pendant `dt` secondes, selon le doigt (dx, dy) ; sans doigt, il s'arrête.
// Il se tourne vers où il va, vite mais pas instantanément (rotationMax radians par seconde).
// `disque` : le garder sur le disque de l'île sans relief (rayonIle). Un lieu qui a son propre bord (la côte d'une
// île en relief, les murs d'une salle) s'en charge lui-même : une île en relief est bien plus grande que ce disque.
export function avancer(p: Personnage, dx: number, dy: number, dt: number, disque = true, trottinette: Roule = false): Personnage {
  const R = REGLES.monde;
  const t = Math.min(Math.max(dt, 0), R.pasMax);
  const v = intention(dx, dy, trottinette);
  if (!v.vitesse) return { ...p, vitesse: 0 };
  const pas0 = { x: p.x + v.dirX * v.vitesse * t, z: p.z + v.dirZ * v.vitesse * t }, pos = disque ? resterSurIle(pas0) : pas0;
  const cible = Math.atan2(v.dirX, v.dirZ); // 0 = face au sud (vers la caméra), comme un modèle 3D posé par défaut
  const e = ecartAngle(p.angle, cible);
  const pas = R.rotationMax * t;
  const angle = Math.abs(e) <= pas ? cible : p.angle + Math.sign(e) * pas;
  return { x: pos.x, z: pos.z, angle, vitesse: v.vitesse };
}

// La caméra rejoint en douceur sa place derrière le personnage (au sud de lui, en hauteur).
// `zoom` : 1 = vue normale ; plus grand = plus près (la caméra garde le même angle).
export function placeCamera(p: Position, zoom = 1): { x: number; y: number; z: number } {
  const C = REGLES.monde.camera;
  return { x: p.x, y: C.hauteur / zoom, z: p.z + C.recul / zoom };
}
// Le zoom voulu (Corentin, 09/12/2026) : rapproché pendant une interaction ou un dialogue ; normal près d'un élément du
// décor (ou dans une salle) ; plus large quand le joueur s'éloigne de tout.
export function zoomVoulu(p: Position, objets: readonly { x: number; z: number; l: number; p: number }[], interaction: boolean, salle = false): number {
  const C = REGLES.monde.camera;
  if (interaction) return C.zoomDialogue;
  if (salle) return 1;
  const pres = objets.some((b) => Math.hypot(Math.max(Math.abs(p.x - b.x) - b.l / 2, 0), Math.max(Math.abs(p.z - b.z) - b.p / 2, 0)) <= C.distanceBatiment);
  return pres ? 1 : C.zoomLoin;
}
// En dialogue, la vue remonte vers le nord (le joueur descend à l'écran, sous la fenêtre) : de combien, selon le zoom.
export function decalageVue(zoom: number): number {
  const C = REGLES.monde.camera;
  return C.decalageDialogue * Math.min(1, Math.max(0, (zoom - 1) / (C.zoomDialogue - 1)));
}
// Le zoom rejoint en douceur le zoom voulu.
export function rapprocherZoom(de: number, vers: number, dt: number): number {
  const k = 1 - Math.exp(-REGLES.monde.camera.vitesseZoom * Math.min(Math.max(dt, 0), REGLES.monde.pasMax));
  return de + (vers - de) * k;
}
export function rapprocher(de: number, vers: number, dt: number): number {
  const k = 1 - Math.exp(-REGLES.monde.camera.suivi * Math.min(Math.max(dt, 0), REGLES.monde.pasMax));
  return de + (vers - de) * k;
}

// ---------- Étape 2 : les maisons de l'île (collisions et portes) ----------

// Une maison : un bloc posé à plat (rectangle de largeur `l` sur l'axe x et de profondeur `p` sur l'axe z, centré en
// (x, z)), ou un rond de diamètre `l` (`rond`). Sa porte est le point devant lequel la bulle « Entrer » apparaît.
// `ecran` : l'adresse de l'écran actuel du jeu qu'elle ouvre (null : pas encore d'écran, par exemple le port).
// Étape 3b (interactions) : un élément peut aussi mener à l'intérieur d'un bâtiment (`interieur` : identifiant du lieu),
// faire sortir (`sortie`), ou porter un dialogue (`dialogue`). `verbe` : le mot de la bulle (« Utiliser » par défaut).
// `plat` : posé au sol (tapis, paillasson), on marche dessus.
export interface Batiment {
  id: string; nom: string; ecran: string | null;
  x: number; z: number; l: number; p: number; h: number; rond?: boolean;
  porte: Position;
  interieur?: string; sortie?: boolean; dialogue?: { qui: string; texte: string }; verbe?: string; plat?: boolean;
  objet?: boolean; // il porte un texte (`dialogue`) mais c'est un objet, pas un personnage (le casier n° 13)
  trouvaille?: boolean; // un petit objet à ramasser, presque toujours caché (les affaires de Coco) : ni chemin, ni obstacle du tour du Coureur
  choix?: Choix[]; // refonte, étape A : les choix de sa fenêtre (sinon un seul choix : son écran)
  // Ponts (08/12/2026). `vers` : un passage vers un autre lieu ; on arrive devant l'élément `objet` de ce lieu.
  // `gardien` : un fantôme qui barre un pont (src/moteur/ponts.ts) ; battu, il n'est plus là.
  // `vivant` : un gardien en chair et en os (Cocoach), pas un fantôme.
  vers?: { lieu: string; objet: string }; gardien?: boolean; vivant?: boolean; fantome?: boolean; coureur?: boolean; // coureur : le personnage d'événement, qui fait le tour de l'île (src/moteur/pnj.ts)
  // fantome : un fantôme de l'Île des Lutteurs (hologramme)
}
// Un choix de la fenêtre d'interaction : son nom, et soit l'adresse de la section du jeu qu'il ouvre dans la fenêtre
// (`ecran`), soit une action faite sur place (`action`) : « cadeau », prendre le cadeau du jour ; « recompenses »,
// ouvrir à la suite les récompenses qui attendent. Dans les deux cas le sachet s'ouvre par-dessus le monde.
// Étape B2-B3 : d'autres actions faites sur place (relever le Défi du jour, ouvrir une petite fenêtre du jeu : son,
// compte, notifications, invitation, nouveautés ; écrire à JARVIS). `partie` : la partie de l'écran à montrer d'abord
// (un marchand n'ouvre que son rayon). `evenement` : le choix n'existe que pendant cet événement.
export type ActionMonde = 'visiteMonde' | 'metro' | 'areneDefi' | 'areneEquipe' | 'tourDuel' | 'tourDuelEquipe' | 'tourCombat' | 'tourEquipe' | 'tourAbandon' | 'hall' | 'montre' | 'lutteurPoints' | 'lutteurPlusTard' | 'rangementVu' | 'rangementSac' | 'presentoir' | 'equipe' | 'equipeTournois' | 'club' | 'quetes' | 'pass' | 'codeCreateur' | 'ramasser' | 'mamanRendre' | 'papaEcoute' | 'papaCadeau' | 'totoSuite' | 'toto' | 'vue' | 'brocanteurEchanger' | 'brocanteurTuyau' | 'cadeau' | 'recompenses' | 'defi' | 'parrainage' | 'son' | 'compte' | 'notifications' | 'nouveautes' | 'question' | 'probleme' | 'felicitation' | 'mystere' | 'mystereRecompense' | 'oeuf' | 'gardien' | 'rivalMonde' | 'rivalMondeEquipe' | 'cocoachBunker' | 'duelTraces' | 'coureur' | 'coureurEquipe' | 'anecdote' | 'bunkerRecompense' | 'tuto' | 'cadeauPerso' | 'mysterePlusTard' | 'malik' | 'fusionObjets' | 'nations' | 'arbitreReponse' | 'arbitreSujets' | 'arbitreLecon' | 'carte' | 'calendrier' | 'voyage' | 'gardienEquipe' | 'malikEquipe' | 'clubMettre' | 'clubPlusTard' | 'equipeMettre' | 'cartesRanger' | 'cartesPlusTard' | 'ileLutteurs' | 'ileLutteursEquipe' | 'tenues' | 'commentAvis' | 'commentPartage' | 'commentMoment'
  // La collection dans le monde ouvert (10/12/2026) : le Carnet des lutteurs, l'Album, l'avis de recherche, les lutteurs du Club.
  | 'carnet' | 'album' | 'avisVoir' | 'avis' | 'avisEquipe' | 'clubEntrainer' | 'clubFiche' | 'duelPlage'
  // Le parachute (14/12/2026) : l'ascenseur du toit de New York, une quête annexe d'équipement, changer d'allure.
  | 'toit' | 'equipementQuete' | 'equipementSkin'
  // Le Nexus WBC (16/12/2026) : la fiche d'un stand (`arg` : le stand). Ses bâtiments (17/12/2026) : les actions rapides
  // et l'entrée dans la salle (`arg` : le bâtiment), la liste des skins du joueur.
  | 'nexus' | 'nexusRapide' | 'nexusEntrer' | 'nexusSkins'
  // Darius et les coachs en ligne du Nexus (17/12/2026) : un arrêt de la visite (`arg` : son rang), un défi (`arg` : le coach).
  | 'nexusVisite' | 'nexusDefi';
// `tuto` : avec l'action « tuto », le tutoriel court à ouvrir (École des lutteurs).
// `arg` : la précision d'une action (le rang d'une réponse ou d'une leçon de l'arbitre).
export interface Choix { nom: string; ecran?: string; partie?: string; action?: ActionMonde; evenement?: string; tuto?: string; arg?: string }
// Un intérieur est une salle rectangulaire (largeur l sur x, profondeur p sur z), centrée en (0, 0).
export interface Limite { l: number; p: number }
// Un lieu du monde : une île (limite null : le disque de l'île) ou un intérieur. `dehors` : par où on en sort.
// `decor` : l'allure du lieu quand ce n'est ni le village ni une salle (« pont » : des planches au-dessus de la mer ;
// « montagne » : une île de roche).
// `terrain` : la forme et le relief d'une île (src/moteur/relief.ts) ; sans lui, l'île est un disque plat.
// `chemins` : ses chemins pavés (des suites de points) ; les arbres leur laissent la place.
export interface Lieu { id: string; nom: string; limite: Limite | null; objets: Batiment[]; depart: Position; dehors?: { lieu: string; objet: string }; decor?: 'pont' | 'montagne' | 'sable' | 'ville' | 'nexus'; /** une ville (New York) : ses pâtés de maisons, son parc, ses bords fermés (src/moteur/ville.ts) */ ville?: Ville; terrain?: Terrain; chemins?: readonly (readonly [number, number][])[]; /** une place pavée avec son tapis de lutte (l'îlet d'événement) */ place?: { x: number; z: number; rayon: number; tapis: number } }
// Le bord d'un lieu, pour les déplacements : les murs d'une salle, la côte d'une île en relief, sinon rien (le disque).
export type Bord = Limite | Terrain | null;
export const bordDe = (lieu: Pick<Lieu, 'limite' | 'terrain'>): Bord => lieu.limite ?? lieu.terrain ?? null;

// Le mot de la bulle d'interaction d'un élément.
export function verbeDe(b: Batiment): string {
  if (b.interieur) return b.verbe ?? `Entrer · ${b.nom}`;
  if (b.sortie) return 'Sortir';
  if (b.vers) return b.verbe ?? `Traverser · ${b.nom}`;
  if (b.dialogue) return `Parler · ${b.nom}`;
  if (b.ecran) return `${b.verbe ?? 'Utiliser'} · ${b.nom}`;
  return b.nom;
}

// Le mot du gros bouton orange d'action (écran du monde au plan complet, Corentin, 14/12/2026) : un seul mot, le nom
// est déjà au-dessus de la tête. Mots : REGLES.orEmail.ecran.mots.
export function motAction(b: Batiment): string {
  const M = REGLES.orEmail.ecran.mots, court = (v: string | undefined) => v?.split(' · ')[0].trim().split(/\s+/)[0] || undefined; // « Entrer sur la Route » : « Entrer »
  if (b.interieur) return court(b.verbe) ?? M.entrer;
  if (b.sortie) return M.sortir;
  if (b.vers) return M.traverser;
  if (b.gardien || b.coureur) return M.lutter;
  if (b.trouvaille) return M.ramasser;
  if (b.dialogue && !b.objet) return M.parler;
  if (b.ecran) return court(b.verbe) ?? M.ouvrir;
  return b.objet ? M.ouvrir : M.voir;
}

// Le décor d'un lieu (Corentin, 09/12/2026) : les arbres, les rochers, le sommet. C'est la même liste qui sert à les
// dessiner (scene.ts) et à arrêter le joueur : tout élément de décor ajouté ici est infranchissable d'office.
// `r` : le rond infranchissable ; `taille` et `haut` : pour le dessin.
// `essence` : l'arbre des Caraïbes à dessiner (Corentin, 09/12/2026 : palmier, cocotier, cactus, tamarinier).
export type Essence = 'cocotier' | 'palmier' | 'cactus' | 'tamarin' | 'feuillu'; // feuillu : l'arbre des parcs d'une ville
// `balise` : le poteau planté au pied d'un sentier de sommet (Corentin, 10/12/2026) ; `nom` : le sommet qu'il indique.
// `mer` : un rocher posé dans l'eau, au large de la plage (on ne l'atteint pas).
// `lutte` : un objet de lutte (audit 2B, REGLES.monde.objetsLutte) : `objet` dit lequel, `angle` où il regarde (vers
// l'arrivée du joueur), `taille` la place qu'il occupe au sol (`r` : ce qui arrête le joueur, 0 si on marche dessus).
// `de` : une partie d'un objet de lutte qui arrête le joueur à elle seule (le tapis roulé) ; elle n'est pas dessinée.
export type ObjetLutte = 'sac' | 'banniere' | 'trophee' | 'tapis' | 'pierres' | 'mannequin' | 'cercle';
export interface Decor { type: 'arbre' | 'rocher' | 'sommet' | 'balise' | 'lac' | 'buisson' | 'lutte'; x: number; z: number; r: number; taille: number; haut: number; essence?: Essence; nom?: string; mer?: boolean; objet?: ObjetLutte; de?: ObjetLutte; angle?: number }
/** Vrai si le point (x, z) est dans la vue dégagée d'un élément du lieu : devant lui, côté porte ou côté caméra (le sud),
 *  sur `profondeur` mètres et sur sa largeur plus `marge`. Rien de haut ne s'y plante (Corentin, 11/12/2026). */
export function dansVueDegagee(objets: readonly Batiment[], x: number, z: number, vue: { marge: number; profondeur: number }): boolean {
  return objets.some((b) => {
    const dx = x - b.x, dz = z - b.z, l = b.l / 2 + vue.marge, p = b.p / 2 + vue.marge;
    if (Math.abs(dx) < l && dz > 0 && dz < b.p / 2 + vue.profondeur) return true; // côté caméra (le sud)
    const px = b.porte.x - b.x, pz = b.porte.z - b.z;
    if (Math.abs(px) > Math.abs(pz)) return Math.abs(dz) < p && dx * Math.sign(px) > 0 && Math.abs(dx) < b.l / 2 + vue.profondeur; // porte à l'est ou à l'ouest
    return Math.abs(dx) < l && dz * (Math.sign(pz) || 1) > 0 && Math.abs(dz) < b.p / 2 + vue.profondeur; // porte au nord ou au sud
  });
}
export function decorDuLieu(lieu: Lieu): Decor[] {
  if (lieu.limite) return []; // une salle, un pont : pas de décor planté
  const D = REGLES.monde.decor, out: Decor[] = [];
  if (lieu.ville) return decorVille(lieu.ville); // une ville : les arbres et les lacs de ses parcs
  if (lieu.decor === 'nexus') { // le Nexus WBC : pas d'arbres ; ses bancs et ses bornes sont solides
    const X = REGLES.hall.online.nexus.decor;
    return [...X.bancs.map((b) => ({ type: 'balise' as const, x: b.x, z: b.z, r: 0.9, taille: 1.8, haut: 0.5 })), ...X.bornes.map((b) => ({ type: 'balise' as const, x: b.x, z: b.z, r: 0.35, taille: 0.4, haut: 1.4 }))];
  }
  if (lieu.terrain) return avecObjetsDeLutte(lieu, lieu.terrain, arbresDuTerrain(lieu, lieu.terrain));
  if (lieu.decor === 'montagne') { // une île de roche : un grand sommet au nord, des rochers en couronne
    out.push({ type: 'sommet', x: 0, z: -12, r: D.rayonSommet, taille: 11, haut: 20 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.3, r = 20 + (i % 3) * 2, x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (z > 16 && Math.abs(x) < 8) continue; // l'arrivée reste dégagée
      out.push({ type: 'rocher', x, z, r: (1.4 + (i % 2)) * 0.8, taille: 1.4 + (i % 2), haut: 2.4 + (i % 3) });
    }
    return out;
  }
  if (lieu.decor === 'sable') return out;
  for (let i = 0; i < 26; i++) { // arbres en couronne autour du village
    const a = (i / 26) * Math.PI * 2 + 0.11, r = 21 + (i % 3) * 2.2, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (z > 18 && Math.abs(x) < 9) continue;
    if (lieu.objets.some((b) => Math.abs(x - b.x) < b.l / 2 + 2.5 && Math.abs(z - b.z) < b.p / 2 + 2.5)) continue;
    out.push({ type: 'arbre', x, z, r: D.rayonArbre, taille: 1.6, haut: 3.2 });
  }
  return out;
}

// La distance d'un point à un segment [a, b].
export function distanceSegment(x: number, z: number, a: readonly [number, number], b: readonly [number, number]): number {
  const ux = b[0] - a[0], uz = b[1] - a[1], l2 = ux * ux + uz * uz;
  const k = l2 === 0 ? 0 : Math.min(1, Math.max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / l2));
  return Math.hypot(x - a[0] - ux * k, z - a[1] - uz * k);
}

// Les arbres d'une île en relief : un semis régulier, un peu décalé (toujours le même, sans hasard), qui laisse
// libres les maisons, les portes, le départ et le tour de l'île. Cocotiers au bord de l'eau, cactus sur les pentes
// des sommets, palmiers et tamariniers ailleurs.
function arbresDuTerrain(lieu: Lieu, t: Terrain): Decor[] {
  const D = REGLES.monde.decor, F = REGLES.monde.relief, out: Decor[] = [];
  // Le tour de l'île à laisser libre : celui qui longe la côte, et le tracé à la main de l'île quand elle en a un.
  const trace: Position[] = ((REGLES.monde.pnj.tour.circuits as Record<string, number[][]>)[lieu.id] ?? []).map(([x, z]) => ({ x, z }));
  const cote = circuitTerrain(t, F.pointsCircuit, F.retraitCircuit), circuit = [...cote, ...trace];
  // Avec le décor fourni (semis serré), on tient compte de tout le tracé du tour, pas seulement de ses points.
  const surLeTour = (x: number, z: number, libre: number): boolean =>
    cote.some((p, i) => distanceSegment(x, z, [p.x, p.z], [cote[(i + 1) % cote.length].x, cote[(i + 1) % cote.length].z]) < libre) ||
    trace.some((p, i) => i > 0 && distanceSegment(x, z, [trace[i - 1].x, trace[i - 1].z], [p.x, p.z]) < libre);
  const R = Math.ceil(rayonTerrain(t));
  const G = F.fourni[lieu.id], pas = G?.pas ?? F.pasArbres, entre = G?.entre ?? F.entreArbres; // le décor fourni de cette île, si elle en a un
  const cachettes = REGLES.collectionObjets.cachettesRares.filter((c) => c.lieu === lieu.id);
  let k = 0, vus = 0;
  for (let gx = -R; gx <= R; gx += pas) for (let gz = -R; gz <= R; gz += pas) {
    k++;
    // Décalage fixe, différent à chaque case (deux nombres entre -1 et 1 tirés du rang de la case).
    const x = gx + (((k * 37) % 17) / 8 - 1) * 2, z = gz + (((k * 53) % 19) / 9 - 1) * 2;
    const rive = distanceRivage(t, x, z);
    if (rive < 2.6 || dansSommet(t, x, z, 2)) continue; // la place de passer entre l'arbre et l'eau, ou le pied d'un sommet
    if (surSentier(t, x, z, F.libreChemin)) continue; // un sentier de sommet et sa plate-forme restent dégagés
    const libre = F.libreArbres;
    if (Math.hypot(x - lieu.depart.x, z - lieu.depart.z) < libre + 2) continue;
    if (lieu.place && Math.hypot(x - lieu.place.x, z - lieu.place.z) < lieu.place.rayon + libre) continue;
    if (lieu.objets.some((b) => (Math.abs(x - b.x) < b.l / 2 + libre && Math.abs(z - b.z) < b.p / 2 + libre) || Math.hypot(x - b.porte.x, z - b.porte.z) < libre + 1)) continue;
    if (circuit.some((p) => Math.hypot(x - p.x, z - p.z) < libre) || (F.fourni[lieu.id] && surLeTour(x, z, libre))) continue;
    if ((lieu.chemins ?? []).some((c) => c.some((a, i) => i > 0 && distanceSegment(x, z, c[i - 1], a) < F.libreChemin))) continue;
    if (out.some((o) => Math.hypot(x - o.x, z - o.z) < entre)) continue; // deux arbres laissent toujours passer le joueur
    if (G && cachettes.some((c) => Math.hypot(x - c.x, z - c.z) < libre)) continue; // une cachette d'objet rare reste libre
    if (G && dansVueDegagee(lieu.objets, x, z, G.vue)) { // devant un bâtiment : rien de haut, parfois un petit rocher bas
      if (++vus % G.rocherVue === 0) out.push({ type: 'rocher', x, z, r: G.petit * 0.8, taille: G.petit, haut: G.petit * 1.4 });
      continue;
    }
    if (G && k % G.rocherTous === 0) { const taille = 0.7 + (k % 3) * 0.2; out.push({ type: 'rocher', x, z, r: taille * 0.8, taille, haut: taille * 1.4 }); continue; } // un rocher parmi les arbres
    const pente = t.reliefs.some((b) => b.type === 'sommet' && Math.hypot((x - b.x) / (b.rx * 1.25), (z - b.z) / (b.rz * 1.25)) < 1);
    // Sur une île de sable : que des cocotiers (et les cactus du rocher).
    const essence: Essence = pente ? 'cactus' : rive < 5 || lieu.decor === 'sable' ? 'cocotier' : k % 3 === 0 ? 'tamarin' : 'palmier';
    out.push({ type: 'arbre', essence, x, z, r: essence === 'cactus' ? 0.6 : D.rayonArbre, taille: essence === 'tamarin' ? 2.2 : 1.6, haut: essence === 'cocotier' ? 4.6 : essence === 'cactus' ? 2 : 3.4 });
  }
  // Les cocotiers de la plage : plantés sur le sable, juste après le bord de la terre, tout autour de l'île. Le joueur
  // marche sur le sable : il les contourne et passe entre eux. Aucun près d'un pont, d'un quai ou d'un autre élément.
  const P = F.cocotiersPlage, bord = decalerContour(t.contour, P.dehors);
  let reste = P.pas / 2, rang = 0;
  for (let i = 0; i < bord.length; i++) {
    const [ax, az] = bord[i], [bx, bz] = bord[(i + 1) % bord.length], l = Math.hypot(bx - ax, bz - az);
    for (; reste <= l; reste += P.pas) {
      rang++;
      const x = ax + ((bx - ax) * reste) / l, z = az + ((bz - az) * reste) / l;
      if (rang % P.trou === 0 || surTerre(t, x, z) || -distanceRivage(t, x, z) < P.dehors * 0.7) continue;
      if (surSentier(t, x, z, F.libreChemin)) continue; // le pied d'un sentier de sommet reste dégagé
      if (lieu.objets.some((b) => Math.hypot(x - b.x, z - b.z) < P.libre + Math.max(b.l, b.p) / 2)) continue;
      if (G && dansVueDegagee(lieu.objets, x, z, G.vue)) continue;
      out.push({ type: 'arbre', essence: 'cocotier', x, z, r: D.rayonArbre, taille: 1.6, haut: 4.6 });
    }
    reste -= l;
  }
  // Les buissons (décor fourni) : les seuls détails du sol qu'on contourne. Un semis lâche, décalé de celui des arbres,
  // qui laisse libres les mêmes endroits (maisons, portes, chemins, tour de l'île, vue dégagée, cachettes).
  if (G) {
    const B = G.buissons, libre = F.libreArbres;
    let n = 0;
    for (let gx = -R + B.pas / 2; gx <= R; gx += B.pas) for (let gz = -R + B.pas / 2; gz <= R; gz += B.pas) {
      n++;
      const x = gx + (((n * 31) % 13) / 6 - 1) * 1.4, z = gz + (((n * 47) % 11) / 5 - 1) * 1.4;
      if (distanceRivage(t, x, z) < 3.2 || dansSommet(t, x, z, 2) || surSentier(t, x, z, F.libreChemin)) continue;
      if (Math.hypot(x - lieu.depart.x, z - lieu.depart.z) < libre + 2) continue;
      if (lieu.place && Math.hypot(x - lieu.place.x, z - lieu.place.z) < lieu.place.rayon + libre) continue;
      if (lieu.objets.some((b) => (Math.abs(x - b.x) < b.l / 2 + libre && Math.abs(z - b.z) < b.p / 2 + libre) || Math.hypot(x - b.porte.x, z - b.porte.z) < libre + 1)) continue;
      if (dansVueDegagee(lieu.objets, x, z, G.vue) || cachettes.some((c) => Math.hypot(x - c.x, z - c.z) < libre)) continue;
      if (surLeTour(x, z, libre)) continue;
      if ((lieu.chemins ?? []).some((c) => c.some((a, i) => i > 0 && distanceSegment(x, z, c[i - 1], a) < F.libreChemin))) continue;
      if (out.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + B.rayon + 2 * REGLES.monde.rayonPerso + 0.15)) continue; // on passe toujours entre deux
      out.push({ type: 'buisson', x, z, r: B.rayon, taille: 1 + (n % 3) * 0.12, haut: 0.9 });
    }
  }
  // Les rochers dans l'eau (décor fourni) : au large du sable, tout autour de l'île, loin des ponts et des quais.
  if (G) {
    const M = G.rochersMer, large = decalerContour(t.contour, M.dehors);
    let r2 = M.pas / 2, n = 0;
    for (let i = 0; i < large.length; i++) {
      const [ax, az] = large[i], [bx, bz] = large[(i + 1) % large.length], l = Math.hypot(bx - ax, bz - az);
      for (; r2 <= l; r2 += M.pas) {
        n++;
        const x = ax + ((bx - ax) * r2) / l + ((n * 29) % 7) / 7 - 0.5, z = az + ((bz - az) * r2) / l + ((n * 41) % 9) / 9 - 0.5;
        if (n % M.trou === 0 || -distanceRivage(t, x, z) < M.dehors * 0.8) continue;
        if (lieu.objets.some((b) => Math.hypot(x - b.x, z - b.z) < M.libre + Math.max(b.l, b.p) / 2)) continue;
        const taille = 0.6 + (n % 4) * 0.25;
        out.push({ type: 'rocher', mer: true, x, z, r: 0, taille, haut: taille * 1.4 });
      }
      r2 -= l;
    }
  }
  // Les balises des sentiers : un poteau au pied de chaque sentier de sommet, sur son côté (on passe à côté).
  const S = F.sentier;
  for (const s of sentiersDuTerrain(t)) {
    const [ax, az] = s.points[0], [bx, bz] = s.points[1], l = Math.hypot(bx - ax, bz - az) || 1;
    out.push({ type: 'balise', nom: s.sommet.nom, x: ax - ((bz - az) / l) * S.balise, z: az + ((bx - ax) / l) * S.balise, r: S.rayonBalise, taille: 0.9, haut: 2.2 });
  }
  return out;
}

// Les objets de lutte d'une île (Corentin, audit premium 2B du 13/12/2026 ; chiffres : REGLES.monde.objetsLutte) :
// trois objets phares, chacun cherché près d'un élément du lieu (on part de son bord, du côté de l'arrivée du joueur,
// et on tourne autour, de plus en plus loin) jusqu'à une place libre. Libre : sur la terre (pas sur la plage), loin
// des chemins, des sentiers, du tour de l'île, des maisons et de leurs portes, du départ, des cachettes et des autres
// objets ; un objet haut ne se plante pas devant une maison, côté caméra. On cherche d'abord une place sans arbre,
// rocher ni buisson ; s'il n'y en a pas (une île très boisée), on prend la première place libre du reste, et les
// arbres qui s'y trouvaient laissent leur place. Toujours le même
// endroit d'une fois sur l'autre (aucun hasard). Il regarde vers l'arrivée du joueur.
/** L'écart minimal entre le centre d'un objet de lutte (`place`, `bloque` : REGLES.monde.objetsLutte.modeles) et celui
 *  d'un arbre, d'un rocher ou d'un buisson : rien ne pousse sur l'objet, et le joueur passe toujours entre les deux. */
export function ecartObjetLutte(M: { place: number; bloque: number }, o: { r: number }): number {
  return Math.max(M.place + o.r + 0.2, M.bloque + o.r + 2 * REGLES.monde.rayonPerso + 0.15);
}
function avecObjetsDeLutte(lieu: Lieu, t: Terrain, plantes: Decor[]): Decor[] {
  const O = REGLES.monde.objetsLutte, voulus = O.lieux[lieu.id] ?? [], F = REGLES.monde.relief, out: Decor[] = [], passe = 2 * REGLES.monde.rayonPerso + 0.3;
  if (!voulus.length) return plantes;
  // Un arbre, un rocher ou un buisson gêne un objet s'il est dessus, ou si le joueur ne passe plus entre eux deux.
  const gene = (o: Decor, x: number, z: number, M: { place: number; bloque: number }) => !o.mer && o.type !== 'balise' && Math.hypot(x - o.x, z - o.z) < ecartObjetLutte(M, o);
  const trace: Position[] = ((REGLES.monde.pnj.tour.circuits as Record<string, number[][]>)[lieu.id] ?? []).map(([x, z]) => ({ x, z }));
  const cote = circuitTerrain(t, F.pointsCircuit, F.retraitCircuit), vue = F.fourni[lieu.id]?.vue;
  const cachettes = REGLES.collectionObjets.cachettesRares.filter((c) => c.lieu === lieu.id);
  const surUnTrace = (l: readonly Position[], ferme: boolean, x: number, z: number, d: number) =>
    l.some((p, i) => (ferme || i > 0) && l.length > 1 && distanceSegment(x, z, [l[(i + l.length - 1) % l.length].x, l[(i + l.length - 1) % l.length].z], [p.x, p.z]) < d);
  const libre = (x: number, z: number, place: number, haut: number): boolean => {
    const m = place + O.libre;
    if (!surTerre(t, x, z) || distanceRivage(t, x, z) < m || dansSommet(t, x, z, m) || surSentier(t, x, z, m + F.libreChemin)) return false;
    if (Math.hypot(x - lieu.depart.x, z - lieu.depart.z) < m + 2) return false;
    if (lieu.place && Math.hypot(x - lieu.place.x, z - lieu.place.z) < lieu.place.rayon + m) return false;
    if (lieu.objets.some((b) => (Math.abs(x - b.x) < b.l / 2 + m && Math.abs(z - b.z) < b.p / 2 + m) || Math.hypot(x - b.porte.x, z - b.porte.z) < m + 1.5)) return false;
    if ((lieu.chemins ?? []).some((c) => c.some((a, i) => i > 0 && distanceSegment(x, z, c[i - 1], a) < m))) return false;
    if (surUnTrace(cote, true, x, z, m) || surUnTrace(trace, false, x, z, m)) return false;
    if (cachettes.some((c) => Math.hypot(x - c.x, z - c.z) < m + 0.5)) return false;
    if (vue && haut > 1.5 && dansVueDegagee(lieu.objets, x, z, vue)) return false;
    const h = hauteurSol(t, x, z); // un sol presque plat : rien ne flotte ni ne s'enfonce
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => Math.abs(hauteurSol(t, x + u * place, z + v * place) - h) > O.pente)) return false;
    // On passe toujours entre deux objets.
    return out.every((o) => Math.hypot(x - o.x, z - o.z) >= place + o.taille + passe);
  };
  for (const v of voulus) {
    const M = O.modeles[v.m], b = v.pres === 'depart' ? null : lieu.objets.find((o) => o.id === v.pres);
    const ax = b ? b.x : lieu.depart.x, az = b ? b.z : lieu.depart.z, bord = b ? Math.hypot(b.l, b.p) / 2 : 0;
    const vers = Math.atan2(lieu.depart.x - ax, lieu.depart.z - az); // d'abord du côté où arrive le joueur
    // Les places libres, de la plus proche à la plus lointaine : la première où rien ne pousse, sinon celle qui fait
    // partir le moins d'arbres, de rochers et de buissons.
    let pose: Decor | null = null, moins = Infinity;
    for (let d = bord + M.place + O.libre; d <= bord + O.cherche.loin && moins > 0; d += O.cherche.pas) {
      for (let k = 0; k < O.cherche.tours && moins > 0; k++) {
        const a = vers + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (2 * Math.PI / O.cherche.tours), x = ax + Math.sin(a) * d, z = az + Math.cos(a) * d;
        const partent = plantes.reduce((n, o) => n + (gene(o, x, z, M) ? 1 : 0), 0);
        if (partent >= moins || !libre(x, z, M.place, M.haut)) continue;
        if (plantes.some((o) => o.type === 'balise' && Math.hypot(x - o.x, z - o.z) < ecartObjetLutte(M, o))) continue; // une balise de sentier reste
        moins = partent;
        pose = { type: 'lutte', objet: v.m, x, z, r: M.bloque, taille: M.place, haut: M.haut, angle: Math.atan2(lieu.depart.x - x, lieu.depart.z - z) };
      }
    }
    if (pose) out.push(pose);
  }
  // Le tapis roulé, derrière le vieux tapis : quatre appuis le long du rouleau, tournés comme le dessin (objets-lutte.ts).
  const parties: Decor[] = [];
  for (const o of out) if (o.objet === 'tapis') {
    const R = O.modeles.tapis.rouleau, a = o.angle ?? 0, c = Math.cos(a), s = Math.sin(a);
    for (const lx of [-1.5, -0.5, 0.5, 1.5].map((k) => (k * (R.long - 2 * R.r)) / 3)) parties.push({ type: 'lutte', de: 'tapis', x: o.x + lx * c - R.recul * s, z: o.z - lx * s - R.recul * c, r: R.r, taille: R.r, haut: 2 * R.r });
  }
  return [...plantes.filter((o) => !out.some((p) => gene(o, p.x, p.z, { place: p.taille, bloque: p.r }))), ...out, ...parties];
}

// Repousse un point hors des maisons : le personnage (un disque de rayonPerso) glisse le long des murs au lieu
// de les traverser. Puis il reste sur l'île. `decor` : les arbres et rochers du lieu, qu'il contourne aussi.
export function collisionner(pos: Position, batiments: readonly Batiment[], limite: Bord = null, decor: readonly { x: number; z: number; r: number }[] = []): Position {
  const r = REGLES.monde.rayonPerso;
  let { x, z } = pos;
  for (const o of decor) {
    if (o.r <= 0) continue; // on marche dessus (un vieux tapis, un cercle de plage) : pas de poteau invisible au centre
    const min = o.r + r, dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz);
    if (d >= min) continue;
    if (d === 0) { z = o.z + min; continue; }
    x = o.x + (dx / d) * min; z = o.z + (dz / d) * min;
  }
  for (const b of batiments) {
    if (b.plat) continue;
    if (b.rond) {
      const min = b.l / 2 + r, dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz);
      if (d < min) {
        if (d === 0) { z = b.z + min; continue; }
        x = b.x + (dx / d) * min; z = b.z + (dz / d) * min;
      }
      continue;
    }
    const demiL = b.l / 2 + r, demiP = b.p / 2 + r;
    const dx = x - b.x, dz = z - b.z;
    if (Math.abs(dx) >= demiL || Math.abs(dz) >= demiP) continue;
    // Dedans : on sort par le côté le plus proche.
    const sortieX = demiL - Math.abs(dx), sortieZ = demiP - Math.abs(dz);
    if (sortieX < sortieZ) x = b.x + Math.sign(dx || 1) * demiL;
    else z = b.z + Math.sign(dz || 1) * demiP;
  }
  if (limite && 'contour' in limite) return limite.enMer ? tenirEnMer(limite, { x, z }, limite.enMer.nordMin) : tenirSurTerrain(limite, { x, z }); // une île en relief : sa côte, ses sommets ; sur la pirogue : l'eau
  if (limite) { // intérieur : on reste entre les murs
    const mx = limite.l / 2 - r, mz = limite.p / 2 - r;
    return { x: Math.min(Math.max(x, -mx), mx), z: Math.min(Math.max(z, -mz), mz) };
  }
  return resterSurIle({ x, z });
}

/** Vrai si le personnage, au point `pos`, serait dans l'un des éléments `batiments` (les mêmes règles que `collisionner`,
 *  sans le bord du lieu ni le décor). Sert aux traces du guidage, face aux personnages qui se promènent. */
export function dansUnBatiment(pos: Position, batiments: readonly Batiment[]): boolean {
  const r = REGLES.monde.rayonPerso;
  return batiments.some((b) => !b.plat && (b.rond
    ? Math.hypot(pos.x - b.x, pos.z - b.z) < b.l / 2 + r
    : Math.abs(pos.x - b.x) < b.l / 2 + r && Math.abs(pos.z - b.z) < b.p / 2 + r));
}

// La maison dont la porte est la plus proche, si le personnage est à moins de distancePorte ; sinon null.
export function batimentProche(pos: Position, batiments: readonly Batiment[]): Batiment | null {
  let meilleur: Batiment | null = null, dMin: number = REGLES.monde.distancePorte;
  for (const b of batiments) {
    const d = Math.hypot(pos.x - b.porte.x, pos.z - b.porte.z);
    if (d <= dMin) { dMin = d; meilleur = b; }
  }
  return meilleur;
}

// Avancer en tenant compte des maisons.
// `trottinette` : le joueur roule (src/moteur/trottinette.ts) : il va plus vite, et s'arrête aux mêmes obstacles.
export function avancerSurIle(p: Personnage, dx: number, dy: number, dt: number, batiments: readonly Batiment[], limite: Bord = null, decor: readonly { x: number; z: number; r: number }[] = [], trottinette: Roule = false): Personnage {
  // À grande vitesse, le déplacement d'une image est fait en plusieurs petits pas : on ne saute pas par-dessus un mur.
  const pas = trottinette ? REGLES.monde.trottinette.pas : 1, t = Math.min(Math.max(dt, 0), REGLES.monde.pasMax) / pas;
  let q = p;
  for (let i = 0; i < pas; i++) {
    q = avancer(q, dx, dy, t, !limite, trottinette); // le bord du lieu (côte, murs) est tenu par collisionner
    const pos = collisionner(q, batiments, limite, decor);
    q = { ...q, x: pos.x, z: pos.z };
  }
  return q;
}

// ---------- Refonte « tout dans le monde », étape A : la fenêtre d'interaction ----------

// Portraits de dialogue (Corentin, 09/12/2026) : dans sa fenêtre, un personnage montre son illustration, avec une
// expression qui suit ce qu'il dit. Six expressions de base par personnage (planche 1 du lot monde-expressions),
// et six de plus (planche 2) pour mieux répartir les phrases.
export const HUMEURS_BASE = ['neutre', 'content', 'surpris', 'defi', 'decu', 'rire'] as const;
export const HUMEURS_SUITE = ['explique', 'malicieux', 'fier', 'encourage', 'fatigue', 'pensif'] as const;
export const HUMEURS_MONDE = [...HUMEURS_BASE, ...HUMEURS_SUITE] as const;
export type HumeurMonde = typeof HUMEURS_MONDE[number];
// Les personnages dont les six expressions de base sont dans le jeu (public/createurs/<nom>/expressions/, posées par
// outils/importer_expressions.py). Les autres gardent leur petit visage rond.
export const EXPRESSIONS_MONDE: readonly string[] = ['almaz', 'arbitre-club', 'aventurier', 'aventuriere', 'bakary', 'christophe', 'coachdavilutte', 'cocoach', 'darius', 'eric', 'jasur', 'jo', 'johnny', 'kian', 'levan', 'malik', 'marwan', 'pedro', 'quentin', 'resul', 'rival', 'tengiz', 'tony', 'voisine', 'yalouz', 'yanis'];
// Ceux dont la deuxième planche (les six expressions ajoutées) est aussi dans le jeu.
export const EXPRESSIONS_SUITE: readonly string[] = ['almaz', 'arbitre-club', 'aventurier', 'aventuriere', 'bakary', 'christophe', 'coachdavilutte', 'cocoach', 'darius', 'eric', 'jasur', 'jo', 'johnny', 'kian', 'levan', 'malik', 'marwan', 'pedro', 'quentin', 'resul', 'rival', 'tengiz', 'tony', 'yalouz', 'yanis'];
// Le nom et le rôle d'un personnage (Corentin, 09/12/2026) : « Resul, le facteur » → « Resul » et « Le facteur ».
// Le rôle n'est présenté qu'à la première rencontre, au-dessus de la bulle ; ensuite, seul le nom reste.
/** Le duo dont ce personnage fait partie (une seule fenêtre pour deux, deux bustes sur la bulle), sinon rien. */
export const duoDe = (id: string, duos: { ids: [string, string]; nom: string; noms: [string, string] }[] = REGLES.monde.duos) => duos.find((d) => d.ids.includes(id)) ?? null;
export function nomEtRole(nom: string): { nom: string; role: string | null } {
  const i = nom.indexOf(', ');
  if (i < 1) return { nom, role: null };
  const role = nom.slice(i + 2).trim();
  return role ? { nom: nom.slice(0, i), role: role.charAt(0).toUpperCase() + role.slice(1) } : { nom, role: null };
}
// Le thème d'une fenêtre d'interaction (Corentin, 09/12/2026) : la matière de l'objet, ou l'enseigne du bâtiment.
// Un personnage n'a pas de thème : il parle en bulle. `icone` : une icône du jeu à la place de l'image du haut.
export const MATIERES_FENETRE = ['bois', 'lettre', 'ticket', 'coffre', 'casier', 'enseigne'] as const;
export type MatiereFenetre = (typeof MATIERES_FENETRE)[number];
export interface ThemeFenetre { matiere: MatiereFenetre; couleur: string | null; icone: string | null }
export function themeFenetre(b: Pick<Batiment, 'id' | 'dialogue' | 'objet' | 'gardien' | 'fantome'>): ThemeFenetre | null {
  if (b.gardien || b.fantome || (b.dialogue && !b.objet)) return null; // un personnage
  const F = REGLES.monde.fenetres, id = b.id;
  const matiere: MatiereFenetre = /(^|-)lettres$/.test(id) ? 'lettre' : /coffre$/.test(id) ? 'coffre' : /casier|tenues$/.test(id) ? 'casier'
    : /navette$|bateau$|avion$|(^|-)pont(-|$)|^nations-entree$|^sortie$/.test(id) ? 'ticket' : /panneau$|tableau$|^quetes$/.test(id) || b.objet ? 'bois' : 'enseigne';
  return { matiere, couleur: matiere === 'enseigne' ? F.enseignes[id] ?? F.enseigneDefaut : null, icone: F.icones[id] ?? F.icones[matiere] ?? null };
}
// Les personnages déjà rencontrés (leur nom complet, rôle compris), gardés dans la sauvegarde.
export const lireRencontres = (x: unknown): string[] => (Array.isArray(x) ? [...new Set(x.filter((n): n is string => typeof n === 'string' && n.length > 0 && n.length <= 80))].slice(-200) : []);
export const dejaRencontre = (rencontres: readonly string[] | undefined, nom: string): boolean => !!rencontres?.includes(nom);
// Le personnage du joueur : « lutteur » ou « lutteuse », choisi au début de l'aventure (rien : pas encore choisi).
export type Avatar = 'lutteur' | 'lutteuse';
export const lireAvatar = (x: unknown): Avatar | undefined => ((REGLES.monde.avatars as readonly unknown[]).includes(x) ? (x as Avatar) : undefined);
// Une phrase qui s'accorde avec le personnage du joueur : « il » ou « elle », « prêt » ou « prête »…
export const selonAvatar = (avatar: Avatar | undefined, masculin: string, feminin: string): string => (avatar === 'lutteuse' ? feminin : masculin);
// Le style des bulles de dialogue choisi dans le profil (rien d'écrit : le style par défaut).
export type StyleBulles = 'sombre' | 'vif';
export const lireStyleBulles = (x: unknown): StyleBulles => ((REGLES.monde.bulles.styles as readonly unknown[]).includes(x) ? (x as StyleBulles) : (REGLES.monde.bulles.defaut as StyleBulles));
type Trio = readonly [string, string, string];
// Les couleurs de la bulle d'un personnage (principale, claire, liseré) ; personnage inconnu : le bleu nuit et le doré du jeu.
export const couleursBulle = (qui: string | null | undefined): Trio => ((REGLES.monde.bulles.couleurs as Record<string, Trio>)[qui ?? ''] ?? (REGLES.monde.bulles.defaut3 as Trio));
// Celles de la bulle de réponse du joueur.
export const couleursJoueur = (avatar: Avatar | undefined, style: StyleBulles): Trio => (style === 'vif' ? REGLES.monde.bulles.joueurVif : REGLES.monde.bulles.joueur[avatar ?? 'lutteur']) as Trio;
// L'expression qui va avec une phrase, d'après ses mots (REGLES.monde.humeurs). Aucun mot reconnu : neutre.
const propre = (t: string) => t.toLowerCase().replace(/[’‘]/g, "'").replace(/\u00a0|\u202f/g, ' ');
export function humeurDuTexte(texte: string | undefined): HumeurMonde {
  if (!texte) return 'neutre';
  const t = propre(texte);
  for (const r of REGLES.monde.humeurs) if (r.mots.some((m) => t.includes(m))) return r.humeur;
  return 'neutre';
}
// L'expression qu'un personnage peut vraiment montrer : celle voulue s'il a l'image, sinon son repli ; `null` s'il
// n'a aucune planche.
export function humeurMontree(qui: string, humeur: HumeurMonde): HumeurMonde | null {
  if (!EXPRESSIONS_MONDE.includes(qui)) return null;
  if ((HUMEURS_BASE as readonly string[]).includes(humeur) || EXPRESSIONS_SUITE.includes(qui)) return humeur;
  return REGLES.monde.humeurs.find((r) => r.humeur === humeur)?.repli ?? 'neutre';
}

// La petite fenêtre remplace la bulle (Corentin, 07/12/2026) : elle apparaît toute seule quand le joueur arrive
// devant un élément, sans figer le personnage, et propose ses choix ; un seul appui ouvre la section. Une porte
// (Entrer) et un paillasson (Sortir) gardent la bulle, qui agit tout de suite.
// Un bâtiment du Nexus a un intérieur ET des choix (« Actions rapides », « Entrer ») : sa fenêtre s'ouvre d'abord.
export const ouvreFenetre = (b: Batiment): boolean => (!b.interieur || !!b.choix?.length) && !b.sortie && !b.vers;

// Les choix de la fenêtre d'un élément : sa liste (`choix`), sinon un seul choix vers son écran (son verbe comme nom).
// Un personnage qui ne fait que parler, ou un lieu pas encore relié (le port), n'a aucun choix : la croix suffit.
export function choixDe(b: Batiment): Choix[] {
  if (!ouvreFenetre(b)) return [];
  if (b.choix?.length) return b.choix;
  return b.ecran ? [{ nom: b.verbe ?? 'Ouvrir', ecran: b.ecran }] : [];
}

// Où s'affiche le jeu une fois le joueur dans le monde : le monde seul (adresse du monde, ou retour à l'accueil : la
// croix et les boutons « Retour » des sections y ramènent), une section dans la fenêtre par-dessus le monde, ou le
// plein écran pendant un combat (tant que les combats ne sont pas en 3D ; Corentin, 07/12/2026).
export type AffichageMonde = 'monde' | 'fenetre' | 'plein';
export function affichageMonde(adresse: string, combat: boolean): AffichageMonde {
  if (combat || adresse === '#hall') return 'plein'; // le Hall d'accueil prend tout l'écran, comme un combat (src/moteur/hall.ts)
  // Le menu principal et les modes de cartes (17/12/2026) : jamais par-dessus le monde, qui s'arrête (un seul écran à la fois).
  if (adresse === REGLES.primeTime.adresse || adresse === REGLES.primeTime.cartes || adresse === REGLES.primeTime.aventure.adresse || adresse === REGLES.primeTime.enLigne.adresse || adresse === REGLES.primeTime.boutique.adresse) return 'plein'; // la boutique aussi (étape 5)
  return adresse === '#monde' || adresse === '' || adresse === '#' ? 'monde' : 'fenetre';
}

// Ce que le joueur a à récupérer, vu par le monde (tiré de sa sauvegarde par la page).
// `defi` : le Défi du jour (« neuf » : pas encore tenté aujourd'hui ; « encours » : tenté, pas réussi ; « fait » :
// réussi ; « ferme » : pas encore ouvert au joueur). `evenements` : les événements en cours.
export interface AFaireMonde { arbitre?: boolean; malik?: number; cadeau: boolean; aOuvrir: number; defi?: 'neuf' | 'encours' | 'fait' | 'ferme'; evenements?: string[]; persos?: string[] }

// Les choix proposés à cet instant : un cadeau du jour déjà pris ne se propose plus, ni un coffre vide, ni un défi
// déjà réussi ou pas encore ouvert, ni le stand d'un événement terminé.
export function choixDisponibles(b: Batiment, e: AFaireMonde): Choix[] {
  return choixDe(b).filter((c) => (c.action !== 'cadeau' || e.cadeau) && (c.action !== 'recompenses' || e.aOuvrir > 0)
    && (c.action !== 'defi' || e.defi === 'neuf' || e.defi === 'encours')
    && ((c.action !== 'malik' && c.action !== 'malikEquipe') || (e.malik ?? 0) > 0) // Malik : tant qu'il reste des affrontements aujourd'hui
    && (!c.evenement || !!e.evenements?.includes(c.evenement)));
}

// Alertes (Corentin, 07/12/2026) : un signe animé sur les éléments où quelque chose attend le joueur. Le cadeau du
// jour s'annonce sur l'élément qui le donne (la Boîte aux lettres), les récompenses à ouvrir sur ceux qui les
// ouvrent (le Coffre du Vestiaire). Vue depuis un autre lieu, l'alerte se montre sur la porte du bâtiment qui
// contient l'élément. Renvoie les identifiants des éléments du lieu `ici` à signaler.
export function alertesMonde(e: AFaireMonde, lieux: Record<string, Lieu>, ici: string): string[] {
  // Le Défi du jour s'annonce tant qu'il n'a pas été tenté (il vient d'être renouvelé).
  const attend = (b: Batiment) => choixDe(b).some((c) => (c.action === 'cadeau' && e.cadeau) || ((c.action === 'recompenses' || c.ecran === '#recompenses') && e.aOuvrir > 0)
    || (c.action === 'defi' && e.defi === 'neuf') || (c.action === 'malik' && (e.malik ?? 0) > 0)) || (!!e.arbitre && b.id === REGLES.arbitre.perso) || !!e.persos?.includes(b.id); // persos : un personnage attend le joueur (félicitations, quête mystère)
  const dedans = (id: string) => !!lieux[id]?.objets.some(attend);
  return (lieux[ici]?.objets ?? []).filter((b) => attend(b) || (!!b.interieur && dedans(b.interieur))).map((b) => b.id);
}

// Étape B1 : combien de pièces on voit voler vers le compteur pour un gain donné (rien si l'on n'a rien gagné).
export function piecesEnVol(gain: number): number {
  const R = REGLES.monde.recompense;
  if (!(gain > 0)) return 0;
  return Math.min(R.piecesMax, Math.max(R.piecesMin, Math.ceil(gain / R.parPiece)));
}

// Finitions de l'étape B. Deux noms qui se chevauchent à l'écran deviennent chacun une icône d'interaction (le nom
// revient dès qu'ils ne se gênent plus). `x`, `y` : le centre du nom ; `w` : sa largeur, en pixels.
export interface BoiteEtiquette { x: number; y: number; w: number }
export const largeurEtiquette = (nom: string, alerte = false): number => {
  const E = REGLES.monde.etiquette;
  return nom.length * E.lettre + E.marges + (alerte ? E.alerte : 0);
};
export function etiquettesSerrees(boites: BoiteEtiquette[]): boolean[] {
  const h = REGLES.monde.etiquette.hauteur;
  return boites.map((a, i) => boites.some((b, j) => j !== i && Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < h));
}

/** Les icônes d'interaction (qui remplacent deux noms serrés) ne se recouvrent pas : celles qui se touchent sont écartées
 *  de côté, autour de leur milieu, dans l'ordre où elles sont à l'écran. Rend le `x` de chacune (Corentin, iPhone, 10/12/2026). */
export function ecarterIcones(points: { x: number; y: number }[], pas: number = REGLES.monde.etiquette.icone): number[] {
  const x = points.map((p) => p.x), ordre = points.map((_, i) => i).sort((a, b) => points[a].x - points[b].x || a - b);
  for (let tour = 0; tour < 6; tour++) {
    for (let i = 0; i < ordre.length; i++) for (let j = i + 1; j < ordre.length; j++) {
      const a = ordre[i], b = ordre[j], manque = pas - (x[b] - x[a]);
      if (Math.abs(points[a].y - points[b].y) < pas && manque > 0) { x[a] -= manque / 2; x[b] += manque / 2; }
    }
  }
  return x;
}

// Un nom ne passe jamais sous les boutons du haut de l'écran (Menus, objectif, Carte, Sac, pièces ; Corentin,
// 08/12/2026) : là, il est caché, et revient dès que son élément redescend à l'écran. `x` : le centre du nom ;
// `y` : son bas ; `w` : sa largeur. `zone` : la place des boutons (mesurée à l'écran, sinon REGLES.monde.etiquette.bandeau).
// `blocDroit` : un bouton posé à droite sous le bandeau (la Montre, sous le rond Carte) : son bord gauche et son bas.
/** `blocGauche` : les quêtes secondaires suivies, sous la mission principale (guidage du 12/12/2026). */
export interface ZoneBoutons { haut: number; bas: number; droite: number; blocDroit?: { gauche: number; bas: number }; blocGauche?: { droite: number; bas: number } }
export function etiquetteSousBoutons(b: BoiteEtiquette, zone: ZoneBoutons = REGLES.monde.etiquette.bandeau): boolean {
  const E = REGLES.monde.etiquette, dessus = b.y - E.hauteur - E.bandeau.marge;
  if (dessus < zone.haut) return true;
  if (zone.blocDroit && dessus < zone.blocDroit.bas && b.x + b.w / 2 + E.bandeau.marge > zone.blocDroit.gauche) return true;
  if (zone.blocGauche && dessus < zone.blocGauche.bas && b.x - b.w / 2 - E.bandeau.marge < zone.blocGauche.droite) return true;
  return dessus < zone.bas && b.x - b.w / 2 - E.bandeau.marge < zone.droite;
}

// Le cartouche des personnages (Corentin, 14/12/2026 ; chiffres : REGLES.monde.etiquette.pnj). Le prénom, et dessous
// un petit rôle : la fin du nom après « , » ou « · » (première lettre en majuscule), sinon le rôle donné par `roles`.
export function etiquettePnj(id: string, nom: string): { nom: string; role: string | null } {
  const P = REGLES.monde.etiquette.pnj, m = /^(.+?)(?:, | · )(.+)$/.exec(nom);
  if (m) return { nom: m[1], role: m[2].charAt(0).toUpperCase() + m[2].slice(1) };
  return { nom, role: P.roles[id] ?? P.roles[id.split('-')[0]] ?? null };
}
/** La largeur du cartouche (le plus large du prénom et du rôle), en pixels. */
export function largeurPnj(e: { nom: string; role: string | null }, alerte = false): number {
  const E = REGLES.monde.etiquette;
  return Math.max(e.nom.length * E.lettre, (e.role?.length ?? 0) * E.pnj.petite) + E.marges + (alerte ? E.alerte : 0);
}
/** Les noms serrés quand des personnages se gênent (Corentin, 14/12/2026) : entre deux cartouches de personnages, le plus
 *  proche du joueur (`d`) garde son cartouche entier et l'autre se cache (il revient quand on s'en approche) ; avec un
 *  bâtiment dans le lot, la règle du 08/12 : les deux deviennent l'icône d'interaction. */
export type PlaceEtiquette = 'libre' | 'icone' | 'cache';
export function etiquettesSerreesPnj(boites: (BoiteEtiquette & { pnj: boolean; d: number })[]): PlaceEtiquette[] {
  const E = REGLES.monde.etiquette, place: PlaceEtiquette[] = boites.map(() => 'libre');
  // un cartouche de personnage est plus haut qu'un nom de bâtiment
  const gene = (a: BoiteEtiquette & { pnj: boolean }, b: BoiteEtiquette & { pnj: boolean }) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.pnj || b.pnj ? E.pnj.hauteur : E.hauteur);
  const ordre = boites.map((_, i) => i).sort((a, b) => boites[a].d - boites[b].d || a - b);
  for (const i of ordre) for (const j of ordre) {
    if (i === j || place[j] === 'cache' || !gene(boites[i], boites[j])) continue;
    if (!boites[i].pnj || !boites[j].pnj) { if (place[i] === 'libre') place[i] = 'icone'; }
    else if (ordre.indexOf(j) < ordre.indexOf(i)) place[i] = 'cache';
  }
  return place;
}
/** Le cartouche se voit à `distance` m au plus, et s'efface sur les `fondu` derniers mètres : son opacité (0 à 1). */
export function opacitePnj(d: number): number {
  const P = REGLES.monde.etiquette.pnj;
  return Math.max(0, Math.min(1, (P.distance - d) / P.fondu));
}
/** Un cartouche qui passerait sous les boutons du haut glisse juste en dessous d'eux (son `y` : le bas) ; null s'il
 *  ne trouve pas de place. */
export function glisserSousBoutons(b: BoiteEtiquette, zone: ZoneBoutons, hauteur: number = REGLES.monde.etiquette.pnj.hauteur): number | null {
  const E = REGLES.monde.etiquette, decal = E.hauteur - hauteur; // etiquetteSousBoutons compte une étiquette de E.hauteur
  const sous = (y: number) => etiquetteSousBoutons({ ...b, y: y + decal }, zone);
  if (!sous(b.y)) return b.y;
  const g = b.x - b.w / 2 - E.bandeau.marge, d = b.x + b.w / 2 + E.bandeau.marge;
  let bas = zone.haut;
  if (g < zone.droite) bas = Math.max(bas, zone.bas);
  if (zone.blocDroit && d > zone.blocDroit.gauche) bas = Math.max(bas, zone.blocDroit.bas);
  if (zone.blocGauche && g < zone.blocGauche.droite) bas = Math.max(bas, zone.blocGauche.bas);
  const y = bas + hauteur + E.bandeau.marge + 1;
  return sous(y) ? null : Math.max(y, b.y);
}

// La flèche d'aide (affichée avec le rond de Darius) : elle montre l'élément en alerte le plus proche, sauf si le
// joueur est déjà devant lui. Aucune alerte dans ce lieu : pas de flèche.
export function cibleAlerte(p: Position, objets: Batiment[], ids: string[]): Batiment | null {
  let mieux: Batiment | null = null, d = Infinity;
  for (const b of objets) {
    if (!ids.includes(b.id)) continue;
    const e = Math.hypot(b.porte.x - p.x, b.porte.z - p.z);
    if (e < d) { d = e; mieux = b; }
  }
  return mieux && d > REGLES.monde.distancePorte ? mieux : null;
}

// Les combats proposés dans un dialogue du monde (Corentin, 09/12/2026) : la fenêtre qui les propose porte une petite
// croix « Refuser » (le combat n'est pas lancé : le joueur n'avance pas) et, dans l'aperçu d'essai seulement, un bouton
// provisoire « Passer (victoire) ». Rend le combat d'un choix (« gardienEquipe » → « gardien »), ou null.
export type CombatMonde = 'defi' | 'malik' | 'ileLutteurs' | 'gardien' | 'coureur' | 'rivalMonde' | 'toto' | 'avis';
const COMBATS_MONDE: readonly CombatMonde[] = ['defi', 'malik', 'ileLutteurs', 'gardien', 'coureur', 'rivalMonde', 'toto', 'avis'];
export function combatDuChoix(action?: string | null): CombatMonde | null {
  const base = (action ?? '').replace(/Equipe$/, '');
  return (COMBATS_MONDE as readonly string[]).includes(base) ? (base as CombatMonde) : null;
}
// Le combat proposé par une fenêtre : celui de son premier choix de combat. Le Défi du jour ne se « passe » pas (sa
// récompense dépend de ce qui s'est passé pendant le combat).
export const combatPropose = (choix: readonly { action?: string }[]): CombatMonde | null => choix.map((c) => combatDuChoix(c.action)).find((c) => c !== null) ?? null;
export const combatPassable = (c: CombatMonde | null): boolean => c !== null && c !== 'defi';

// La mini-carte ronde du monde (Corentin, 09/12/2026) : le joueur est au centre, le nord en haut. Un point du monde
// devient un point de la mini-carte ; hors du cercle, il est ramené sur le bord (`bord: true`) : un endroit « à faire »
// trop loin reste montré dans sa direction.
export function pointMiniCarte(joueur: Position, cible: Position, rayonMonde: number, taille: number): { x: number; y: number; bord: boolean } {
  const k = taille / 2 / rayonMonde, dx = (cible.x - joueur.x) * k, dy = (cible.z - joueur.z) * k, d = Math.hypot(dx, dy), max = taille / 2;
  const bord = d > max, f = bord ? max / d : 1;
  return { x: taille / 2 + dx * f, y: taille / 2 + dy * f, bord };
}

// La mini-flèche de la mini-carte (Corentin, 10/12/2026) : elle part du point du joueur et montre où son personnage
// regarde. La mini-carte a le nord en haut : un angle de 0 regarde vers le bas (z qui grandit), un quart de tour vers la droite.
export const directionMiniCarte = (angle: number): { x: number; y: number } => ({ x: Math.sin(angle), y: Math.cos(angle) });
