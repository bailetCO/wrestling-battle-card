// L'écran du combat au chrono sur le tapis 3D (Corentin, 11/12/2026). Ici : la boucle du combat, la manette, les
// touches (par famille, puis l'action), la jauge de réponse, le chrono, les scores. Les règles : src/moteur/combat-chrono.ts ;
// l'ordinateur : src/moteur/cerveau-tapis.ts ; les poses : src/moteur/poses-tapis.ts ; la 3D : src/monde/tapis.ts.
// Le combat est préparé comme un combat du monde (S.partie) ; à la fin, son résultat y est rangé et l'écran de fin
// habituel s'ouvre (récompenses, retour au monde).
// L'écran ne sait pas qui mène le combat : un « meneur » lui donne l'état à montrer et reçoit les gestes du joueur.
// Contre l'ordinateur, le meneur est ici (meneurOrdi) ; à deux en ligne, il est dans ecrans/tapis-ligne.ts.

import '../tapis.css';
import {
  ACTIONS, REGLES, dureeRecharge, familleJouee, partRecharge, toucherFamille, avancer, chronoAffiche, choixPossibles, creerCombatChrono, deciderTapis, distanceLutteurs, jouerTouche, lancer,
  memoireTapis, niveauCerveauMonde, occasionDos, ordiPrendLeDos, phaseChrono, posesTapis, prendreLeDosChrono,
  rechargeRestante, refusLancer, refusRepondre, refusSouffler, repondre, souffler, vitesseDuDoigt, vueDeLAttaque, zoneEndurance,
  type Choix, type EtatChrono, type Joueur, type MemoireTapis, type NiveauCerveau, type Point, type PoseTapis,
} from '../../moteur';
import { modeleDe } from '../../moteur/modeles-monde';
import type { TapisLance } from '../../monde/tapis';
import { versionApercu } from '../canal';
import { jouer as son } from '../son';
import { ICONE, NOM_FAMILLE } from '../textes';
import { S, app, echap, libelleAction, moiNom } from './commun';
import { modeleJoueurAuDepart } from './skins';

const C = REGLES.combatChrono, E = C.ecran;
type Groupe = 'attaque' | 'defense' | 'contre' | 'feinte' | 'secours';
const GROUPES: Groupe[] = ['attaque', 'defense', 'contre', 'feinte', 'secours'];
const NOM_GROUPE: Record<Groupe, string> = { ...NOM_FAMILLE, secours: 'Secours' } as Record<Groupe, string>;
const groupeDe = (c: Choix): Groupe => (c.action === 'lutte' || c.action === 'souffle' || c.action === 'fuite' ? 'secours' : ACTIONS[c.action].famille);
const cle = (c: Choix): string => (c.speciale ? `${c.action}*` : c.action);

interface EnCours { arreter: () => void; etat: () => EtatChrono; jouer: (cle: string) => string | null; aller: (v: Point | null) => void; pret: () => boolean; choix: () => { cle: string; groupe: string; refus: string | null }[] }
let enCours: EnCours | null = null;
/** Pour le robot d'essai : le combat sur le tapis en cours (null : aucun). */
export const tapisEnCours = (): EnCours | null => enCours;
export function arreterTapis() { enCours?.arreter(); enCours = null; }

interface ModuleTapis { lancerTapis: (c: HTMLElement, choisir: (ranges: readonly string[]) => [string | null, string | null]) => TapisLance }
// Le module 3D du monde (monde.js), comme dans ecrans/monde.ts : le fichier source en développement et dans l'aperçu.
function charger(): Promise<ModuleTapis> {
  if (import.meta.env.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene');
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<ModuleTapis>;
}

/** Qui mène le combat montré par l'écran. Les joueurs gardent leur numéro des règles (0 ou 1) ; `moi` est à gauche. */
export interface MeneurTapis {
  moi: Joueur;
  nomAdverse: () => string;
  vue: 'nom' | 'geste' | 'signal'; // ce que je vois de la technique adverse qui part
  modeles: (ranges: readonly string[]) => [string | null, string | null]; // les modèles 3D des joueurs 0 et 1
  etat: () => EtatChrono;
  /** À chaque image : `dt` secondes de combat (0 avant le départ), `v` : où va mon lutteur. */
  avancer: (dt: number, v: Point) => void;
  /** Je touche une touche (`dos` : prendre le dos). Rend la raison du refus, ou null. */
  toucher: (cle: string) => string | null;
  /** En ligne : le texte à montrer tant que le combat n'est pas lancé (null : il est lancé). Absent : « Prêts ? Luttez ! ». */
  attente?: () => string | null;
  /** Un mot à montrer une fois (un refus venu de l'autre téléphone). */
  annonce?: () => string | null;
  fini: () => boolean;
  /** Appelée une fois, un instant après la fin : ranger le résultat, ouvrir l'écran suivant. */
  terminer: () => void;
  texteQuitter: string;
  quitter: () => void; // le joueur abandonne (il a confirmé) ou quitte la page
  arreter?: () => void;
}

/**
 * Ouvre le combat de S.partie sur le tapis. `qui` : l'adversaire du monde (son niveau de cerveau) ; `perso` : son
 * personnage dans le monde (son modèle 3D) ; `suite` : appelée quand le combat est fini et rangé dans S.partie.
 */
export function ecranTapis(qui: string, perso: string, suite: () => void) {
  arreterTapis();
  const partie = S.partie;
  if (!partie) return;
  const [moi, lui] = partie.etat.joueurs;
  let e = creerCombatChrono(moi.def, lui.def);
  const h = partie.hasard.fn;
  const niveau: NiveauCerveau = niveauCerveauMonde(qui, partie.expert ? 'expert' : partie.niveau);
  let memoire: MemoireTapis = memoireTapis();
  let tourVu = e.combat.tourGlobal, dosDepuis = 0;
  const pas = (dt: number, vj: Point) => {
    const d = deciderTapis(e, 1, niveau, partie.style, memoire, dt, h);
    memoire = d.memoire;
    if (d.repondre && refusRepondre(e, 1, d.repondre) === null) e = repondre(e, 1, d.repondre, h);
    else if (d.souffler && refusSouffler(e, 1) === null) e = souffler(e, 1);
    else if (d.lancer && refusLancer(e, 1, d.lancer) === null) e = lancer(e, 1, d.lancer);
    e = avancer(e, dt, [vj, d.vitesse], h);
    if (e.combat.tourGlobal !== tourVu) {
      tourVu = e.combat.tourGlobal;
      const occasion = occasionDos(e.combat);
      if (occasion === 0) dosDepuis = performance.now();
      else if (occasion === 1 && ordiPrendLeDos(e.combat, 1, h, niveau)) e = prendreLeDosChrono(e, 1, 0);
    }
  };
  ouvrirTapis({
    moi: 0,
    nomAdverse: () => lui.def.nom,
    vue: vueDeLAttaque(niveau),
    modeles: (ranges) => [modeleJoueurAuDepart(ranges), modeleDe(perso, ranges)],
    etat: () => e,
    // Des pas courts : les règles restent les mêmes quelle que soit la vitesse d'affichage du téléphone.
    avancer: (dt, v) => { for (let reste = dt; reste > 1e-4 && !e.combat.termine;) { const d = Math.min(0.05, reste); pas(d, v); reste -= d; } },
    toucher: (k) => { const r = jouerTouche(e, 0, k, h, performance.now() - dosDepuis); e = r.etat; return r.refus; },
    fini: () => e.combat.termine,
    terminer: () => {
      if (S.partie !== partie) return;
      partie.etat = e.combat;
      for (const l of e.combat.journal) {
        const m = l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/);
        if (m) S.scoresPeriodes.push([Number(m[1]), Number(m[2])]);
      }
      arreterTapis();
      suite();
    },
    texteQuitter: 'Abandonner le combat ? Il sera perdu (rien n\'est compté).',
    quitter: () => { if (S.partie === partie) S.partie = null; arreterTapis(); },
  }, '#monde');
}

/** Ouvre l'écran du tapis pour ce meneur. `retour` : la page où va le joueur qui abandonne. */
export function ouvrirTapis(meneur: MeneurTapis, retour: string) {
  arreterTapis();
  const moi = meneur.moi, adv: Joueur = moi === 0 ? 1 : 0;
  const cotes = [moi, adv] as const; // à l'écran : moi à gauche, l'adversaire à droite
  let e = meneur.etat();
  const nation = e.combat.joueurs[moi].def.nation;

  app.innerHTML = `
    <main class="combat-tapis" style="--fond:url(${import.meta.env?.BASE_URL ?? './'}ui/fonds/entrainement.webp)">
      <div class="tapis-scene"></div>
      <header class="tapis-haut">
        <div class="tapis-cote rouge"><b class="t-nom">${echap(moiNom())}</b><span class="t-periodes" data-periodes="0"></span><b class="t-score" data-score="0">0</b></div>
        <div class="tapis-milieu"><b class="t-chrono">3:00</b><span class="t-periode">Période 1</span></div>
        <div class="tapis-cote bleu"><b class="t-score" data-score="1">0</b><span class="t-periodes" data-periodes="1"></span><b class="t-nom" data-nom-adverse>${echap(meneur.nomAdverse())}</b></div>
        <div class="t-barre rouge"><i data-endurance="0"></i></div>
        <div class="t-barre bleu"><i data-endurance="1"></i></div>
      </header>
      <button class="tapis-quitter" aria-label="Abandonner le combat">✕</button>
      <p class="tapis-alerte" hidden></p>
      <div class="tapis-etiquette" hidden></div>
      <div class="tapis-manette" hidden><i></i></div>
      <p class="tapis-message" aria-live="polite"></p>
      <button class="tapis-dos" hidden><b>Prendre le dos</b><span>+${REGLES.priseDeDos.points}</span></button>
      <footer class="tapis-bas">
        <div class="tapis-jauge" hidden><i></i><span></span></div>
        <div class="tapis-actions" hidden></div>
        <div class="tapis-familles"></div>
      </footer>
    </main>`;
  const q = <T extends HTMLElement>(s: string) => app.querySelector<T>(s)!;
  const racine = q('.combat-tapis'), sceneEl = q('.tapis-scene'), elActions = q('.tapis-actions'), elFamilles = q('.tapis-familles');
  const elJauge = q('.tapis-jauge'), elMessage = q('.tapis-message'), elAlerte = q('.tapis-alerte'), elEtiquette = q('.tapis-etiquette');
  const elDos = q('.tapis-dos'), elManette = q('.tapis-manette'), elChrono = q('.t-chrono'), elPeriode = q('.t-periode');

  let tapis: TapisLance | null = null, fini = false, image = 0;
  void charger().then((m) => {
    if (fini) return;
    tapis = m.lancerTapis(sceneEl, meneur.modeles);
  });

  // ---------- La manette : le doigt posé sur le tapis (pas sur une touche), ou les flèches du clavier ----------
  const doigt = { id: -1, x0: 0, y0: 0, x: 0, y: 0 };
  let force: Point | null = null; // déplacement imposé (essais)
  const touches = new Set<string>();
  const bas = (ev: PointerEvent) => {
    if (doigt.id !== -1 || (ev.target as HTMLElement).closest('button')) return;
    doigt.id = ev.pointerId; doigt.x0 = doigt.x = ev.clientX; doigt.y0 = doigt.y = ev.clientY;
    elManette.hidden = false;
    elManette.style.left = `${ev.clientX}px`; elManette.style.top = `${ev.clientY}px`;
  };
  const bouge = (ev: PointerEvent) => { if (ev.pointerId === doigt.id) { doigt.x = ev.clientX; doigt.y = ev.clientY; } };
  const leve = (ev: PointerEvent) => { if (ev.pointerId === doigt.id) { doigt.id = -1; elManette.hidden = true; } };
  const clavier = (ev: KeyboardEvent) => { if (ev.key.startsWith('Arrow')) { if (ev.type === 'keydown') touches.add(ev.key); else touches.delete(ev.key); ev.preventDefault(); } };
  sceneEl.addEventListener('pointerdown', bas);
  window.addEventListener('pointermove', bouge);
  window.addEventListener('pointerup', leve);
  window.addEventListener('pointercancel', leve);
  window.addEventListener('keydown', clavier);
  window.addEventListener('keyup', clavier);
  const vitesseJoueur = (): Point => {
    if (force) return force;
    if (doigt.id !== -1) {
      const dx = doigt.x - doigt.x0, dy = doigt.y - doigt.y0, n = Math.hypot(dx, dy), k = n > E.manette.rayonPx ? E.manette.rayonPx / n : 1;
      (elManette.firstElementChild as HTMLElement).style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      return vitesseDuDoigt(dx, dy);
    }
    const x = (touches.has('ArrowRight') ? 1 : 0) - (touches.has('ArrowLeft') ? 1 : 0), z = (touches.has('ArrowDown') ? 1 : 0) - (touches.has('ArrowUp') ? 1 : 0);
    return vitesseDuDoigt(x * E.manette.rayonPx, z * E.manette.rayonPx);
  };

  // ---------- Les touches : les familles, puis les actions de la famille ouverte ----------
  let ouverte: Groupe | null = null, voulu: string | null = null, dessin = '';
  const favorites = new Map<Groupe, string>(); // la dernière action jouée de chaque famille
  const jeReponds = () => phaseChrono(e) === 'fenetre' && e.echange!.attaquant === adv;
  const refus = (c: Choix): string | null => (c.action === 'souffle' ? refusSouffler(e, moi) : jeReponds() ? refusRepondre(e, moi, c) : refusLancer(e, moi, c));
  const mesChoix = (): Choix[] => {
    const liste = choixPossibles(e.combat, moi, true);
    // Hors des choix du combat de cartes : les actions qui rechargent restent montrées (grisées) tant qu'elles sont payables.
    return liste;
  };
  const dessinerTouches = () => {
    const liste = mesChoix(), reponse = jeReponds();
    const parGroupe = new Map<Groupe, Choix[]>();
    for (const c of liste) {
      if (c.action === 'fuite' && !reponse) continue; // la Fuite stratégique ne se lance pas : elle répond
      parGroupe.set(groupeDe(c), [...(parGroupe.get(groupeDe(c)) ?? []), c]);
    }
    if (ouverte && !parGroupe.has(ouverte)) ouverte = null;
    const fam = GROUPES.filter((g) => parGroupe.has(g)).map((g) => {
      const prets = parGroupe.get(g)!.filter((c) => refus(c) === null).length;
      // Sa favorite (la dernière action jouée de la famille) : son logo en petit, elle part d'un toucher court.
      const f = favorites.get(g), fav = f && parGroupe.get(g)!.some((c) => cle(c) === f) ? f.replace('*', '') : null;
      const logo = fav ? `<img class="t-fav img-secours" src="${import.meta.env?.BASE_URL ?? './'}ui/icones/action-${fav === 'souffle' ? 'endurance' : fav === 'lutte' ? 'force' : fav}.webp" alt="">` : '';
      return `<button class="t-famille fam-${g}${ouverte === g ? ' ouverte' : ''}${prets ? ' prete' : ''}" data-famille="${g}"><span class="ico">${ICONE[g === 'secours' ? 'souffle' : g]}</span><b>${NOM_GROUPE[g]}</b>${logo}<u class="t-rech"></u></button>`;
    }).join('');
    const act = ouverte ? parGroupe.get(ouverte)!.map((c) => {
      const fam = groupeDe(c), image = c.action === 'souffle' ? 'endurance' : c.action === 'lutte' ? 'force' : c.action;
      const nom = libelleAction(nation, c.action).local;
      const points = c.action !== 'lutte' && c.action !== 'souffle' && ACTIONS[c.action].points ? `<i>${ACTIONS[c.action].points} pt${ACTIONS[c.action].points > 1 ? 's' : ''}</i>` : '';
      // Un rond par action : son logo peint (le pictogramme de la famille s'il manque), son nom dessous, ses points.
      return `<button class="t-action fam-${fam}${c.speciale ? ' speciale' : ''}" data-choix="${cle(c)}"><span class="t-rond"><span class="ico">${ICONE[fam === 'secours' ? 'souffle' : fam]}</span><img class="img-secours" src="${import.meta.env?.BASE_URL ?? './'}ui/icones/action-${image}.webp" alt="">${points}<em hidden></em></span><b>${c.speciale ? '★ ' : ''}${echap(nom)}</b></button>`;
    }).join('') : '';
    const html = fam + '|' + act;
    if (html !== dessin) {
      dessin = html;
      elFamilles.innerHTML = fam;
      elActions.innerHTML = act;
      // Les actions s'empilent juste au-dessus de la famille touchée.
      const ordre = GROUPES.filter((g) => parGroupe.has(g)), i = ouverte ? ordre.indexOf(ouverte) : -1;
      elActions.hidden = i < 0;
      if (i >= 0) elActions.style.left = `${((i + 0.5) / ordre.length) * 100}%`;
    }
    // Ce qui change sans cesse (touche permise ou non, secondes de recharge) se met à jour sans tout redessiner.
    if (ouverte) for (const b of elActions.querySelectorAll<HTMLButtonElement>('[data-choix]')) {
      const c = parGroupe.get(ouverte)!.find((x) => cle(x) === b.dataset.choix);
      if (!c) continue;
      const part = partRecharge(rechargeRestante(e, moi, c), dureeRecharge(e, moi, c)), em = b.querySelector<HTMLElement>('em')!;
      b.disabled = refus(c) !== null;
      em.hidden = part <= 0;
      em.style.setProperty('--r', part.toFixed(3)); // le cercle de recharge se vide
    }
    // Sur chaque famille : la recharge de sa favorite (sans favorite : celle de son action la plus proche d'être prête).
    for (const b of elFamilles.querySelectorAll<HTMLElement>('[data-famille]')) {
      const g = b.dataset.famille as Groupe, liste = parGroupe.get(g) ?? [], f = favorites.get(g);
      const vues = liste.filter((c) => !f || cle(c) === f), parts = (vues.length ? vues : liste).map((c) => partRecharge(rechargeRestante(e, moi, c), dureeRecharge(e, moi, c)));
      b.querySelector<HTMLElement>('.t-rech')!.style.setProperty('--r', (parts.length ? Math.min(...parts) : 0).toFixed(3));
    }
  };
  // Toucher court sur une famille : sa favorite part (sans favorite jouable : ses actions s'ouvrent). Appui long : ses
  // actions s'ouvrent, pour en choisir une autre. Une action touchée devient la favorite de sa famille.
  let presse: { g: Groupe; minuterie: number } | null = null;
  const permisesDe = (g: Groupe): string[] => mesChoix().filter((c) => groupeDe(c) === g && refus(c) === null && (c.action !== 'fuite' || jeReponds())).map(cle);
  const appui = (ev: Event) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-famille],[data-choix]');
    if (!b) return;
    ev.preventDefault();
    if (b.dataset.famille) {
      const g = b.dataset.famille as Groupe;
      if (ouverte === g) { ouverte = null; return; }
      if (presse) clearTimeout(presse.minuterie);
      presse = { g, minuterie: window.setTimeout(() => { presse = null; ouverte = g; }, E.touches.appuiLongMs) };
    } else if (!b.hasAttribute('disabled')) { voulu = b.dataset.choix!; ouverte = null; } // l'action part : la famille se referme
  };
  const relache = () => {
    if (!presse) return;
    clearTimeout(presse.minuterie);
    const g = presse.g, k = toucherFamille(favorites.get(g) ?? null, permisesDe(g));
    presse = null;
    if (k) { voulu = k; ouverte = null; } else ouverte = g;
  };
  q('.tapis-bas').addEventListener('pointerdown', appui);
  window.addEventListener('pointerup', relache);
  window.addEventListener('pointercancel', relache);

  const message = (texte: string, ms = 2600) => { elMessage.textContent = texte; messageFin = performance.now() + ms; };
  let messageFin = 0;
  const jouer = (k: string): string | null => {
    const c = mesChoix().find((x) => cle(x) === k);
    if (!c) return 'Action indisponible.';
    const r = refus(c);
    if (r) return r;
    const refuse = meneur.toucher(k);
    e = meneur.etat();
    if (!refuse) { favorites.set(groupeDe(c), k); son('action'); }
    return refuse;
  };

  // ---------- Prendre le dos (règle du monde) ----------
  let dosDepuis = 0;
  elDos.addEventListener('pointerdown', () => { meneur.toucher('dos'); elDos.hidden = true; });

  // ---------- La boucle ----------
  let avant = performance.now(), tourVu = e.combat.tourGlobal, journalVu = e.combat.journal.length, finDemandee = false;
  const marche: [number, number] = [0, 0];
  const ouvert = performance.now();
  let parti = false, pretDepuis = 0;
  // L'invité voit le tapis de l'autre côté : tout tourne d'un demi-tour, pour qu'il soit lui aussi à gauche.
  const tourner = (p: PoseTapis): PoseTapis => (moi === 0 ? p : { ...p, x: -p.x, z: -p.z, cap: p.cap + Math.PI });
  const afficher = (bougent: [boolean, boolean]) => {
    const maintenant = performance.now();
    const poses = posesTapis(e, marche, bougent);
    tapis?.montrer([tourner(poses[0]), tourner(poses[1])]);
    const c = e.combat;
    for (const j of [0, 1] as const) {
      const l = c.joueurs[cotes[j]];
      q(`[data-score="${j}"]`).textContent = String(l.score);
      q(`[data-periodes="${j}"]`).textContent = '●'.repeat(l.periodesGagnees);
      const barre = q(`[data-endurance="${j}"]`);
      barre.style.width = `${Math.max(0, Math.min(100, (l.endurance / l.def.enduranceMax) * 100))}%`;
      barre.dataset.zone = zoneEndurance(l.endurance, l.def.enduranceMax, l.def);
    }
    elChrono.textContent = chronoAffiche(e).texte;
    elPeriode.textContent = c.termine ? 'Terminé' : `Période ${c.periode}`;
    // Le journal du combat : les dernières lignes passent en bas du tapis.
    if (c.journal.length !== journalVu) {
      const neuves = c.journal.slice(journalVu).filter((l) => !/^Période \d, tour/.test(l));
      journalVu = c.journal.length;
      if (neuves.length) message(neuves.slice(-2).join(' '), 3200);
    }
    if (maintenant > messageFin && elMessage.textContent) elMessage.textContent = '';
    // La passivité approche : il faut attaquer.
    const resteP = C.passivite.secondes - e.sansAttaque[moi];
    elAlerte.hidden = c.termine || resteP > E.alertePassiviteS;
    if (!elAlerte.hidden) elAlerte.textContent = `Attaque ! Passivité dans ${Math.max(0, Math.ceil(resteP))} s`;
    // La fenêtre de réponse : la jauge se vide ; au-dessus de l'adversaire, ce qu'on sait de sa technique.
    const phase = phaseChrono(e);
    elJauge.hidden = phase !== 'fenetre';
    if (phase === 'fenetre') {
      const ech = e.echange!;
      (elJauge.firstElementChild as HTMLElement).style.width = `${Math.max(0, (ech.reste / Math.max(0.01, ech.duree)) * 100)}%`;
      (elJauge.lastElementChild as HTMLElement).textContent = ech.attaquant === adv ? 'Réponds !' : `${meneur.nomAdverse()} répond…`;
      elJauge.classList.toggle('a-moi', ech.attaquant === adv);
    }
    let etiquette = '';
    if (phase === 'fenetre' && e.echange!.attaquant === adv) {
      const vue = meneur.vue, a = e.echange!.choix.action;
      etiquette = vue === 'nom' ? libelleAction(c.joueurs[adv].def.nation, a).local : vue === 'geste' && a !== 'lutte' && a !== 'souffle' ? `${NOM_FAMILLE[ACTIONS[a].famille]} !` : '!';
    } else if (e.souffle[adv] > 0) etiquette = 'Il souffle';
    elEtiquette.hidden = !etiquette || !tapis;
    if (etiquette && tapis) {
      const p = tapis.tete(adv);
      // Sa technique part : un « ! » qui saute au-dessus de sa tête (et ce qu'on en sait, selon le niveau).
      const alerte = phase === 'fenetre', texte = etiquette === '!' ? '' : etiquette;
      const html = `${alerte ? '<i class="t-bang">!</i>' : ''}${texte ? `<span>${echap(texte)}</span>` : ''}`;
      if (elEtiquette.dataset.vu !== html) { elEtiquette.dataset.vu = html; elEtiquette.innerHTML = html; }
      elEtiquette.classList.toggle('alerte', alerte);
      elEtiquette.style.left = `${p.x}px`; elEtiquette.style.top = `${p.y}px`;
    }
    racine.classList.toggle('je-souffle', e.souffle[moi] > 0);
    racine.classList.toggle('reponse', jeReponds());
    racine.classList.toggle('loin', distanceLutteurs(e) > C.portee);
    racine.classList.toggle('a-portee', parti && phase === 'libre' && e.reprise <= 0 && distanceLutteurs(e) <= C.portee && e.souffle[moi] <= 0);
    dessinerTouches();
  };
  const elNomAdverse = q('[data-nom-adverse]');
  let gel = 0, impactVu = e.combat.tourGlobal, alerteVue = false;
  const boucle = (maintenant: number) => {
    if (fini) return;
    image = requestAnimationFrame(boucle);
    let reste = Math.min(0.25, (maintenant - avant) / 1000);
    const ecoule = reste;
    avant = maintenant;
    const charge = !document.querySelector('.ch-barre'); // l'écran de chargement est parti
    if (meneur.attente) {
      // En ligne : l'autre téléphone doit être là, puis le compte à rebours.
      const a = charge ? meneur.attente() : '';
      if (a === null && !parti) message('Luttez !', 900);
      parti = a === null;
      if (a) message(a, 400);
    } else if (!parti) {
      // Le départ : quand les deux modèles sont là (ou au bout d'un délai), « Prêts ? Luttez ! ».
      const attendu = maintenant - ouvert;
      if (charge && pretDepuis === 0 && ((tapis && tapis.modeles().every(Boolean)) || attendu > E.attenteModelesMs)) { pretDepuis = maintenant; message('Prêts ?', E.departMs); }
      if (pretDepuis && maintenant - pretDepuis >= E.departMs) { parti = true; message('Luttez !', 900); }
    }
    if (!parti || maintenant < gel) reste = 0; // avant le départ, ou arrêt sur image de l'impact
    if (voulu) { if (parti) { const r = jouer(voulu); if (r) message(r, 1400); } voulu = null; }
    const v = vitesseJoueur(), posAvant = e.pos;
    if (charge) meneur.avancer(reste, moi === 0 ? v : { x: -v.x, z: -v.z });
    e = meneur.etat();
    // L'impact : au sommet du geste de l'action réussie, un court arrêt sur image, un zoom, une secousse et un son.
    if (e.joue && e.cinematique > 0 && e.joue.duree > 0 && impactVu !== e.combat.tourGlobal) {
      const famille = familleJouee(e), sommet = famille ? E.gestes[famille].sommet : 0.4;
      if (1 - e.cinematique / e.joue.duree >= sommet) {
        impactVu = e.combat.tourGlobal;
        if (!meneur.attente) gel = maintenant + E.impact.arretMs; // en ligne, le temps ne s'arrête pas pour un seul joueur
        const a = e.joue.choix.action, marque = a !== 'lutte' && a !== 'souffle' && ACTIONS[a].points > 0;
        son(e.joue.gagnant !== moi ? 'encaisse' : marque ? 'marque' : 'bloque');
        racine.classList.remove('impact'); void racine.offsetWidth; racine.classList.add('impact');
        racine.dataset.impact = e.joue.gagnant === moi ? 'moi' : 'lui';
        setTimeout(() => racine.classList.remove('impact'), E.impact.effetMs);
      }
    }
    // Sa technique part : un son d'alerte, une fois.
    const arrive = !!e.echange && e.echange.attaquant === adv;
    if (arrive && !alerteVue) son('alerte');
    alerteVue = arrive;
    const annonce = meneur.annonce?.();
    if (annonce) message(annonce, 1400);
    if (elNomAdverse.textContent !== meneur.nomAdverse()) elNomAdverse.textContent = meneur.nomAdverse();
    // Il marche s'il s'est déplacé depuis l'image d'avant (à plus de 0,1 m/s).
    const bougent = ([0, 1] as const).map((j) => ecoule > 0 && Math.hypot(e.pos[j].x - posAvant[j].x, e.pos[j].z - posAvant[j].z) > 0.1 * ecoule) as [boolean, boolean];
    for (const j of [0, 1] as const) if (bougent[j]) marche[j] += ecoule * E.marche.cadence;
    // Prendre le dos : le bouton s'offre un court instant.
    if (e.combat.tourGlobal !== tourVu) {
      tourVu = e.combat.tourGlobal;
      if (occasionDos(e.combat) === moi) { dosDepuis = maintenant; elDos.hidden = false; }
    }
    if (!elDos.hidden && (occasionDos(e.combat) !== moi || maintenant - dosDepuis > E.dosMs)) elDos.hidden = true;
    afficher(bougent);
    if (meneur.fini() && !finDemandee) {
      finDemandee = true;
      setTimeout(() => { if (!fini) meneur.terminer(); }, E.finMs);
    }
  };

  const partir = () => { if (location.hash && !meneur.fini() && !fini) meneur.quitter(); };
  window.addEventListener('hashchange', partir);
  q('.tapis-quitter').addEventListener('click', () => {
    if (!confirm(meneur.texteQuitter)) return;
    meneur.quitter();
    if (retour) location.hash = retour;
  });

  enCours = {
    arreter: () => {
      fini = true;
      cancelAnimationFrame(image);
      tapis?.arreter();
      meneur.arreter?.();
      window.removeEventListener('pointermove', bouge);
      window.removeEventListener('pointerup', leve);
      window.removeEventListener('pointercancel', leve);
      window.removeEventListener('pointerup', relache);
      window.removeEventListener('pointercancel', relache);
      if (presse) clearTimeout(presse.minuterie);
      window.removeEventListener('keydown', clavier);
      window.removeEventListener('keyup', clavier);
      window.removeEventListener('hashchange', partir);
    },
    etat: () => e,
    jouer: (k) => { const r = jouer(k); return r; },
    aller: (v) => { force = v; },
    pret: () => parti,
    choix: () => mesChoix().map((c) => ({ cle: cle(c), groupe: groupeDe(c), refus: refus(c) })),
  };
  if (versionApercu) (window as unknown as { __tapis?: () => EnCours | null }).__tapis = tapisEnCours; // essais automatiques de l'aperçu
  image = requestAnimationFrame(boucle);
}
