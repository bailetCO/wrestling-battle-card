// La maquette du Cercle de Poussière (combats 3D, lot 2 ; Corentin, 16/12/2026) : un combat éclair contre Malik sur la plage. La page
// relie les règles (src/moteur/duel-eclair.ts) à la scène (src/monde/scene-duel.ts) et tient l'écran : score, endurance, zones à
// toucher, suite à défendre, gestes, annonces. Construction : node outils/cercle-poussiere/construire.mjs → dist/ (artifact privé).
import { REGLES, avecGrade, trouverLutteur } from '../../src/moteur/config';
import { ACTIONS } from '../../src/moteur/clips-releves';
import { creerHasard } from '../../src/moteur/hasard';
import {
  anneau, atoutsDeCarte, auBord, avancer, bouger, couleurDe, dureeDefense, duelNeuf, feinter, gain, grandePrete, grandePrise, lus, marquer, NIVEAUX_DUEL, peutBouger, peutFeinter, reprendre,
  STYLES_DUEL, toleranceAttaque, toleranceDefense, toucher, ZONES, zoneEnduranceDuel, type Cible, type Echange, type EtatDuel, type Fait, type StyleDuel,
} from '../../src/moteur/duel-eclair';
import { lancerDuel } from '../../src/monde/scene-duel';
import { prechargerPrise } from '../../src/monde/scene-clip';

const D = REGLES.combat3d.duel;
const PRISE: Record<string, string> = { 'double-jambe': 'Double jambe', 'simple-jambe': 'Simple jambe', souleve: 'Soulevé', 'tour-de-hanche': 'Tour de hanche', 'bras-roule': 'Bras roulé' };
const NOM: Record<Cible, string> = { tete: 'Tête', bras: 'Bras', taille: 'Taille', jambes: 'Jambes', pression: 'Pousse !', pivot: 'Pivote !' };
const CIBLES: Cible[] = [...ZONES, 'pression', 'pivot'];
const VICTOIRES = ['victoire-bras', 'victoire-poings', 'victoire-appel', 'victoire-sol'], DEFAITES = ['defaite-genoux', 'defaite-dos', 'defaite-effondre'];
const id = <T extends HTMLElement = HTMLElement>(n: string) => document.getElementById(n) as T;
const page = id('page'), points = [id('points0'), id('points1')], temps = id('temps'), annonce = id('annonce'), aide = id('aide'), voile = id('voile'), souffles = [id('souffle0'), id('souffle1')], suite = id('suite');
const bTourner = id<HTMLButtonElement>('tourner'), bFeinter = id<HTMLButtonElement>('feinter'), bGrande = id<HTMLButtonElement>('grande');
const scene = lancerDuel(id('scene'));
type Etape = 'charge' | 'accueil' | 'depart' | 'garde' | 'signe' | 'defense' | 'prise' | 'fin';
const etape = (e: Etape) => { if (page.dataset.etape === e) return; page.dataset.etape = e; // En défense, sur un petit écran, l'image descend : la tête du joueur reste sous la suite.
  scene.marge(e === 'accueil' || e === 'fin' ? id('carte').offsetHeight - 20 : e === 'prise' ? 70 : e === 'defense' && page.clientHeight < 700 ? -120 : 0); };
const attendre = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

// Les cartes des deux lutteurs : « Mon lutteur » au départ, et la vraie carte de Malik, plus rare à chaque niveau.
const M = REGLES.monLutteur.depart, MOI = atoutsDeCarte({ enduranceMax: M.endurance, force: M.force, recuperation: M.recuperation });
const malik = (n: number) => ({ atouts: atoutsDeCarte(avecGrade(trouverLutteur(REGLES.malik.carte), NIVEAUX_DUEL[n].grade)), style: REGLES.cerveau.stylesMonde.personnages.malik as StyleDuel });
let graine = Date.now() % 2 ** 31, hasard = creerHasard(graine), niveau = 0, style: StyleDuel = 'technicien', partie = 0, premier = true;
let e: EtatDuel = duelNeuf(hasard, { niveau, style, atouts: MOI, adversaire: malik(0) });

// ---------- L'écran ----------
const boutons = Object.fromEntries(CIBLES.map((z) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'cp-zone'; b.setAttribute('aria-label', NOM[z]); b.innerHTML = `<i></i><u></u><span>${NOM[z]}</span>`;
  // Au premier contact du doigt (pas au relâché) : c'est une question de moment.
  b.addEventListener('pointerdown', (x) => { x.preventDefault(); viser(z); });
  b.addEventListener('keydown', (x) => { if ((x.key === 'Enter' || x.key === ' ') && !x.repeat) { x.preventDefault(); viser(z); } });
  id('zones').append(b);
  return [z, b];
})) as Record<Cible, HTMLButtonElement>;
let numero = 0;
/** Affiche une annonce et rend son numéro ; `taire` l'efface si une autre ne l'a pas déjà remplacée. `duree` : elle s'efface seule. */
const dire = (titre: string, sous = '', ton = '', duree = 0): number => {
  const n = ++numero;
  annonce.replaceChildren(); annonce.dataset.ton = ton; annonce.classList.remove('montre');
  if (!titre) return n;
  const a = document.createElement('strong'); a.textContent = titre; annonce.append(a);
  if (sous) { const b = document.createElement('em'); b.textContent = sous; annonce.append(b); }
  void annonce.offsetWidth; annonce.classList.add('montre');
  if (duree) setTimeout(() => taire(n), duree);
  return n;
};
const taire = (n: number) => { if (n === numero) dire(''); };
const afficherScore = () => points.forEach((p, i) => { const v = String(e.score.points[i]); if (p.textContent !== v) { p.textContent = v; p.classList.remove('gagne'); void p.offsetWidth; if (v !== '0') p.classList.add('gagne'); } });
const ecrire = (x: HTMLElement, t: string) => { if (x.textContent !== t) x.textContent = t; };
const afficherJauges = () => {
  const s = Math.ceil(e.temps), boite = temps.parentElement!;
  ecrire(temps, e.enOr ? 'Point en or' : `0:${String(s).padStart(2, '0')}`); boite.classList.toggle('presse', !e.enOr && s <= 10); boite.classList.toggle('or', e.enOr);
  souffles.forEach((x, i) => { const l = e.lutteurs[i], k = l.endurance / l.atouts.endurance; (x.firstElementChild as HTMLElement).style.transform = `scaleX(${k.toFixed(3)})`; x.dataset.zone = zoneEnduranceDuel(l); x.setAttribute('aria-valuenow', String(Math.round(k * 100))); });
  const a = e.lutteurs[0].ascendant, prete = grandePrete(e);
  (bGrande.firstElementChild as HTMLElement).style.transform = `scaleX(${(a / 100).toFixed(3)})`; bGrande.classList.toggle('prete', prete); bGrande.disabled = !prete || e.phase !== 'garde';
  bTourner.disabled = !peutBouger(e); bFeinter.disabled = !peutFeinter(e);
  bTourner.style.setProperty('--reste', `${(100 * e.bougerDans) / D.bougerS}%`); bFeinter.style.setProperty('--reste', `${(100 * e.feinterDans) / D.feinterS}%`);
  const bord = auBord(e); scene.cercle(1, page.dataset.etape === 'prise' ? 0 : Math.max(0, Math.abs(e.terrain) - 0.35) * 0.8 + (bord === null ? 0 : 0.5));
};
/** Les zones suivent le corps visé ; elles gardent au moins un doigt d'écart entre elles et restent dans l'écran. */
const placerZones = () => {
  const defense = e.phase === 'defense', P = scene.zones(defense ? 0 : 1), larg = page.clientWidth, haut = page.clientHeight, ECART = 62;
  const visee = defense ? e.defense!.cibles[e.defense!.rang] : e.ouverture?.cible, o = defense ? e.defense! : e.ouverture, tol = defense ? toleranceDefense(e) : toleranceAttaque(e);
  // La pression et le pivot ne se montrent que lorsqu'on peut les toucher, à la place de ce qu'ils couvrent.
  const montrees = CIBLES.filter((z) => (z === 'pression' || z === 'pivot' ? z === visee : !(visee === 'pivot') && !(visee === 'pression' && z === 'bras')));
  const xy = montrees.map((z) => ({ z, x: P[z].x, y: P[z].y, k: Math.min(1.25, Math.max(0.94, P[z].metre / 190)) })), n = xy.length;
  for (let t = 0; t < 12; t++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = xy[i], b = xy[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = ECART * Math.max(a.k, b.k) - d;
    if (m > 0) { const ux = d > 1 ? dx / d : 0, uy = d > 1 ? dy / d : 1; a.x -= ux * m * 0.5; a.y -= uy * m * 0.5; b.x += ux * m * 0.5; b.y += uy * m * 0.5; }
    for (const c of [a, b]) { c.x = Math.min(larg - 36, Math.max(36, c.x)); c.y = Math.min(haut - 130, Math.max(defense ? 172 : 136, c.y)); }
  }
  for (const z of CIBLES) boutons[z].hidden = !montrees.includes(z);
  for (const { z, x, y, k } of xy) {
    const b = boutons[z], ouverte = z === visee && !!o && o.age >= 0, u = b.children[1] as HTMLElement;
    b.style.transform = `translate(${Math.min(larg - 36, Math.max(36, x)).toFixed(1)}px, ${Math.min(haut - 130, Math.max(defense ? 172 : 136, y)).toFixed(1)}px) scale(${k.toFixed(3)})`;
    b.classList.toggle('ouverte', ouverte);
    if (ouverte) { b.dataset.couleur = couleurDe(o!, tol); const a = anneau(o!); u.style.opacity = String(a >= 1 ? Math.min(1, (2 - a) * 5) : Math.max(0, a)); u.style.transform = `scale(${a >= 1 ? 1 + (a - 1) * 1.5 : 1})`; } else { delete b.dataset.couleur; u.style.opacity = '0'; u.style.transform = 'scale(1)'; }
  }
};
/** La suite à défendre : ce qui est fait, ce qui vient. */
const montrerSuite = () => {
  const d = e.defense; if (!d) return;
  while (suite.children.length > d.cibles.length) suite.lastElementChild!.remove();
  d.cibles.forEach((z, i) => { const li = suite.children[i] as HTMLElement ?? suite.appendChild(document.createElement('li')); ecrire(li, NOM[z]); li.dataset.note = d.notes[i] ?? (i === d.rang ? 'la' : ''); });
};
const noms = [...id('noms').children] as HTMLElement[];
const placerNoms = () => scene.tetes().forEach((p, i) => { noms[i].style.transform = `translate(-50%, -100%) translate(${Math.min(page.clientWidth - 40, Math.max(40, p.x)).toFixed(1)}px, ${Math.max(60, p.y).toFixed(1)}px)`; });

// ---------- Ce que disent les règles ----------
const limite = D.dureeS * D.passivite.part;
/** Les passivités du joueur dans ce duel, et la raison de la dernière (la sienne ou celle de Malik). */
let passivites = 0, dernierePassivite: 'temps' | 'defenses' | null = null;
const FAITS: Record<Fait['type'], (f: Fait) => void> = {
  souffle: () => { dire('À bout de souffle', 'Reste en garde pour récupérer', 'rouge', 1100); souffles[0].classList.remove('vide'); void souffles[0].offsetWidth; souffles[0].classList.add('vide'); },
  feinte: () => { if (e.phase === 'garde') dire('Feinte !', 'La vraie zone arrive', 'bleu', 700); },
  compris: () => { /* dit avec le résultat de la prise */ },
  mord: () => dire('Il mord !', 'Profites-en', 'or', 900), pasMordu: () => dire('Pas mordu !', 'Il va attaquer', 'bleu', 900),
  bouge: () => { /* ça se voit */ }, annule: () => dire('Bien tourné !', 'Son attaque est annulée', 'or', 1000),
  signe: () => { const p = e.signe?.plan; dire(p?.grande ? 'Sa Grande Prise arrive !' : 'Malik attaque !', p?.cible === 'pression' ? 'Il veut te sortir : tourne, ou pivote' : peutBouger(e) ? 'Tourne maintenant, ou défends-toi' : 'Prépare ta défense', 'rouge'); },
  or: () => dire('Point en or !', 'Le premier qui marque gagne', 'or', 1600),
  grandePrete: (f) => { if (e.phase === 'garde') dire(f.qui === 0 ? 'Grande Prise prête !' : 'Malik prépare sa Grande Prise', '', f.qui === 0 ? 'or' : 'bleu', 1200); },
  attentionPassivite: (f) => { if (f.qui === 0) dire('Attaque !', `Passivité dans ${Math.round(limite * 0.3)} secondes`, 'rouge', 1500); },
  bord: (f) => { if (e.phase === 'garde') dire(f.qui === 0 ? 'Attention au bord !' : 'Il est au bord !', f.qui === 0 ? 'Tourne pour te recentrer' : 'Pousse-le dehors', f.qui === 0 ? 'rouge' : 'or', 1300); },
  passivite: (f) => { if (f.type === 'passivite') { if (f.qui === 0) passivites++; dernierePassivite = f.raison; afficherScore(); dire('Passivité', `${f.qui === 0 ? '1 point pour Malik' : '1 point pour toi'}. ${f.raison === 'temps' ? 'Trop de temps sans attaquer' : 'Trois attaques subies de suite'}`, f.qui === 0 ? 'bleu' : 'or', 2200); } },
};
const lireFaits = () => { const f = e.faits; e = lus(e); for (const x of f) FAITS[x.type](x); return f; };

// ---------- Le duel ----------
/** Un souffle de sable cache la coupe entre deux plans. */
const couper = async (faire: () => void) => { voile.classList.add('plein'); await attendre(190); faire(); await attendre(60); voile.classList.remove('plein'); };
/** Le temps que la caméra revienne derrière l'épaule, les zones ne se touchent pas. */
const arriver = () => { const n = partie; page.classList.add('arrive'); setTimeout(() => { if (n === partie) page.classList.remove('arrive'); }, 700); };
async function commencer() {
  const n = ++partie; // une revanche lancée pendant une scène : l'ancienne partie s'arrête là
  graine = (graine * 16807 + 11) % 2 ** 31; hasard = creerHasard(graine);
  e = duelNeuf(hasard, { niveau, style, atouts: MOI, adversaire: malik(niveau) }); passivites = 0; dernierePassivite = null; afficherScore(); etape('depart'); afficherJauges(); dire(''); scene.cercle(0); page.classList.remove('arrive');
  // Au tout premier duel, la caméra glisse derrière l'épaule ; à la revanche, un souffle de sable ramène les deux en garde.
  if (premier) { premier = false; scene.vue('epaule'); } else await couper(() => scene.garde(0, true));
  if (n !== partie) return;
  // Le cercle d'or se trace dans le sable, puis c'est parti.
  const t0 = performance.now(); dire('Prêts ?');
  await new Promise<void>((ok) => { const f = () => { const k = (performance.now() - t0) / 1200; scene.cercle(k); if (k < 1 && n === partie) requestAnimationFrame(f); else ok(); }; f(); });
  if (n !== partie) return;
  dire('Luttez !', '', 'or', 900); etape('garde');
}
/** La prise est partie (son fichier est lu) : le chrono ne tourne pas pendant qu'on l'attend. */
let partieEnScene = true;
/** Le doigt touche une zone : j'attaque, ou je valide une zone de ma défense. */
function viser(z: Cible) {
  const ou = page.dataset.etape;
  if ((ou !== 'garde' && ou !== 'defense') || page.classList.contains('arrive')) return;
  const avant = e, o = e.ouverture; e = toucher(e, z, hasard);
  if (e === avant) return;
  suivre(avant, o && o.cible === z ? 'ouverte' : 'fermee');
}
/** Met l'écran et la scène d'accord avec l'état, après un geste ou le temps qui passe. */
function suivre(avant: EtatDuel, touche: 'ouverte' | 'fermee' = 'fermee') {
  const faits = lireFaits();
  if (e.phase === 'fini' && avant.phase !== 'fini' && avant.phase !== 'scene') return void terminer(faits.some((f) => f.type === 'passivite'));
  if (e.phase === 'signe' && avant.phase !== 'signe') { etape('signe'); const p = e.signe!.plan.prise; scene.ralentir(p, 1, finDuDebut(p) * 0.4, e.signe!.duree); }
  if (e.phase === 'defense' && avant.phase !== 'defense') {
    const d = e.defense!, x = e.echange!; suite.replaceChildren(); etape('defense');
    dire(x.grande ? 'Sa Grande Prise !' : x.qualite === 'ratee' ? 'Il s’est raté !' : x.cible === 'pression' ? 'Pivote !' : 'Défends-toi !', x.qualite === 'ratee' ? 'Touche la zone pour le contrer' : x.cible === 'pression' ? 'Ou tu sors du cercle' : `${d.cibles.length} zone${d.cibles.length > 1 ? 's' : ''} à valider`, x.qualite === 'ratee' ? 'or' : 'rouge');
    scene.ralentir(x.prise, 1, finDuDebut(x.prise), dureeDefense(d), true);
  }
  if (e.phase === 'defense') montrerSuite();
  if (e.phase === 'garde' && avant.phase === 'signe') { etape('garde'); scene.tourner(); arriver(); } else if (e.phase === 'garde' && faits.some((f) => f.type === 'bouge')) { scene.tourner(); arriver(); }
  if (e.phase === 'scene' && avant.phase !== 'scene') jouerEchange(e.echange!, avant, touche, faits);
  afficherJauges();
}
/** Jusqu'où va le début commun d'une prise, avant que sa fin se décide (secondes du clip). */
const finDuDebut = (p: string) => (p === 'poussee-repousser' ? 1.25 : p === 'souleve' ? 0.55 : ACTIONS[p].branche * 0.95); // le soulevé : avant que les corps se croisent
/** Ce qu'on dit au départ d'une attaque, puis à l'impact. */
function annoncer(x: Echange, avant: EtatDuel, touche: 'ouverte' | 'fermee', faits: Fait[]): () => void {
  const moi = x.qui === 0, nom = PRISE[x.prise] ?? '', compris = faits.some((f) => f.type === 'compris');
  if (x.issue === 'vide') { dire('Dans le vide !', 'Il est emporté par son élan', 'or'); return () => {}; }
  if (moi) {
    if (x.grande) dire('Grande Prise !', nom, 'or');
    else if (x.cible === 'pression') dire('Pousse !', '', 'or');
    else if (x.qualite === 'parfaite') dire('Parfait !', nom, 'or');
    else if (x.qualite === 'doree') dire('Bien vu !', nom);
    else dire(faits.some((f) => f.type === 'feinte') ? 'C’était une feinte !' : touche === 'ouverte' ? 'Trop tôt !' : avant.derniere?.cible === x.cible && avant.derniere.depuis <= D.presqueS ? 'Trop tard !' : 'Zone fermée !', nom, 'rouge');
  } else if (x.qualite === 'ratee' && x.issue === 'bloque') dire('Il s’est raté !', nom, 'or');
  else { const r = x.issue; dire(r === 'contre' ? 'Contre !' : r === 'bloque' ? (x.recule === 0 ? 'Tu résistes !' : 'Bien défendu !') : r === 'pivot' ? 'Bien pivoté !' : r === 'sortie' ? 'Il te pousse dehors…' : 'Sa prise passe…', nom, r === 'contre' || r === 'bloque' || r === 'pivot' ? 'or' : 'bleu'); }
  return () => {
    const s = e.score; e = marquer(e); const g = gain(s, e.score); afficherScore();
    const pour = g && (g.qui === 0 ? 'or' : 'bleu'), plus = g && `+${g.points}`;
    if (x.issue === 'plaque') dire(plus!, moi ? 'Les deux épaules plaquées !' : 'Malik te plaque les deux épaules', pour!);
    else if (x.issue === 'passe') dire(plus!, moi ? (x.qualite === 'parfaite' && e.score.vainqueur === null ? 'Mis au sol. Fatigue-le pour le plaquer' : 'Mis au sol') : 'Malik te met au sol', pour!);
    else if (x.issue === 'contre') dire(plus!, moi ? ('Malik te contre') : 'Tu le contres !', pour!);
    else if (x.issue === 'sortie') dire(plus!, moi ? 'Sorti du cercle !' : 'Tu es sorti du cercle', pour!);
    else if (x.issue === 'pivot') dire('Pivot', 'Les places s’échangent');
    else if (x.issue === 'bloque') dire(moi ? 'Il t’a bloqué !' : 'Bloqué !', moi && compris ? 'Change de zone : il s’y attend' : x.recule === 0 ? (moi ? 'Tu recules vers le bord' : 'Mais tu recules vers le bord') : 'Il recule vers le bord');
  };
}
function jouerEchange(x: Echange, avant: EtatDuel, touche: 'ouverte' | 'fermee', faits: Fait[]) {
  const n = partie; partieEnScene = false; etape('prise'); const impact = annoncer(x, avant, touche, faits);
  void scene.jouer({ ...x.scene!, prise: x.prise === 'poussee-rotation' || x.prise === 'poussee-bras' ? undefined : x.prise, lanceur: x.qui }, { depart: () => { if (n === partie) partieEnScene = true; }, impact: () => { if (n === partie) impact(); }, dehors: x.issue === 'sortie' })
    .then(() => { if (n === partie) return finDEchange(x); });
}
async function finDEchange(x: Echange) {
  const n = partie; e = reprendre(e); const f = e.faits.map((y) => y.type); lireFaits();
  if (e.phase === 'fini') return terminer(f.includes('passivite'));
  // Encore debout, et à leur place : ils se remettent en garde sans coupure. Sinon, un souffle de sable.
  if ((x.issue === 'bloque' || x.issue === 'vide') && scene.loin(e.terrain) < 1.1) { scene.garde(e.terrain); arriver(); } else await couper(() => scene.garde(e.terrain, true));
  if (n !== partie) return;
  if (!f.includes('passivite') && !f.includes('or')) { const b = auBord(e); if (b === null) dire(''); else FAITS.bord({ type: 'bord', qui: b }); }
  etape('garde'); afficherJauges();
}
/** La fin du duel. `passif` : c'est une passivité qui l'a décidé (on le dit d'abord). */
async function terminer(passif = false) {
  afficherScore(); afficherJauges(); page.classList.remove('arrive');
  if (passif) { const p = partie; etape('prise'); await attendre(1500); if (p !== partie) return; }
  const n = ++partie, gagne = e.score.vainqueur === 0, liste = gagne ? VICTOIRES : DEFAITES, choix = liste[Math.floor(hasard() * liste.length)]; page.classList.remove('arrive');
  afficherScore(); etape('prise'); dire(gagne ? 'Victoire !' : 'Malik gagne', passif ? `Par passivité : ${dernierePassivite === 'temps' ? 'trop de temps sans attaquer' : 'trois attaques subies de suite'}` : e.score.raison === 'or' ? 'Au point en or' : e.score.raison === 'temps' ? 'Au temps' : `${Math.max(...e.score.points)} points`, gagne ? 'or' : 'bleu');
  await Promise.race([prechargerPrise(choix), attendre(1200)]); await couper(() => { if (n === partie) void scene.jouer({ action: choix, version: 'reussie', meneur: 0, de: 0 }); });
  await attendre(1900); if (n !== partie) return;
  const plusFort = gagne && niveau < NIVEAUX_DUEL.length - 1;
  if (plusFort) niveau++;
  carte(gagne ? 'Victoire' : 'Défaite', gagne ? (plusFort ? `Malik veut sa revanche. Cette fois, il est ${NIVEAUX_DUEL[niveau].nom.toLowerCase()}.` : 'Tu as battu le Malik le plus fort.') : conseil(), gagne && plusFort ? 'Suivant' : 'Revanche', `Toi ${e.score.points[0]} – ${e.score.points[1]} Malik`);
  etape('fin'); dire('');
}
/** Un conseil après une défaite, d'après ce qui a fait perdre des points. */
function conseil(): string {
  const perdus = e.echanges.filter((x) => x.evenement && (x.issue === 'contre' ? x.qui === 0 : x.qui === 1)), n = (f: (x: Echange) => boolean) => perdus.filter(f).length;
  if (passivites) return 'Tu as trop attendu. Attaque dès qu’une zone est dorée.';
  if (n((x) => x.issue === 'sortie')) return 'Tu es sorti du cercle. Près du bord, tourne avant qu’il attaque.';
  if (n((x) => x.qui === 0) >= 2) return 'Il t’a contré. Attends que la zone soit dorée avant de toucher.';
  if (n((x) => x.qui === 1) >= 2) return 'Ses attaques passent. Tourne pendant qu’il se prépare, ou défends zone par zone.';
  return 'Garde du souffle : attaque moins souvent, mais au bon moment.';
}
const groupe = <T>(boite: HTMLElement, choix: readonly { nom: string; valeur: T }[], actuel: () => T, choisir: (v: T) => void) => {
  const b = choix.map(({ nom, valeur }) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = nom; x.addEventListener('click', () => { choisir(valeur); montrer(); }); boite.append(x); return x; });
  const montrer = () => b.forEach((x, i) => x.setAttribute('aria-pressed', String(choix[i].valeur === actuel())));
  return montrer;
};
const montrerNiveaux = groupe(id('niveaux'), NIVEAUX_DUEL.map((N, i) => ({ nom: N.nom, valeur: i as number })), () => niveau, (i) => { niveau = i; if (page.dataset.etape === 'fin') { id('texte').textContent = `Malik ${NIVEAUX_DUEL[i].nom.toLowerCase()} t’attend.`; id('lancer').textContent = 'Revanche'; } });
const montrerStyles = groupe(id('styles'), STYLES_DUEL.map((s) => ({ nom: D.styles[s].nom, valeur: s })), () => style, (s) => { style = s; id('phrase').textContent = D.styles[s].phrase; });
const carte = (titre: string, texte: string, bouton: string, sur: string) => { id('titre').textContent = titre; id('texte').textContent = texte; id('lancer').textContent = bouton; id('sur').textContent = sur; id('phrase').textContent = D.styles[style].phrase; montrerNiveaux(); montrerStyles(); };
id('lancer').addEventListener('click', () => void commencer());
const regles = id<HTMLDialogElement>('regles');
id('ouvrir-regles').addEventListener('click', () => regles.showModal()); id('fermer-regles').addEventListener('click', () => regles.close());
/** Un geste du bas de l'écran : au premier contact du doigt, et au clavier. */
const gesteBas = (b: HTMLButtonElement, f: (x: EtatDuel) => EtatDuel) => {
  const faire = () => { const ou = page.dataset.etape; if (b.disabled || (ou !== 'garde' && ou !== 'signe')) return; const avant = e; e = f(e); if (e !== avant) suivre(avant); };
  b.addEventListener('pointerdown', (x) => { x.preventDefault(); faire(); }); b.addEventListener('keydown', (x) => { if ((x.key === 'Enter' || x.key === ' ') && !x.repeat) { x.preventDefault(); faire(); } });
};
gesteBas(bTourner, (x) => bouger(x, hasard)); gesteBas(bFeinter, (x) => feinter(x, hasard)); gesteBas(bGrande, (x) => grandePrise(x, hasard));

const conseiller = () => {
  const ou = page.dataset.etape, o = e.ouverture, l = e.lutteurs[0];
  ecrire(aide, ou !== 'garde' ? '' : zoneEnduranceDuel(l) === 'rouge' ? 'Souffle : reste en garde.' : e.echanges.filter((x) => x.qui === 0).length < 2 ? (o && couleurDe(o, toleranceAttaque(e)) === 'rouge' ? 'Attends qu’elle soit dorée…' : 'Touche la zone dorée.') : '');
};
let dernier = performance.now();
const tic = () => {
  requestAnimationFrame(tic);
  const m = performance.now(), dt = Math.min(0.1, (m - dernier) / 1000); dernier = m;
  const ou = page.dataset.etape;
  if (ou === 'accueil' || ou === 'depart') placerNoms();
  if (regles.open || (ou !== 'garde' && ou !== 'signe' && ou !== 'defense' && (ou !== 'prise' || !partieEnScene || e.phase !== 'scene'))) return;
  const avant = e; e = avancer(e, dt, hasard); suivre(avant); conseiller();
  if (e.phase === 'garde' || e.phase === 'defense') placerZones();
};
carte('Malik', `Un combat éclair : ${REGLES.combat3d.styles[D.style].victoirePoints} points ou ${D.dureeS} secondes.`, 'Défier', 'Lutte de plage · Île du Sable');
void scene.prets().then(async () => {
  scene.vue('cote'); etape('accueil'); scene.garde(0, true); scene.cercle(0); requestAnimationFrame(tic);
  // Les prises arrivent ensuite, une par une : la première part sans attendre.
  const suites = Object.values(D.prises).flatMap((p) => Object.values(p.scenes ?? {}).filter((s) => s).map((s) => s![0]));
  for (const a of new Set([...ZONES.flatMap((z) => D.zones[z]), ...suites, 'poussee-repousser', 'poussee-rotation', 'poussee-bras', ...VICTOIRES, ...DEFAITES])) await prechargerPrise(a);
});
// Pour les essais.
(window as unknown as { __duel?: object }).__duel = { scene, etat: () => e, mettre: (x: Partial<EtatDuel>) => { e = { ...e, ...x }; }, viser, tirer: (h: () => number) => { hasard = h; } };
