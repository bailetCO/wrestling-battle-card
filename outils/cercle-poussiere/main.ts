// La maquette du Cercle de Poussière (combats 3D, lot 2, étape 1 ; Corentin, 16/12/2026) : un combat éclair contre Malik sur
// la plage. La page relie les règles (src/moteur/duel-eclair.ts) à la scène (src/monde/scene-duel.ts) et tient l'écran : score,
// temps, zones à toucher, annonces. Construction : node outils/cercle-poussiere/construire.mjs → dist/ (à publier en artifact).
import { REGLES } from '../../src/moteur/config';
import { creerHasard } from '../../src/moteur/hasard';
import { anneau, avancer, duelNeuf, gain, justesseDe, marquer, NIVEAUX_DUEL, reprendre, toucher, ZONES, type EtatDuel, type Zone } from '../../src/moteur/duel-eclair';
import { lancerDuel } from '../../src/monde/scene-duel';
import { prechargerPrise } from '../../src/monde/scene-clip';

const D = REGLES.combat3d.duel;
const PRISE: Record<string, string> = { 'double-jambe': 'Double jambe', 'simple-jambe': 'Simple jambe', 'ceinture-arriere': 'Ceinture arrière', 'tour-de-hanche': 'Tour de hanche', 'bras-roule': 'Bras roulé', arrache: 'Arraché' };
const NOM: Record<Zone, string> = { tete: 'Tête', bras: 'Bras', taille: 'Taille', jambes: 'Jambes' };
const VICTOIRES = ['victoire-bras', 'victoire-poings', 'victoire-appel', 'victoire-sol'], DEFAITES = ['defaite-genoux', 'defaite-dos', 'defaite-effondre'];
const id = <T extends HTMLElement = HTMLElement>(n: string) => document.getElementById(n) as T;
const page = id('page'), points = [id('points0'), id('points1')], temps = id('temps'), annonce = id('annonce'), aide = id('aide'), voile = id('voile');
const scene = lancerDuel(id('scene'));
type Etape = 'charge' | 'accueil' | 'depart' | 'garde' | 'prise' | 'fin';
const etape = (e: Etape) => { page.dataset.etape = e; scene.marge(e === 'accueil' || e === 'fin' ? id('carte').offsetHeight - 20 : e === 'prise' ? 70 : 0); };
const attendre = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

let graine = Date.now() % 2 ** 31, hasard = creerHasard(graine), e: EtatDuel = duelNeuf(), niveau = 0, partie = 0, victoires = 0, premier = true;

// ---------- L'écran ----------
const boutons = Object.fromEntries(ZONES.map((z) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'cp-zone'; b.setAttribute('aria-label', `${NOM[z]} de Malik`); b.innerHTML = `<i></i><u></u><span>${NOM[z]}</span>`;
  // Au premier contact du doigt (pas au relâché) : c'est une question de moment.
  b.addEventListener('pointerdown', (x) => { x.preventDefault(); attaquer(z); });
  b.addEventListener('keydown', (x) => { if ((x.key === 'Enter' || x.key === ' ') && !x.repeat) { x.preventDefault(); attaquer(z); } });
  id('zones').append(b);
  return [z, b];
})) as Record<Zone, HTMLButtonElement>;
const dire = (titre: string, sous = '', ton = '') => {
  annonce.replaceChildren(); annonce.dataset.ton = ton; annonce.classList.remove('montre');
  if (!titre) return;
  const a = document.createElement('strong'); a.textContent = titre; annonce.append(a);
  if (sous) { const b = document.createElement('em'); b.textContent = sous; annonce.append(b); }
  void annonce.offsetWidth; annonce.classList.add('montre');
};
const afficherScore = () => points.forEach((p, i) => { const v = String(e.score.points[i]); if (p.textContent !== v) { p.textContent = v; p.classList.remove('gagne'); void p.offsetWidth; if (v !== '0') p.classList.add('gagne'); } });
const afficherTemps = () => {
  const s = Math.ceil(e.temps), boite = temps.parentElement!, texte = e.enOr ? 'Point en or' : `0:${String(s).padStart(2, '0')}`;
  if (temps.textContent !== texte) temps.textContent = texte;
  boite.classList.toggle('presse', !e.enOr && s <= 10); boite.classList.toggle('or', e.enOr);
};
/** Les zones suivent le corps de Malik ; elles gardent au moins un doigt d'écart entre elles et restent dans l'écran. */
const placerZones = () => {
  const P = scene.zones(), larg = page.clientWidth, haut = page.clientHeight, ordre: Zone[] = ['tete', 'bras', 'taille', 'jambes'], ECART = 62;
  const xy = ordre.map((z) => ({ z, x: P[z].x, y: P[z].y, k: Math.min(1.25, Math.max(0.94, P[z].metre / 190)) }));
  for (let n = 0; n < 12; n++) for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const a = xy[i], b = xy[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = ECART * Math.max(a.k, b.k) - d;
    if (m > 0) { const ux = d > 1 ? dx / d : 0, uy = d > 1 ? dy / d : 1; a.x -= ux * m * 0.5; a.y -= uy * m * 0.5; b.x += ux * m * 0.5; b.y += uy * m * 0.5; }
  }
  const o = e.ouverture;
  for (const { z, x, y, k } of xy) {
    const b = boutons[z], ouverte = o?.zone === z, u = b.children[1] as HTMLElement;
    b.style.transform = `translate(${Math.min(larg - 36, Math.max(36, x)).toFixed(1)}px, ${Math.min(haut - 60, Math.max(110, y)).toFixed(1)}px) scale(${k.toFixed(3)})`;
    b.classList.toggle('ouverte', ouverte); b.classList.toggle('juste', ouverte && justesseDe(e, z) === 'parfait');
    if (ouverte) { const a = anneau(o!); u.style.opacity = String(a >= 1 ? Math.min(1, (2 - a) * 4) : Math.max(0, a)); u.style.transform = `scale(${a >= 1 ? 1 + (a - 1) * 1.5 : 1})`; } else u.style.opacity = '0';
  }
};

// ---------- Le duel ----------
/** Un souffle de sable cache la coupe entre deux plans. */
const couper = async (faire: () => void) => { voile.classList.add('plein'); await attendre(190); faire(); await attendre(60); voile.classList.remove('plein'); };
const AIDE = 'Touche la zone dorée quand l’anneau se referme dessus.';
async function commencer() {
  const n = ++partie; // une revanche lancée pendant une scène : l'ancienne partie s'arrête là
  graine = (graine * 16807 + 11) % 2 ** 31; hasard = creerHasard(graine);
  e = duelNeuf(niveau); afficherScore(); afficherTemps(); dire(''); etape('depart'); scene.cercle(0);
  // Au tout premier duel, la caméra glisse derrière l'épaule ; à la revanche, un souffle de sable ramène les deux en garde.
  if (premier) { premier = false; scene.vue('epaule'); } else await couper(() => scene.garde(true));
  if (n !== partie) return;
  // Le cercle d'or se trace dans le sable, puis c'est parti.
  const t0 = performance.now(); dire('Prêts ?');
  await new Promise<void>((ok) => { const f = () => { const k = (performance.now() - t0) / 1300; scene.cercle(k); if (k < 1 && n === partie) requestAnimationFrame(f); else ok(); }; f(); });
  if (n !== partie) return;
  scene.cercle(1); dire('Luttez !', '', 'or'); aide.textContent = AIDE; etape('garde');
  await attendre(900); if (n === partie && page.dataset.etape === 'garde') dire('');
}
const JUSTESSE = { parfait: 'Parfait !', bon: 'Bien vu !', presque: 'Trop tard !', rate: 'Zone fermée !' };
function attaquer(z: Zone) {
  if (page.dataset.etape !== 'garde') return;
  const avant = e; e = toucher(e, z, hasard);
  if (e === avant || !e.echange) return;
  const { action, version, justesse } = e.echange, n = partie;
  etape('prise'); dire(JUSTESSE[justesse], PRISE[action], justesse === 'parfait' ? 'or' : justesse === 'rate' ? 'bleu' : '');
  void scene.jouer(action, version, () => {
    if (n !== partie) return;
    const s = e.score; e = marquer(e); const g = gain(s, e.score); afficherScore();
    if (!g) dire('Bloqué !', 'Personne ne marque');
    else if (g.qui === 0) dire(`+${g.points}`, g.points > 1 ? 'Les deux épaules plaquées !' : 'Mis au sol', 'or');
    else dire(version === 'ecrasee' ? 'Écrasé !' : 'Contré !', `${g.points} point pour Malik`, 'bleu');
  }).then(() => { if (n === partie) return suite(version === 'bloquee'); });
}
async function suite(debout: boolean) {
  const n = partie; e = reprendre(e); afficherTemps();
  if (e.phase === 'fini') return terminer();
  // Bloqué : les deux sont encore debout, ils se remettent en garde sans coupure. Sinon, un souffle de sable.
  if (debout) scene.garde(); else await couper(() => scene.garde(true));
  if (n !== partie) return;
  dire(e.enOr ? 'Point en or !' : '', e.enOr ? 'Le premier qui marque gagne' : '', 'or'); etape('garde');
  if (e.echanges.length > 1) aide.textContent = '';
  if (e.enOr) { await attendre(1200); if (n === partie && page.dataset.etape === 'garde') dire(''); }
}
async function terminer() {
  const n = ++partie, gagne = e.score.vainqueur === 0, liste = gagne ? VICTOIRES : DEFAITES, choix = liste[Math.floor(hasard() * liste.length)];
  etape('prise'); dire(gagne ? 'Victoire !' : 'Malik gagne', e.score.raison === 'or' ? 'Au point en or' : e.score.raison === 'temps' ? 'Au temps' : `${Math.max(...e.score.points)} points`, gagne ? 'or' : 'bleu');
  if (gagne) victoires++;
  await prechargerPrise(choix); await couper(() => { if (n === partie) void scene.jouer(choix, 'reussie'); });
  await attendre(1900); if (n !== partie) return;
  const plusFort = gagne && niveau < NIVEAUX_DUEL.length - 1;
  if (plusFort) niveau++;
  carte(gagne ? 'Victoire' : 'Défaite', gagne ? (plusFort ? `Malik veut sa revanche. Cette fois, il est ${NIVEAUX_DUEL[niveau].nom.toLowerCase()}.` : 'Tu as battu le Malik le plus fort.') : 'Regarde bien la zone dorée : touche quand l’anneau se referme.', gagne && plusFort ? 'Suivant' : 'Revanche', `Toi ${e.score.points[0]} – ${e.score.points[1]} Malik`);
  etape('fin'); dire('');
}
const niveauxBoutons = NIVEAUX_DUEL.map((N, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = N.nom; b.addEventListener('click', () => { niveau = i; montrerNiveau(); }); id('niveaux').append(b); return b; });
const montrerNiveau = () => niveauxBoutons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === niveau)));
const carte = (titre: string, texte: string, bouton: string, sur: string) => { id('titre').textContent = titre; id('texte').textContent = texte; id('lancer').textContent = bouton; id('sur').textContent = sur; montrerNiveau(); };
id('lancer').addEventListener('click', () => void commencer());

let dernier = performance.now();
const tic = () => {
  requestAnimationFrame(tic);
  const m = performance.now(), dt = Math.min(0.1, (m - dernier) / 1000); dernier = m;
  const ou = page.dataset.etape;
  if (ou !== 'garde' && ou !== 'prise') return;
  const avant = e; e = avancer(e, dt, hasard); afficherTemps();
  if (ou !== 'garde') return;
  if (e.phase === 'fini') return void terminer();
  if (e.enOr && !avant.enOr) { dire('Point en or !', 'Le premier qui marque gagne', 'or'); setTimeout(() => { if (page.dataset.etape === 'garde' && e.enOr) dire(''); }, 1600); }
  placerZones();
};
carte('Malik', `Un combat éclair : ${REGLES.combat3d.styles[D.style].victoirePoints} points ou ${D.dureeS} secondes. Touche la zone qu’il découvre quand l’anneau se referme, et ta prise part.`, 'Défier', 'Lutte de plage · Île du Sable');
void scene.prets().then(async () => {
  scene.vue('cote'); etape('accueil'); scene.garde(true); scene.cercle(0); requestAnimationFrame(tic);
  // Les prises arrivent ensuite, une par une : la première part sans attendre.
  for (const a of [...new Set(ZONES.flatMap((z) => D.zones[z])), ...VICTOIRES, ...DEFAITES]) await prechargerPrise(a);
});
// Pour les essais.
(window as unknown as { __duel?: object }).__duel = { scene, etat: () => e, mettre: (x: Partial<EtatDuel>) => { e = { ...e, ...x }; }, attaquer, victoires: () => victoires };
