// Le plan de New York (Corentin, 25/12/2026) : la mini-carte de ville, plus large, et le grand plan qu'on ouvre en la
// touchant (toute la ville, ses quartiers en couleur, ses lieux ; pincer, glisser, + et −, « Me centrer »).
// Tout est dessiné au canevas, sans image nouvelle. Géométrie et repères : src/moteur/plan-ville.ts (testés) ; chiffres :
// REGLES.monde.newYork.plan et REGLES.monde.miniCarte.ville ; style : .pv dans or-email.css.
import { REGLES } from '../../moteur/config';
import { directionMiniCarte, type Lieu, type Position } from '../../moteur/monde';
import { auBord, bornerVue, cadreVille, disposerPlan, glisserVue, pincerVue, quartierDe, repereTouche, reperesVille, versEcran, vueCentree, vueEntiere, zoneDe, zoomerVue, zoomMin, type Disposition, type EcranPlan, type PointEcran, type Repere, type VuePlan } from '../../moteur/plan-ville';
import { CHAMPIONS_ARENES } from '../../moteur/tour';
import type { AFaireCarte } from '../../moteur/carte-monde';
import type { Ville } from '../../moteur/ville';

const P = REGLES.monde.newYork.plan, IMG = import.meta.env?.BASE_URL ?? './';
const POLICE = '"Roboto Condensed", "Arial Narrow", Arial, sans-serif';
type Joueur = Position & { angle?: number };

// ---------- Le dessin de la ville (la mini-carte et le grand plan) ----------
const hexa = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Une couleur mêlée à une autre (`t` : la part de la seconde). */
const meler = (a: string, b: string, t: number) => { const x = hexa(a), y = hexa(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(', ')})`; };
const TEINTES = new Map(P.zones.map((z) => [z.nom, { rue: meler(z.couleur, '#1b2338', 0.74), pate: meler(z.couleur, '#f4ecd8', 0.28), bati: meler(z.couleur, '#1b2338', 0.3), haut: meler(z.couleur, '#ffffff', 0.18) }]));

function peindreVille(g: CanvasRenderingContext2D, ville: Ville, v: VuePlan, e: EcranPlan) {
  const X = (x: number) => e.l / 2 + (x - v.x) * v.k, Y = (z: number) => e.h / 2 + (z - v.z) * v.k;
  const rect = (r: { x1: number; x2: number; z1: number; z2: number }) => g.fillRect(X(r.x1), Y(r.z1), (r.x2 - r.x1) * v.k, (r.z2 - r.z1) * v.k);
  const vu = (r: { x1: number; x2: number; z1: number; z2: number }) => X(r.x2) > 0 && X(r.x1) < e.l && Y(r.z2) > 0 && Y(r.z1) < e.h;
  const ligne = (pts: readonly (readonly [number, number])[]) => { g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z)))); };
  g.fillStyle = '#17567f'; g.fillRect(0, 0, e.l, e.h); // l'eau
  // Les ponts et les tunnels fermés : une amorce de route sur l'eau.
  g.lineCap = 'butt'; g.lineWidth = Math.max(2, 4 * v.k);
  for (const [liste, couleur] of [[ville.ponts, '#8fa3b8'], [ville.tunnels, '#3f6d8f']] as const) { g.strokeStyle = couleur; for (const s of liste) { ligne([[s.x - s.cote * 2, s.z], [s.x + s.cote * 16, s.z]]); g.stroke(); } }
  // La côte, puis les rues teintées de chaque quartier.
  ligne(ville.terrain.contour); g.closePath();
  g.strokeStyle = '#f0dba0'; g.lineWidth = Math.max(2, 1.6 * v.k); g.lineJoin = 'round'; g.stroke();
  g.save(); g.clip();
  for (const z of P.zones) { g.fillStyle = TEINTES.get(z.nom)!.rue; rect(z); }
  for (const p of ville.pates) {
    if (!vu(p)) continue;
    g.fillStyle = p.arene ? '#ffd766' : p.square ? '#6fb074' : TEINTES.get(zoneDe({ x: (p.x1 + p.x2) / 2, z: (p.z1 + p.z2) / 2 }).nom)!.pate;
    rect(p);
  }
  g.fillStyle = '#4f9a5b'; rect(ville.parc);
  g.fillStyle = '#3f9ac6';
  for (const l of ville.lacs) { g.beginPath(); g.arc(X(l.x), Y(l.z), l.r * v.k, 0, Math.PI * 2); g.fill(); }
  g.lineCap = 'round';
  g.strokeStyle = '#d9c998'; g.lineWidth = Math.max(1, 1.2 * v.k); for (const a of ville.allees) { ligne(a); g.stroke(); }
  g.strokeStyle = '#fff3d0'; g.lineWidth = Math.max(2, 3 * v.k); ligne(ville.diagonale); g.stroke(); // Broadway
  if (v.k >= P.batiments) for (const b of ville.immeubles) { // les immeubles, avec leur toit plus clair
    const r = { x1: b.x - b.l / 2, x2: b.x + b.l / 2, z1: b.z - b.p / 2, z2: b.z + b.p / 2 };
    if (!vu(r)) continue;
    const t = TEINTES.get(zoneDe(b).nom)!, d = Math.min(0.9, b.h / 30);
    g.fillStyle = b.arene ? '#a8741a' : t.bati; rect(r);
    g.fillStyle = b.arene ? '#e0a02c' : t.haut; rect({ x1: r.x1 + d, x2: r.x2 - d, z1: r.z1 + d, z2: r.z2 - d });
  }
  // Les limites des quartiers, en pointillés clairs.
  g.strokeStyle = 'rgba(255, 255, 255, .55)'; g.lineWidth = 1.2; g.setLineDash([5, 4]); g.lineCap = 'butt';
  for (const z of P.zones) { ligne([[z.x1, z.z2], [z.x2, z.z2]]); g.stroke(); if (z.x2 < 999) { ligne([[z.x2, z.z1], [z.x2, z.z2]]); g.stroke(); } }
  g.setLineDash([]);
  // Au nord : l'autoroute barrée, on ne va pas plus loin.
  const nord = Y(ville.barriere.z);
  if (nord > 0) { g.fillStyle = 'rgba(10, 18, 40, .62)'; g.fillRect(0, 0, e.l, nord); g.fillStyle = '#e5394a'; g.fillRect(0, nord - 2, e.l, 3); }
  g.restore();
}

// ---------- Les signes ----------
const images = new Map<string, HTMLImageElement>();
/** Une icône du jeu ; `pret` est appelé quand elle vient d'arriver (le plan se redessine). */
function imageDe(nom: string, pret: () => void): HTMLImageElement | null {
  let i = images.get(nom);
  if (!i) { i = new Image(); i.src = `${IMG}ui/icones/${nom}.webp`; images.set(nom, i); }
  if (i.complete) return i.naturalWidth ? i : null;
  i.addEventListener('load', pret, { once: true });
  return null;
}
function rond(g: CanvasRenderingContext2D, x: number, y: number, r: number, fond: string, bord: string, trait: number) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fond; g.fill(); g.strokeStyle = bord; g.lineWidth = trait; g.stroke();
}
function lettre(g: CanvasRenderingContext2D, t: string, x: number, y: number, taille: number, couleur: string) {
  g.font = `800 ${taille}px ${POLICE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = couleur; g.fillText(t, x, y + taille * 0.06);
}
function signe(g: CanvasRenderingContext2D, r: Repere, x: number, y: number, taille: number, pret: () => void) {
  const R = taille / 2 - 1;
  if (r.mission) { rond(g, x, y, R + 1, '#ffd34d', '#061127', 2); return lettre(g, '!', x, y, taille * 0.8, '#061127'); }
  if (r.type === 'metro') { rond(g, x, y, R, r.aFaire ? '#d9590f' : '#1f5fd0', '#ffffff', 2); return lettre(g, 'M', x, y, taille * 0.6, '#ffffff'); }
  rond(g, x, y, R, '#0a2250', r.aFaire ? '#ff9a2e' : r.type === 'arene' ? '#ffd766' : '#e8b64c', r.aFaire ? 3 : 2);
  const i = r.icone ? imageDe(r.icone, pret) : null, c = taille * 0.68;
  if (i) g.drawImage(i, x - c / 2, y - c / 2, c, c);
  else if (!r.icone) lettre(g, '!', x, y, taille * 0.6, '#ff9a2e');
}
const petitPoint = (g: CanvasRenderingContext2D, r: Repere, x: number, y: number) => rond(g, x, y, r.aFaire ? 4.5 : 3, r.aFaire ? '#ff9a2e' : r.type === 'perso' ? '#ffffff' : '#ffd766', '#061127', 1);
/** « Toi » : un rond blanc et la flèche orange qui montre où ton personnage regarde. */
function dessinerToi(g: CanvasRenderingContext2D, x: number, y: number, r: number, angle?: number) {
  g.strokeStyle = '#061127'; g.lineWidth = 1.8; g.lineJoin = 'round';
  if (angle !== undefined) {
    const d = directionMiniCarte(angle), pointe = r * 2.7, base = r * 0.6, large = r * 1.15;
    g.fillStyle = '#f2a33a'; g.beginPath(); g.moveTo(x + d.x * pointe, y + d.y * pointe);
    g.lineTo(x + d.x * base - d.y * large, y + d.y * base + d.x * large); g.lineTo(x + d.x * base + d.y * large, y + d.y * base - d.x * large); g.closePath(); g.fill(); g.stroke();
  }
  rond(g, x, y, r, '#ffffff', '#061127', 1.8);
}

/** La mini-carte d'une ville : plus large, plus loin, avec les arènes, le métro et les lieux ; « à faire » et la mission restent au bord. */
export function dessinerMiniVille(toile: HTMLCanvasElement, lieu: Lieu, joueur: Joueur, aFaire: ReadonlySet<string>, caches: ReadonlySet<string>, nuit: boolean, mission: string | null) {
  const g = toile.getContext('2d'), M = REGLES.monde.miniCarte.ville;
  if (!g || !lieu.ville) return;
  if (toile.width !== M.l * 2 || toile.height !== M.h * 2) { toile.width = M.l * 2; toile.height = M.h * 2; }
  const e = { l: M.l, h: M.h }, v = { x: joueur.x, z: joueur.z, k: M.h / 2 / M.metres }, rien = () => {};
  g.setTransform(2, 0, 0, 2, 0, 0);
  peindreVille(g, lieu.ville, v, e);
  if (nuit) { g.fillStyle = 'rgba(6, 14, 40, .3)'; g.fillRect(0, 0, e.l, e.h); }
  const poses: PointEcran[] = [], libre = (q: PointEcran) => !poses.some((p) => Math.hypot(p.x - q.x, p.y - q.y) < M.repere);
  const aMontrer = reperesVille(lieu, { caches, aFaire, mission }).filter((r) => r.rang <= 2);
  for (const r of aMontrer) {
    const fort = r.mission || r.aFaire, q0 = versEcran(v, e, r), q = r.type === 'metro' && !libre(q0) ? { x: q0.x + M.repere, y: q0.y } : q0, b = fort ? auBord(q, e, M.repere / 2 + 2) : { ...q, bord: false };
    if (!fort && (q.x < 0 || q.y < 0 || q.x > e.l || q.y > e.h)) continue;
    if (!r.mission && !libre(b)) continue; // un signe à la place d'un autre : le plus important est déjà posé
    poses.push(b);
    if (b.bord && !r.mission) petitPoint(g, r, b.x, b.y); else signe(g, r, b.x, b.y, r.mission ? M.repere + 3 : M.repere, rien);
  }
  dessinerToi(g, e.l / 2, e.h / 2, 5, joueur.angle);
}

// ---------- Le grand plan ----------
export interface PlanVille {
  lieu: Lieu; joueur: Joueur | null;
  aFaire: AFaireCarte[]; caches: ReadonlySet<string>;
  /** La mission en cours : son titre, son but, et l'élément de la ville qui y mène (null : elle est ailleurs). */
  mission: { titre: string; but: string; id: string | null } | null;
  /** « Y aller » (null : le joueur n'est pas dans la rue, la flèche ne peut pas le guider). */
  surAller: ((id: string) => void) | null;
  /** Où la flèche guide déjà le joueur. */
  guide: string | null;
  surFermer: () => void;
}
const noeud = <K extends keyof HTMLElementTagNameMap>(nom: K, classe: string, texte = ''): HTMLElementTagNameMap[K] => { const d = document.createElement(nom); d.className = classe; if (texte) d.textContent = texte; return d; };
const bouton = (classe: string, texte: string, faire: () => void, label?: string) => { const b = noeud('button', classe, texte); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.addEventListener('click', faire); return b; };

/** Le grand plan de la ville : un voile plein écran à poser sur le monde (le monde est figé par l'appelant). */
export function planVille(o: PlanVille): HTMLElement {
  const ville = o.lieu.ville!, cadre = cadreVille(ville), voile = noeud('div', 'monde-voile pv-voile'), plan = noeud('div', 'pv');
  plan.setAttribute('role', 'dialog'); plan.setAttribute('aria-label', `Plan de ${o.lieu.nom}`);
  const reperes = reperesVille(o.lieu, { caches: o.caches, aFaire: new Set(o.aFaire.map((a) => a.id)), mission: o.mission?.id ?? null });
  const ici = o.joueur ? quartierDe(o.joueur) : null;

  // L'en-tête : la ville, le quartier où l'on est, la croix.
  const haut = noeud('div', 'pv-haut'), titre = noeud('h2', '', o.lieu.nom);
  if (ici) titre.append(noeud('small', '', `Tu es ici : ${ici}`));
  haut.append(titre, bouton('monde-croix', '✕', o.surFermer, 'Fermer le plan'));

  // La carte.
  const zone = noeud('div', 'pv-carte'), toile = noeud('canvas', '');
  toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', `Plan de ${o.lieu.nom} : ${P.zones.map((z) => z.nom).join(', ')}`);
  zone.append(toile);
  let e: EcranPlan = { l: 0, h: 0 }, v: VuePlan | null = null, d: Disposition = { reperes: [], noms: [] }, image = 0, choisi: Repere | null = null;
  const g = toile.getContext('2d')!;
  const police = (genre: 'quartier' | 'lieu') => `800 ${P.tailles[genre]}px ${POLICE}`;
  const largeurs = new Map<string, number>();
  const largeur = (t: string, genre: 'quartier' | 'lieu') => { const c = `${genre}${t}`; let l = largeurs.get(c); if (l === undefined) { g.font = police(genre); l = g.measureText(t).width; largeurs.set(c, l); } return l; };
  const dessiner = () => {
    image = 0;
    if (!v || !e.l || !toile.isConnected) return;
    const r = Math.min(3, window.devicePixelRatio || 1);
    g.setTransform(r, 0, 0, r, 0, 0);
    peindreVille(g, ville, v, e);
    d = disposerPlan(ville, reperes, v, e, cadre, largeur, o.joueur);
    for (const p of d.reperes) if (p.point) petitPoint(g, p.repere, p.x, p.y);
    for (const p of [...d.reperes].reverse()) if (!p.point) signe(g, p.repere, p.x, p.y, P.icone, demander);
    for (const n of d.noms) {
      const quartier = n.genre === 'quartier';
      g.fillStyle = quartier ? 'rgba(8, 25, 58, .9)' : 'rgba(8, 25, 58, .82)'; g.strokeStyle = n.couleur ?? 'transparent'; g.lineWidth = 2;
      const boite = [n.x - n.l / 2 + 1, n.y - n.h / 2 + 1, n.l - 2, n.h - 2] as const;
      g.beginPath(); if (g.roundRect) g.roundRect(...boite, 6); else g.rect(...boite); g.fill(); if (quartier) g.stroke();
      g.font = police(n.genre); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = n.couleur ? meler(n.couleur, '#ffffff', 0.45) : '#ffffff'; g.fillText(n.texte, n.x, n.y + 1);
    }
    const c = choisi && d.reperes.find((p) => p.repere.id === choisi!.id);
    if (c) { g.beginPath(); g.arc(c.x, c.y, P.icone / 2 + 4, 0, Math.PI * 2); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke(); }
    if (o.joueur) { const q = versEcran(v, e, o.joueur); dessinerToi(g, q.x, q.y, 6.5, o.joueur.angle); }
    moins.disabled = v.k <= zoomMin(e, cadre) * 1.001; plus.disabled = v.k >= P.zoomMax * 0.999;
  };
  const demander = () => { if (!image) image = requestAnimationFrame(dessiner); };
  const regarder = (n: VuePlan) => { v = n; demander(); };

  // Les doigts : un pour glisser, deux pour pincer ; un appui bref choisit un lieu.
  const doigts = new Map<number, PointEcran>();
  let parcouru = 0;
  const point = (ev: PointerEvent | WheelEvent): PointEcran => { const r = toile.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  toile.addEventListener('pointerdown', (ev) => { ev.preventDefault(); toile.setPointerCapture(ev.pointerId); if (!doigts.size) parcouru = 0; doigts.set(ev.pointerId, point(ev)); if (doigts.size > 1) parcouru = Infinity; });
  toile.addEventListener('pointermove', (ev) => {
    const a = doigts.get(ev.pointerId);
    if (!a || !v) return;
    const b = point(ev), autre = [...doigts].find(([id]) => id !== ev.pointerId)?.[1];
    parcouru += Math.hypot(b.x - a.x, b.y - a.y);
    doigts.set(ev.pointerId, b);
    if (autre) regarder(pincerVue(v, [a, autre], [b, autre], e, cadre));
    else if (parcouru > 6) regarder(glisserVue(v, b.x - a.x, b.y - a.y, e, cadre));
  });
  const lacher = (ev: PointerEvent) => { if (doigts.delete(ev.pointerId) && ev.type === 'pointerup' && parcouru <= 6) choisir(repereTouche(d, point(ev))); };
  toile.addEventListener('pointerup', lacher); toile.addEventListener('pointercancel', lacher);
  toile.addEventListener('wheel', (ev) => { ev.preventDefault(); if (v) regarder(zoomerVue(v, Math.exp(-ev.deltaY / 400), point(ev), e, cadre)); }, { passive: false });

  // Les boutons.
  const outils = noeud('div', 'pv-outils'), zoomer = (f: number) => () => { if (v) regarder(zoomerVue(v, f, { x: e.l / 2, y: e.h / 2 }, e, cadre)); };
  const moins = bouton('pv-zoom', '−', zoomer(1 / P.pas), 'Dézoomer'), plus = bouton('pv-zoom', '+', zoomer(P.pas), 'Zoomer');
  outils.append(moins, plus);
  if (o.joueur) outils.append(bouton('pv-moi', 'Me centrer', () => regarder(vueCentree(o.joueur!, e, cadre))));
  const liste = noeud('div', 'pv-liste'); liste.hidden = true;
  const bFaire = bouton('pv-faire', `À faire · ${o.aFaire.length}`, () => { liste.hidden = !liste.hidden; bFaire.setAttribute('aria-expanded', String(!liste.hidden)); });
  bFaire.setAttribute('aria-expanded', 'false');
  if (o.aFaire.length) outils.append(bFaire);

  // La fiche du bas : la mission en cours, ou le lieu touché ; la liste « À faire » se déplie au-dessus.
  const ligne = (dessus: string, nom: string, dessous: string, id: string | null) => {
    const l = noeud('div', 'pv-ligne'), t = noeud('div', 'pv-quoi');
    t.append(noeud('small', 'pv-dessus', dessus), noeud('b', '', nom)); if (dessous) t.append(noeud('span', '', dessous));
    l.append(t);
    if (id && o.surAller) l.append(bouton('pv-aller', o.guide === id ? 'En route' : 'Y aller', () => { o.surAller!(id); o.surFermer(); }, `Y aller : ${nom}`));
    return l;
  };
  const fiche = noeud('div', 'pv-fiche'); fiche.setAttribute('role', 'status');
  // Une arène : la flèche mène à son champion, qui attend devant.
  const cibleDe = (r: Repere) => (r.type === 'arene' ? CHAMPIONS_ARENES.find((c) => c.arene === r.id && !o.caches.has(c.id))?.id ?? null : r.id);
  const choisir = (r: Repere | null) => {
    choisi = r;
    const raison = r && o.aFaire.find((a) => a.id === r.id)?.raison;
    if (r) fiche.replaceChildren(ligne(zoneDe(r).nom, r.nom, raison ?? (r.mission ? o.mission!.titre : ''), cibleDe(r)));
    else if (o.mission) fiche.replaceChildren(ligne('Mission en cours', o.mission.titre, o.mission.but, o.mission.id));
    else fiche.replaceChildren(ligne(o.lieu.nom, 'Touche un signe du plan', 'Son nom et son quartier s’affichent ici.', null));
    demander();
  };
  for (const a of o.aFaire) { const r = reperes.find((x) => x.id === a.id); liste.append(ligne(r ? zoneDe(r).nom : o.lieu.nom, r?.nom ?? a.nom, a.raison, a.id)); }
  const legende = noeud('div', 'pv-legende');
  for (const [c, t] of [['moi', 'Toi'], ['mission', 'Mission'], ['faire', 'À faire'], ['arene', 'Arène'], ['metro', 'Métro'], ['lieu', 'Lieu']]) { const s = noeud('span', ''); s.append(noeud('i', `pv-l-${c}`, c === 'mission' ? '!' : c === 'metro' ? 'M' : ''), t); legende.append(s); }

  const bas = noeud('div', 'pv-bas');
  bas.append(liste, outils, fiche, legende);
  plan.append(haut, zone, bas); voile.append(plan);
  choisir(null);
  // La taille de la carte : suivie tant que le plan est à l'écran ; il s'arrête tout seul quand le plan est retiré.
  const taille = new ResizeObserver(() => {
    if (!voile.isConnected) { taille.disconnect(); cancelAnimationFrame(image); return; }
    const l = zone.clientWidth, h = zone.clientHeight, r = Math.min(3, window.devicePixelRatio || 1);
    if (!l || !h || (l === e.l && h === e.h)) return;
    const entiere = !v || v.k <= zoomMin(e, cadre) * 1.001;
    e = { l, h };
    toile.width = Math.round(l * r); toile.height = Math.round(h * r);
    v = entiere ? vueEntiere(e, cadre) : bornerVue(v!, e, cadre);
    cancelAnimationFrame(image); dessiner(); // tout de suite : changer la taille efface le canevas
  });
  taille.observe(zone);
  document.fonts?.load(police('quartier')).then(() => { largeurs.clear(); demander(); }).catch(() => {});
  return voile;
}
