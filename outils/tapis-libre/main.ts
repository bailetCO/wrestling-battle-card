// La maquette du Tapis Libre (combats 3D, lot 5 ; Corentin, 17/12/2026) : la lutte libre en déplacement libre, contre l'ordinateur,
// téléphone à l'horizontale. La page relie les règles (src/moteur/tapis-libre.ts) à la scène (src/monde/scene-tapis-libre.ts) et
// tient l'écran : score, endurance, équilibre, joystick, boutons, annonces. Construction : node outils/tapis-libre/construire.mjs
// → dist/ (artifact privé). Clavier (ordinateur) : flèches pour bouger ; K double jambe, J simple jambe, L projection, U sprawl,
// I bloquer, O feinte, P claquer la tête ; au sol : K le geste principal, U la défense.
import { REGLES } from '../../src/moteur/config';
import { creerHasard } from '../../src/moteur/hasard';
import { PROJECTIONS, avancer, grandePrete, peutLancer, tapisNeuf, zoneEndurance, type Commande, type EtatTapis, type Evenement, type Qui } from '../../src/moteur/tapis-libre';
import { commandeIA, elanIA, memoireIA, NIVEAUX_TAPIS, type MemoireIA } from '../../src/moteur/tapis-libre-ia';
import { lancerTapisLibre } from '../../src/monde/scene-tapis-libre';

const C = REGLES.combat3d.tapisLibre, PAS = 1 / 60;
const id = <T extends HTMLElement = HTMLElement>(n: string) => document.getElementById(n) as T;
const page = id('page'), annonce = id('annonce'), aide = id('aide'), points = [id('points0'), id('points1')], temps = id('temps'), periode = id('periode');
const souffles = [id('souffle0'), id('souffle1')], tetes = [id('tete0'), id('tete1')], alerte = id('alerte');
const scene = lancerTapisLibre(id('scene'));
type Etape = 'charge' | 'accueil' | 'depart' | 'combat' | 'fin';
const etape = (x: Etape) => { page.dataset.etape = x; };

let niveau = 0, graine = Date.now() % 2 ** 31, hasard = creerHasard(graine);
let e: EtatTapis = tapisNeuf({ elan: [1, elanIA(niveau)] }), memoire: MemoireIA = memoireIA(hasard, niveau);
let prise = 0, demande: string | null = null, enPause = false, partie = 0;
const essai = { ia: true }; // pour les essais : l'ordinateur peut être mis au repos

// ---------- Les annonces ----------
let numero = 0;
const dire = (titre: string, sous = '', ton = '', duree = 1500) => {
  const n = ++numero;
  annonce.replaceChildren(); annonce.dataset.ton = ton; annonce.classList.remove('montre');
  if (!titre) return;
  const a = document.createElement('strong'); a.textContent = titre; annonce.append(a);
  if (sous) { const b = document.createElement('em'); b.textContent = sous; annonce.append(b); }
  void annonce.offsetWidth; annonce.classList.add('montre');
  if (duree) setTimeout(() => { if (n === numero) dire(''); }, duree);
};
const FINS: Record<string, string> = { ecart: '10 points d’écart', tombe: 'Par tombé', temps: 'Aux points', criteres: 'À égalité : la plus grosse prise, puis le dernier point', or: 'Au point en or' };
function raconter(ev: Evenement[]) {
  for (const x of ev) {
    if (x.type === 'scene') dire(x.texte ?? '', '', x.qui === 0 ? 'or' : 'bleu', 1300);
    else if (x.type === 'points') dire(`+${x.n} ${x.texte}`, x.qui === 0 ? 'Pour toi' : 'Pour lui', x.qui === 0 ? 'or' : 'bleu', 1900);
    else if (x.type === 'annonce') dire(x.texte ?? '', x.sous ?? '', x.ton ?? '', 1500);
    else if (x.type === 'centre') dire('Au centre', '', '', 900);
    else if (x.type === 'fin') finir(x.qui!, x.texte ?? '');
  }
}

// ---------- Le joystick et les boutons ----------
const manche = id('manche'), socle = id('socle'), pouce = id('pouce'), baton = { x: 0, y: 0, doigt: -1, ox: 0, oy: 0 }, RAYON = 46;
// Téléphone debout : la page est couchée d'un quart de tour (on joue toujours à l'horizontale, même si l'application ne tourne pas).
let couche = false;
function orienter() {
  const L = document.body.clientWidth, H = document.body.clientHeight;
  couche = L < H && L <= 600; document.documentElement.classList.toggle('couche', couche);
  page.style.width = couche ? `${H}px` : ''; page.style.height = couche ? `${L}px` : ''; page.style.transform = couche ? `translateX(${L}px) rotate(90deg)` : '';
}
addEventListener('resize', orienter); orienter();
/** Le doigt, dans le repère de la page (couchée ou non). */
const lieu = (x: PointerEvent) => { const b = document.body.getBoundingClientRect(); return couche ? { x: x.clientY - b.top, y: document.body.clientWidth - (x.clientX - b.left) } : { x: x.clientX - b.left, y: x.clientY - b.top }; };
const poserSocle = (x: number, y: number) => { socle.style.left = `${x - manche.offsetLeft - 56}px`; socle.style.bottom = 'auto'; socle.style.top = `${y - manche.offsetTop - 56}px`; };
manche.addEventListener('pointerdown', (x) => { if (baton.doigt !== -1) return; x.preventDefault(); const p = lieu(x); baton.doigt = x.pointerId; baton.ox = p.x; baton.oy = p.y; baton.x = baton.y = 0; manche.setPointerCapture(x.pointerId); poserSocle(p.x, p.y); socle.classList.add('tenu'); });
manche.addEventListener('pointermove', (x) => {
  if (x.pointerId !== baton.doigt) return;
  const p = lieu(x); let dx = p.x - baton.ox, dy = p.y - baton.oy; const d = Math.hypot(dx, dy);
  if (d > RAYON) { dx *= RAYON / d; dy *= RAYON / d; }
  baton.x = dx / RAYON; baton.y = -dy / RAYON; pouce.style.transform = `translate(${dx}px, ${dy}px)`;
});
const lacher = (x: PointerEvent) => { if (x.pointerId !== baton.doigt) return; baton.doigt = -1; baton.x = baton.y = 0; pouce.style.transform = ''; socle.classList.remove('tenu'); socle.style.left = socle.style.top = socle.style.bottom = ''; };
manche.addEventListener('pointerup', lacher); manche.addEventListener('pointercancel', lacher);
const touches = new Set<string>();
const CLAVIER: Record<string, string> = { k: 'double-jambe', j: 'simple-jambe', l: 'projection', u: 'sprawl', i: 'post', o: 'feinte', p: 'snap' };
addEventListener('keydown', (x) => {
  if (x.repeat) return; const t = x.key.length === 1 ? x.key.toLowerCase() : x.key; touches.add(t);
  if (page.dataset.etape !== 'combat') return;
  if (e.phase === 'sol') { if (t === 'k') demander(solAttaque()); else if (t === 'u') demander(solDefense()); } else if (CLAVIER[t]) demander(CLAVIER[t]);
});
addEventListener('keyup', (x) => { touches.delete(x.key.length === 1 ? x.key.toLowerCase() : x.key); });
const direction = (): { x: number; y: number } => {
  let x = baton.x, y = baton.y;
  if (touches.has('ArrowLeft')) x -= 1; if (touches.has('ArrowRight')) x += 1; if (touches.has('ArrowUp')) y += 1; if (touches.has('ArrowDown')) y -= 1;
  const n = Math.hypot(x, y); return n > 1 ? { x: x / n, y: y / n } : { x, y };
};
/** Le geste voulu par un bouton : « projection » devient la projection choisie. */
const vrai = (g: string) => (g === 'projection' ? PROJECTIONS[prise] : g);
const demander = (g: string) => { if (page.dataset.etape === 'combat' && !enPause) demande = vrai(g); };
const gestes = [...document.querySelectorAll<HTMLButtonElement>('#gestes .tl-geste')], bProjection = id<HTMLButtonElement>('projection');
// Au premier contact du doigt (pas au relâché) : c'est une question de moment.
for (const b of gestes) b.addEventListener('pointerdown', (x) => { x.preventDefault(); demander(b.dataset.geste!); });
const bSolAttaque = id<HTMLButtonElement>('sol-attaque'), bSolDefense = id<HTMLButtonElement>('sol-defense'), elanSol = id('elan-sol');
const solAttaque = () => (e.sol?.dessus === 0 ? 'retourner' : 'relever'), solDefense = () => (e.sol?.dessus === 0 ? 'tenir' : 'bloquer');
bSolAttaque.addEventListener('pointerdown', (x) => { x.preventDefault(); demander(solAttaque()); });
bSolDefense.addEventListener('pointerdown', (x) => { x.preventDefault(); demander(solDefense()); });
const nomPrise = id('nom-prise');
const choisirPrise = (n: number) => { prise = (n + PROJECTIONS.length) % PROJECTIONS.length; nomPrise.textContent = C.attaques[PROJECTIONS[prise]].nom; };
id('choix-prise').addEventListener('click', () => choisirPrise(prise + 1));

// ---------- L'écran ----------
const ecrire = (x: HTMLElement, t: string) => { if (x.textContent !== t) x.textContent = t; };
const barre = (x: HTMLElement, part: number) => { (x.firstElementChild as HTMLElement).style.transform = `scaleX(${Math.max(0, Math.min(1, part))})`; };
/** L'élan d'un geste au-dessus d'une tête (ou au sol) : la barre se remplit ; sa fin dorée est le moment du contre. */
function elan(x: HTMLElement, g: { age: number; duree: number } | null | undefined, orPart: number) {
  x.classList.toggle('montre', !!g); if (!g) { x.classList.remove('dore'); return false; }
  const part = g.age / g.duree; x.style.setProperty('--or', `${orPart * 100}%`); barre(x, part);
  const dore = part >= 1 - orPart; x.classList.toggle('dore', dore); return dore;
}
function afficher() {
  points.forEach((p, i) => { const v = String(e.score[i]); if (p.textContent !== v) { p.textContent = v; p.classList.remove('gagne'); void p.offsetWidth; if (v !== '0') p.classList.add('gagne'); } });
  const s = Math.ceil(e.temps), boite = temps.parentElement!;
  ecrire(temps, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); ecrire(periode, e.orPoint ? 'Point en or' : e.periode === 1 ? '1re période' : '2e période');
  boite.classList.toggle('presse', s <= 10 && !e.orPoint); boite.classList.toggle('or', e.orPoint);
  souffles.forEach((x, i) => { barre(x, e.l[i].endurance / C.endurance.max); x.dataset.zone = zoneEndurance(e.l[i].endurance); x.setAttribute('aria-valuenow', String(Math.round(e.l[i].endurance))); });
  page.dataset.mode = e.phase === 'sol' ? 'sol' : e.phase === 'scene' || e.phase === 'pause' ? 'scene' : 'debout';
  // Au-dessus des têtes : l'équilibre, et l'élan des attaques.
  const lieux = scene.tetes();
  let menace = false, dore = false, famille = '';
  tetes.forEach((x, i) => {
    const l = e.l[i], p = lieux[i]; x.style.transform = `translate(${p.x.toFixed(1)}px, ${Math.max(58, p.y - 30).toFixed(1)}px)`;
    barre(x.querySelector<HTMLElement>('.tl-equilibre')!, l.equilibre / C.equilibre.max); x.classList.toggle('bas', l.equilibre < C.malus.equilibreBas);
    const g = e.phase === 'debout' && l.geste && C.attaques[l.geste.id] ? l.geste : null, d = elan(x.querySelector<HTMLElement>('.tl-elan')!, g, C.defense.orPart);
    if (i === 1 && g) { menace = true; dore = d; famille = l.geste!.grande ? 'grande' : C.attaques[g.id].famille; }
  });
  // Il attaque : l'écran rougit, et le bon bouton de défense appelle (au niveau 1, pour apprendre ; ensuite, il faut lire son geste).
  const gSol = e.phase === 'sol' ? e.sol!.geste : null, menaceSol = !!gSol && gSol.qui === 1, doreSol = elan(elanSol, gSol, C.sol.orPart);
  page.classList.toggle('menace', menace || menaceSol);
  ecrire(alerte, menace ? (famille === 'grande' ? 'Grande Prise !' : niveau === 0 ? (famille === 'jambes' ? 'Jambes !' : 'Projection !') : '!') : '');
  for (const b of gestes) {
    const g = b.dataset.geste!; b.disabled = !peutLancer(e, 0, vrai(g));
    const bon = menace && niveau === 0 && ((famille === 'jambes' && g === 'sprawl') || (famille === 'projection' && g === 'post'));
    b.classList.toggle('appel', bon); b.classList.toggle('dore', bon && dore);
  }
  const moi = e.l[0], prete = grandePrete(moi);
  bProjection.style.setProperty('--grande', `${(moi.grande / C.grande.max) * 100}%`); bProjection.classList.toggle('prete', prete);
  ecrire(bProjection.querySelector('span')!, prete ? 'Grande Prise' : 'Projection');
  if (e.phase === 'sol') {
    const dessus = e.sol!.dessus === 0;
    ecrire(bSolAttaque.querySelector('span')!, dessus ? 'Retourner' : 'Se relever'); ecrire(bSolDefense.querySelector('span')!, dessus ? 'Tenir' : 'Bloquer');
    bSolAttaque.disabled = !peutLancer(e, 0, solAttaque()); bSolDefense.disabled = !peutLancer(e, 0, solDefense());
    bSolDefense.classList.toggle('appel', menaceSol && !bSolDefense.disabled); bSolDefense.classList.toggle('dore', menaceSol && doreSol);
    ecrire(aide, menaceSol ? (dessus ? 'Il se relève : tiens-le au doré !' : 'Il te retourne : bloque au doré !') : dessus ? 'Tu es dessus : retourne-le' : 'Tu es dessous : relève-toi');
  } else if (e.phase === 'debout') {
    ecrire(aide, moi.fige > 0 ? '' : moi.averti ? 'Passivité : attaque !' : moi.bonus > 0 ? 'Il a mordu : attaque !' : prete ? 'Grande Prise prête : approche-toi' : '');
  } else ecrire(aide, '');
}

// ---------- Le combat ----------
function commandeJoueur(): Commande {
  const d = direction(), av = scene.avant(), dr = { x: -av.z, z: av.x };
  const c: Commande = { x: dr.x * d.x + av.x * d.y, z: dr.z * d.x + av.z * d.y, geste: demande };
  demande = null; return c;
}
let reste = 0, dernier = performance.now();
function image() {
  requestAnimationFrame(image);
  const maintenant = performance.now(), dt = Math.min(0.1, (maintenant - dernier) / 1000); dernier = maintenant;
  if (page.dataset.etape === 'combat' && !enPause) {
    reste += dt;
    while (reste >= PAS && e.phase !== 'fin') { reste -= PAS; raconter(avancer(e, PAS, [commandeJoueur(), essai.ia ? commandeIA(e, 1, niveau, memoire, PAS, hasard) : { x: 0, z: 0 }], hasard)); }
  }
  scene.montrer(e, enPause ? 0 : dt);
  afficher();
}
function finir(gagnant: Qui, raison: string) {
  const n = ++partie; etape('fin'); page.dataset.fin = 'scene'; scene.finir(gagnant);
  dire(gagnant === 0 ? 'Victoire !' : 'Défaite', FINS[raison] ?? '', gagnant === 0 ? 'or' : 'bleu', 0);
  id('sur').textContent = FINS[raison] ?? ''; id('titre').textContent = gagnant === 0 ? 'Victoire !' : 'Défaite';
  id('texte').textContent = `${e.score[0]} à ${e.score[1]}. ${gagnant === 0 ? 'L’arbitre lève ton bras.' : 'Il lève le bras de ton adversaire. Demande ta revanche.'}`;
  id('lancer').textContent = 'Revanche';
  page.classList.add('spectacle');
  // La carte de fin arrive après la scène (bras levé, puis les deux danses) ; un toucher l'appelle plus tôt.
  const montrer = () => { if (n !== partie || !page.classList.contains('spectacle')) return; page.classList.remove('spectacle'); dire(''); removeEventListener('pointerdown', tot); };
  const tot = () => setTimeout(montrer, 50);
  setTimeout(() => addEventListener('pointerdown', tot, { once: true }), 1800); setTimeout(montrer, 9000);
}
function accueil() {
  id('sur').textContent = 'Lutte libre'; id('titre').textContent = 'Tapis Libre';
  id('texte').textContent = 'Déplace ton lutteur, attaque aux jambes, projette, défends-toi. 10 points d’écart, ou le plus de points après deux périodes de 3 minutes.';
  id('lancer').textContent = 'Lutter';
  etape('accueil');
}
function lancer() {
  partie++; page.classList.remove('spectacle'); graine = (graine * 16807 + 1) % 2147483647; hasard = creerHasard(graine);
  e = tapisNeuf({ elan: [1, elanIA(niveau)] }); memoire = memoireIA(hasard, niveau); demande = null; reste = 0; enPause = false;
  id('nom-lui').textContent = NIVEAUX_TAPIS[niveau].nom; scene.recommencer();
  etape('depart'); dire('Luttez !', '', 'or', 1100);
  const n = partie; setTimeout(() => { if (n === partie) etape('combat'); }, 900);
}

const boiteNiveaux = id('niveaux');
NIVEAUX_TAPIS.forEach((n, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = n.nom; b.setAttribute('aria-pressed', String(i === niveau));
  b.addEventListener('click', () => { niveau = i; [...boiteNiveaux.children].forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); });
  boiteNiveaux.append(b);
});
id('lancer').addEventListener('click', lancer);
const regles = id<HTMLDialogElement>('regles'), menu = id<HTMLDialogElement>('menu');
id('ouvrir-regles').addEventListener('click', () => regles.showModal()); id('fermer-regles').addEventListener('click', () => regles.close());
id('pause').addEventListener('click', () => { enPause = true; menu.showModal(); });
menu.addEventListener('close', () => { enPause = false; dernier = performance.now(); });
id('reprendre').addEventListener('click', () => menu.close()); id('regles-pause').addEventListener('click', () => regles.showModal());
id('abandon').addEventListener('click', () => { menu.close(); partie++; accueil(); });
document.addEventListener('visibilitychange', () => { dernier = performance.now(); });
addEventListener('contextmenu', (x) => x.preventDefault());

choisirPrise(0);
image();
void scene.prets().then(accueil, accueil);
// Pour les essais (robot, captures) : l'état du combat et la scène.
Object.assign(window, { __tapis: { etat: () => e, scene, lancer, essai, hasard: (h: () => number) => { hasard = h; } } });
