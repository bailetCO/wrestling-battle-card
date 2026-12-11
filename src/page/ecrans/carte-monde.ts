// La Carte en grand du monde ouvert (Corentin, 09/12/2026) : l'île entière (côte, chemins, maisons, « tu es ici »,
// endroits à faire et leur liste) puis, en reculant, l'archipel et ses liaisons. Trois habillages : maquette (par
// défaut), parchemin, hologramme. Règles : src/moteur/carte-monde.ts ; chiffres : REGLES.monde.carteGrande.
import { REGLES } from '../../moteur/config';
import { cadreDe, type AFaireCarte, type IleArchipel, type StyleCarte } from '../../moteur/carte-monde';
import type { Lieu, Position } from '../../moteur/monde';

const IMG = import.meta.env?.BASE_URL ?? './';
const C = REGLES.monde.carteGrande;
const SVG = 'http://www.w3.org/2000/svg';
type Pts = readonly (readonly [number, number])[];

export interface CarteGrande {
  lieux: Record<string, Lieu>;
  /** L'île montrée et la place du joueur dessus (null : inconnue). */
  ile: string; joueur: Position | null;
  aFaire: AFaireCarte[]; caches: ReadonlySet<string>; guide: string | null;
  iles: IleArchipel[];
  style: StyleCarte;
  /** La vue montrée d'abord (un quai ouvre la carte sur l'archipel). */
  vue?: 'ile' | 'archipel';
  surStyle: () => StyleCarte; // le petit bouton : passe au style suivant, et le rend
  surAller: (id: string) => void; // « Y aller » : la flèche guide le joueur
  surVoyage: (lieu: string) => void; // une île ouverte de l'archipel
  surFermee?: (lieu: string) => void; // une île fermée de l'archipel, touchée : JARVIS dit pourquoi et quoi faire
  surFermer: () => void;
  /** L'Album de l'archipel (10/12/2026) : le pourcentage de chaque île (null : île fermée) et le total, sur la vue de l'archipel. */
  album?: { pourcent: Record<string, number | null>; fait: number; total: number; pagesFinies: number; pages: number };
  surAlbum?: (lieu?: string) => void;
}

const el = (nom: string, attrs: Record<string, string | number>, parent?: Element) => {
  const e = document.createElementNS(SVG, nom);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent?.append(e);
  return e;
};
const div = (classe: string, texte = '') => { const d = document.createElement('div'); d.className = classe; if (texte) d.textContent = texte; return d; };
const bouton = (classe: string, texte: string, label?: string) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; if (label) b.setAttribute('aria-label', label); return b; };
const points = (pts: Pts) => pts.map(([x, z]) => `${x.toFixed(1)},${z.toFixed(1)}`).join(' ');
const coteDe = (l: Lieu | undefined): Pts => l?.terrain?.contour ?? [];

// Une punaise posée sur le plan, à la place (x, z) du monde, en pourcentage du cadre.
function punaise(plan: HTMLElement, k: { x: number; z: number; l: number; p: number }, pos: Position, classe: string): HTMLElement {
  const d = div(`cg-punaise ${classe}`);
  d.style.left = `${((pos.x - k.x) / k.l) * 100}%`;
  d.style.top = `${((pos.z - k.z) / k.p) * 100}%`;
  plan.append(d);
  return d;
}

// ---------- L'île entière ----------
function vueIle(o: CarteGrande, fermer: () => void): HTMLElement {
  const lieu = o.lieux[o.ile], cote = coteDe(lieu), boite = div('cg-vue cg-vue-ile');
  const c0 = cote.length ? cadreDe(cote) : { x: -30, z: -30, l: 60, p: 60 }, m = Math.max(c0.l, c0.p) * 0.05;
  const k = { x: c0.x - m, z: c0.z - m, l: c0.l + 2 * m, p: c0.p + 2 * m };
  const plan = div('cg-plan');
  plan.style.aspectRatio = `${k.l} / ${k.p}`;
  // Une ville est tout en hauteur : le plan prend la largeur qui va avec sa hauteur, pour que les punaises tombent juste.
  if (lieu?.ville) plan.style.width = `min(100%, calc(46dvh * ${(k.l / k.p).toFixed(3)}))`;
  const s = el('svg', { viewBox: `${k.x} ${k.z} ${k.l} ${k.p}`, class: 'cg-dessin', 'aria-hidden': 'true' });
  if (cote.length) { el('polygon', { points: points(cote), class: 'cg-plage' }, s); el('polygon', { points: points(cote), class: 'cg-terre' }, s); }
  if (lieu?.ville) { // une ville (New York) : les pâtés de maisons sur l'asphalte, le grand parc, ses lacs, la diagonale
    const v = lieu.ville, rect = (r: { x1: number; x2: number; z1: number; z2: number }, fill: string) => el('rect', { x: r.x1, y: r.z1, width: r.x2 - r.x1, height: r.z2 - r.z1, fill, rx: 0.8 }, s);
    el('polygon', { points: points(cote), fill: '#59606d' }, s);
    for (const p of v.pates) rect(p, p.arene ? '#e0b23a' : p.square ? '#5f9a63' : '#cfc4b0');
    rect(v.parc, '#4f8a5b');
    for (const l of v.lacs) el('circle', { cx: l.x, cy: l.z, r: l.r, fill: '#3d8fb8' }, s);
    el('polyline', { points: points(v.diagonale as Pts), fill: 'none', stroke: '#e9dfc8', 'stroke-width': 3, 'stroke-linecap': 'round' }, s);
  }
  for (const chemin of lieu?.chemins ?? []) el('polyline', { points: points(chemin), class: 'cg-chemin' }, s);
  plan.append(s);
  const vus = (lieu?.objets ?? []).filter((b) => !b.trouvaille && !o.caches.has(b.id));
  const urgents = new Map(o.aFaire.map((a) => [a.id, a]));
  for (const b of vus) {
    if (b.interieur) { // une maison : sa pastille, son icône et son nom
      const p = punaise(plan, k, b, `cg-maison${urgents.has(b.id) ? ' cg-a-faire' : ''}`), ico = document.createElement('img'), nom = document.createElement('span');
      ico.src = `${IMG}ui/icones/${C.icones[b.interieur] ?? 'monde-panneau'}.webp`; ico.alt = '';
      ico.addEventListener('error', () => ico.remove());
      nom.textContent = (b.id === REGLES.tour.batiment ? REGLES.tour.court : b.nom).replace(/^Maison (du|de) /, '').replace(/ des lutteurs$/, '').replace(/^./, (x) => x.toUpperCase());
      p.append(ico, nom);
    } else if (b.id === REGLES.hall.piste.borne.id) { // la piste : le petit terminal du Hall d'accueil
      const p = punaise(plan, k, b, 'cg-maison'), ico = document.createElement('img'), nom = document.createElement('span');
      ico.src = `${IMG}ui/icones/monde-navette.webp`; ico.alt = '';
      ico.addEventListener('error', () => ico.remove());
      nom.textContent = b.nom;
      p.append(ico, nom);
    } else if ((b as { vers?: string }).vers) punaise(plan, k, b, 'cg-passage'); // un pont, un quai : la sortie de l'île
    else if (urgents.has(b.id)) punaise(plan, k, b.porte, 'cg-point cg-a-faire');
    else if (b.dialogue && !b.objet) punaise(plan, k, b, 'cg-perso');
  }
  const cible = o.guide ? vus.find((b) => b.id === o.guide) : null;
  if (cible) punaise(plan, k, cible.porte, 'cg-guide');
  if (o.joueur) punaise(plan, k, o.joueur, 'cg-moi');
  boite.append(plan);
  // La liste « À faire » : la plus urgente d'abord, avec son bouton « Y aller ».
  const liste = div('cg-liste');
  if (!o.aFaire.length) liste.append(div('cg-rien', lieu?.ville ? 'Rien d’urgent en ville : tout est à jour, Coach !' : 'Rien d’urgent sur cette île : tout est à jour, Coach !'));
  o.aFaire.slice(0, C.aFaire).forEach((a, i) => {
    const ligne = div(`cg-ligne${i === 0 ? ' cg-urgente' : ''}`), texte = div('cg-quoi'), nom = document.createElement('b'), raison = document.createElement('small');
    nom.textContent = a.nom; raison.textContent = i === 0 ? `Le plus urgent · ${a.raison}` : a.raison;
    texte.append(nom, raison);
    const aller = bouton('cg-aller', o.guide === a.id ? 'En route' : 'Y aller', `Y aller : ${a.nom}`);
    aller.dataset.aller = a.id;
    aller.addEventListener('click', () => { o.surAller(a.id); fermer(); });
    ligne.append(texte, aller);
    liste.append(ligne);
  });
  boite.append(liste);
  return boite;
}

// ---------- L'archipel ----------
function vueArchipel(o: CarteGrande, fermer: () => void, dire: (t: string) => void): HTMLElement {
  const boite = div('cg-vue cg-vue-archipel'), mer = div('cg-mer');
  const liens = el('svg', { viewBox: '-1.15 -1.15 2.3 2.3', class: 'cg-liens', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  const centre = o.iles.find((i) => i.lien === null) ?? { x: 0, y: 0 };
  for (const i of o.iles) {
    if (!i.lien) continue;
    // Un pont va tout droit ; le bateau et la navette font une courbe sur la mer.
    const mx = (centre.x + i.x) / 2 + (i.y - centre.y) * 0.14, my = (centre.y + i.y) / 2 - (i.x - centre.x) * 0.14;
    el('path', { d: i.lien === 'pont' ? `M${centre.x} ${centre.y} L${i.x} ${i.y}` : `M${centre.x} ${centre.y} Q${mx} ${my} ${i.x} ${i.y}`, class: `cg-lien cg-lien-${i.lien}${i.etat === 'fermee' ? ' cg-ferme' : ''}`, 'vector-effect': 'non-scaling-stroke' }, liens);
  }
  mer.append(liens);
  for (const i of o.iles) {
    const b = bouton(`cg-ile cg-${i.etat}${o.lieux[i.lieu]?.decor ? ` cg-decor-${o.lieux[i.lieu].decor}` : ''}`, '', `${i.nom}. ${i.pourquoi}`);
    b.dataset.ile = i.lieu;
    b.style.left = `${((i.x + 1.15) / 2.3) * 100}%`; b.style.top = `${((i.y + 1.15) / 2.3) * 100}%`; b.style.width = `${i.taille * 100}%`;
    const cote = coteDe(o.lieux[i.lieu]), k = cote.length ? cadreDe(cote) : { x: -1, z: -1, l: 2, p: 2 }, m = Math.max(k.l, k.p) * 0.08;
    const s = el('svg', { viewBox: `${k.x - m} ${k.z - m} ${k.l + 2 * m} ${k.p + 2 * m}`, 'aria-hidden': 'true' });
    if (cote.length) { el('polygon', { points: points(cote), class: 'cg-plage', 'vector-effect': 'non-scaling-stroke' }, s); el('polygon', { points: points(cote), class: 'cg-terre', 'vector-effect': 'non-scaling-stroke' }, s); }
    const nom = document.createElement('span'); nom.textContent = i.nom.replace(/^L’/, '');
    b.append(s, nom);
    const pct = o.album?.pourcent[i.lieu];
    if (pct !== null && pct !== undefined && i.etat !== 'fermee') b.append(div(`cg-pct${pct >= 100 ? ' cg-pct-fini' : ''}`, `${pct} %`));
    if (i.etat === 'fermee') b.append(div('cg-cadenas'));
    if (i.etat === 'ici') b.append(div('cg-moi'));
    b.addEventListener('click', () => { if (i.etat === 'ouverte') { o.surVoyage(i.lieu); fermer(); } else { dire(`${i.nom} : ${i.pourquoi}`); if (i.etat === 'fermee') o.surFermee?.(i.lieu); } });
    mer.append(b);
  }
  boite.append(mer);
  // L'Album de l'archipel : où en est le joueur, et le bouton pour l'ouvrir.
  if (o.album && o.surAlbum) {
    const a = o.album, bloc = div('cg-album'), ouvrir = bouton('cg-album-ouvrir', 'Ouvrir l’album');
    bloc.innerHTML = `<p><b>Album de l’archipel</b><span>${a.pagesFinies} page${a.pagesFinies > 1 ? 's' : ''} finie${a.pagesFinies > 1 ? 's' : ''} sur ${a.pages} · ${a.fait} vignette${a.fait > 1 ? 's' : ''} sur ${a.total}</span><span class="cn-barre"><i style="width:${Math.round((a.fait / Math.max(1, a.total)) * 100)}%"></i></span></p>`;
    ouvrir.dataset.album = '';
    ouvrir.addEventListener('click', () => o.surAlbum?.());
    bloc.append(ouvrir);
    boite.append(bloc);
  }
  return boite;
}

/** Construit la Carte en grand (un voile plein écran à poser sur le monde). */
export function carteGrande(o: CarteGrande): HTMLElement {
  let style = o.style, vue: 'ile' | 'archipel' = o.vue ?? 'ile';
  const voile = div('monde-voile cg-voile'), carte = div('cg');
  carte.setAttribute('role', 'dialog'); carte.setAttribute('aria-label', 'Carte');
  const fermer = () => o.surFermer();
  const haut = div('cg-haut'), titre = document.createElement('h2');
  const changer = bouton('cg-style', '', 'Changer le style de la carte'), croix = bouton('monde-croix', '✕', 'Fermer');
  croix.addEventListener('click', fermer);
  haut.append(titre, changer, croix);
  const corps = div('cg-corps'), mot = div('cg-mot');
  mot.setAttribute('role', 'status');
  const legende = div('cg-legende'), bascule = div('cg-bascule');
  const bIle = bouton('', 'Île'), bArchipel = bouton('', 'Archipel');
  bIle.dataset.vue = 'ile'; bArchipel.dataset.vue = 'archipel';
  bascule.append(bIle, bArchipel);
  carte.append(haut, corps, mot, legende, bascule);
  voile.append(carte);
  const dessiner = () => {
    carte.className = `cg cg-${style}`;
    changer.textContent = `Style : ${C.nomsStyles[style]}`;
    bascule.style.display = o.lieux[o.ile]?.ville ? 'none' : ''; // une ville n'est pas dans l'archipel : pas de vue d'ensemble
    titre.textContent = vue === 'ile' ? (o.lieux[o.ile]?.nom ?? 'Carte') : 'L’archipel';
    mot.textContent = '';
    corps.replaceChildren(vue === 'ile' ? vueIle(o, fermer) : vueArchipel(o, fermer, (t) => { mot.textContent = t; }));
    legende.innerHTML = `<span><i class="cg-l-moi"></i>Tu es ici</span>${vue === 'ile' ? '<span><i class="cg-l-faire"></i>À faire</span>' : '<span><i class="cg-l-cadenas"></i>Pas encore ouverte</span>'}`;
    bIle.setAttribute('aria-pressed', String(vue === 'ile')); bArchipel.setAttribute('aria-pressed', String(vue === 'archipel'));
  };
  changer.addEventListener('click', () => { style = o.surStyle(); dessiner(); });
  bIle.addEventListener('click', () => { vue = 'ile'; dessiner(); });
  bArchipel.addEventListener('click', () => { vue = 'archipel'; dessiner(); });
  dessiner();
  return voile;
}
