// L'écran du combat au chrono sur le tapis 3D (Corentin, 11/12/2026). Ici : la boucle du combat, la manette, les
// touches (par famille, puis l'action), la jauge de réponse, le chrono, les scores. Les règles : src/moteur/combat-chrono.ts ;
// l'ordinateur : src/moteur/cerveau-tapis.ts ; les poses : src/moteur/poses-tapis.ts ; la 3D : src/monde/tapis.ts.
// Le combat est préparé comme un combat du monde (S.partie) ; à la fin, son résultat y est rangé et l'écran de fin
// habituel s'ouvre (récompenses, retour au monde).

import '../tapis.css';
import {
  ACTIONS, REGLES, avancer, chronoAffiche, choixPossibles, creerCombatChrono, deciderTapis, distanceLutteurs, lancer,
  memoireTapis, niveauCerveauMonde, occasionDos, ordiPrendLeDos, phaseChrono, posesTapis, prendreLeDosChrono,
  rechargeRestante, refusLancer, refusRepondre, refusSouffler, repondre, souffler, vitesseDuDoigt, vueDeLAttaque, zoneEndurance,
  type Choix, type EtatChrono, type MemoireTapis, type NiveauCerveau, type Point,
} from '../../moteur';
import { modeleDe } from '../../moteur/modeles-monde';
import type { TapisLance } from '../../monde/tapis';
import { versionApercu } from '../canal';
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
  const nation = moi.def.nation;

  app.innerHTML = `
    <main class="combat-tapis" style="--fond:url(${import.meta.env?.BASE_URL ?? './'}ui/fonds/entrainement.webp)">
      <div class="tapis-scene"></div>
      <header class="tapis-haut">
        <div class="tapis-cote rouge"><b class="t-nom">${echap(moiNom())}</b><span class="t-periodes" data-periodes="0"></span><b class="t-score" data-score="0">0</b></div>
        <div class="tapis-milieu"><b class="t-chrono">3:00</b><span class="t-periode">Période 1</span></div>
        <div class="tapis-cote bleu"><b class="t-score" data-score="1">0</b><span class="t-periodes" data-periodes="1"></span><b class="t-nom">${echap(lui.def.nom)}</b></div>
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
        <div class="tapis-actions"></div>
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
    tapis = m.lancerTapis(sceneEl, (ranges) => [modeleJoueurAuDepart(ranges), modeleDe(perso, ranges)]);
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
  const jeReponds = () => phaseChrono(e) === 'fenetre' && e.echange!.attaquant === 1;
  const refus = (c: Choix): string | null => (c.action === 'souffle' ? refusSouffler(e, 0) : jeReponds() ? refusRepondre(e, 0, c) : refusLancer(e, 0, c));
  const mesChoix = (): Choix[] => {
    const liste = choixPossibles(e.combat, 0, true);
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
      return `<button class="t-famille fam-${g}${ouverte === g ? ' ouverte' : ''}${prets ? ' prete' : ''}" data-famille="${g}"><span class="ico">${ICONE[g === 'secours' ? 'souffle' : g]}</span><b>${NOM_GROUPE[g]}</b></button>`;
    }).join('');
    const act = ouverte ? parGroupe.get(ouverte)!.map((c) => {
      const r = refus(c), reste = rechargeRestante(e, 0, c);
      const nom = libelleAction(nation, c.action).local;
      const points = c.action !== 'lutte' && c.action !== 'souffle' && ACTIONS[c.action].points ? `<i>${ACTIONS[c.action].points} pt${ACTIONS[c.action].points > 1 ? 's' : ''}</i>` : '';
      return `<button class="t-action fam-${groupeDe(c)}${c.speciale ? ' speciale' : ''}"${r ? ' disabled' : ''} data-choix="${cle(c)}"><b>${c.speciale ? '★ ' : ''}${echap(nom)}</b>${points}${reste > 0 ? `<em>${reste.toFixed(1).replace('.', ',')} s</em>` : ''}</button>`;
    }).join('') : '';
    const html = fam + '|' + act;
    if (html === dessin) return;
    dessin = html;
    elFamilles.innerHTML = fam;
    elActions.innerHTML = act;
  };
  const appui = (ev: Event) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-famille],[data-choix]');
    if (!b) return;
    ev.preventDefault();
    if (b.dataset.famille) ouverte = ouverte === b.dataset.famille ? null : (b.dataset.famille as Groupe);
    else if (!b.hasAttribute('disabled')) voulu = b.dataset.choix!;
  };
  q('.tapis-bas').addEventListener('pointerdown', appui);

  const message = (texte: string, ms = 2600) => { elMessage.textContent = texte; messageFin = performance.now() + ms; };
  let messageFin = 0;
  const jouer = (k: string): string | null => {
    const c = mesChoix().find((x) => cle(x) === k);
    if (!c) return 'Action indisponible.';
    const r = refus(c);
    if (r) return r;
    if (c.action === 'souffle') e = souffler(e, 0);
    else if (jeReponds()) e = repondre(e, 0, c, h);
    else e = lancer(e, 0, c);
    return null;
  };

  // ---------- Prendre le dos (règle du monde) ----------
  let dosDepuis = 0;
  elDos.addEventListener('pointerdown', () => { e = prendreLeDosChrono(e, 0, performance.now() - dosDepuis); elDos.hidden = true; });

  // ---------- La boucle ----------
  let avant = performance.now(), tourVu = e.combat.tourGlobal, journalVu = e.combat.journal.length, finDemandee = false;
  const marche: [number, number] = [0, 0];
  const ouvert = performance.now();
  let parti = false, pretDepuis = 0;
  const pas = (dt: number) => {
    if (voulu) { const r = jouer(voulu); if (r) message(r, 1400); voulu = null; }
    const d = deciderTapis(e, 1, niveau, partie.style, memoire, dt, h);
    memoire = d.memoire;
    if (d.repondre && refusRepondre(e, 1, d.repondre) === null) e = repondre(e, 1, d.repondre, h);
    else if (d.souffler && refusSouffler(e, 1) === null) e = souffler(e, 1);
    else if (d.lancer && refusLancer(e, 1, d.lancer) === null) e = lancer(e, 1, d.lancer);
    const vj = vitesseJoueur(), posAvant = e.pos;
    e = avancer(e, dt, [vj, d.vitesse], h);
    const bougent = ([0, 1] as const).map((j) => Math.hypot(e.pos[j].x - posAvant[j].x, e.pos[j].z - posAvant[j].z) > 1e-4) as [boolean, boolean];
    for (const j of [0, 1] as const) if (bougent[j]) marche[j] += dt * E.marche.cadence;
    if (e.combat.tourGlobal !== tourVu) {
      tourVu = e.combat.tourGlobal;
      const occasion = occasionDos(e.combat);
      if (occasion === 0) { dosDepuis = performance.now(); elDos.hidden = false; }
      else if (occasion === 1 && ordiPrendLeDos(e.combat, 1, h, niveau)) e = prendreLeDosChrono(e, 1, 0);
    }
    if (!elDos.hidden && (occasionDos(e.combat) !== 0 || performance.now() - dosDepuis > E.dosMs)) elDos.hidden = true;
    return bougent;
  };
  const afficher = (bougent: [boolean, boolean]) => {
    const maintenant = performance.now();
    tapis?.montrer(posesTapis(e, marche, bougent));
    const c = e.combat;
    for (const j of [0, 1] as const) {
      const l = c.joueurs[j];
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
    const resteP = C.passivite.secondes - e.sansAttaque[0];
    elAlerte.hidden = c.termine || resteP > E.alertePassiviteS;
    if (!elAlerte.hidden) elAlerte.textContent = `Attaque ! Passivité dans ${Math.max(0, Math.ceil(resteP))} s`;
    // La fenêtre de réponse : la jauge se vide ; au-dessus de l'adversaire, ce qu'on sait de sa technique.
    const phase = phaseChrono(e);
    elJauge.hidden = phase !== 'fenetre';
    if (phase === 'fenetre') {
      const ech = e.echange!;
      (elJauge.firstElementChild as HTMLElement).style.width = `${Math.max(0, (ech.reste / Math.max(0.01, ech.duree)) * 100)}%`;
      (elJauge.lastElementChild as HTMLElement).textContent = ech.attaquant === 1 ? 'Réponds !' : `${lui.def.nom} répond…`;
      elJauge.classList.toggle('a-moi', ech.attaquant === 1);
    }
    let etiquette = '';
    if (phase === 'fenetre' && e.echange!.attaquant === 1) {
      const vue = vueDeLAttaque(niveau), a = e.echange!.choix.action;
      etiquette = vue === 'nom' ? libelleAction(lui.def.nation, a).local : vue === 'geste' && a !== 'lutte' && a !== 'souffle' ? `${NOM_FAMILLE[ACTIONS[a].famille]} !` : '!';
    } else if (e.souffle[1] > 0) etiquette = 'Il souffle';
    elEtiquette.hidden = !etiquette || !tapis;
    if (etiquette && tapis) {
      const p = tapis.tete(1);
      elEtiquette.textContent = etiquette;
      elEtiquette.style.left = `${p.x}px`; elEtiquette.style.top = `${p.y}px`;
    }
    racine.classList.toggle('je-souffle', e.souffle[0] > 0);
    racine.classList.toggle('reponse', jeReponds());
    racine.classList.toggle('loin', distanceLutteurs(e) > C.portee);
    dessinerTouches();
  };
  const boucle = (maintenant: number) => {
    if (fini) return;
    image = requestAnimationFrame(boucle);
    let reste = Math.min(0.25, (maintenant - avant) / 1000);
    avant = maintenant;
    let bougent: [boolean, boolean] = [false, false];
    // Le départ : après l'écran de chargement, quand les deux modèles sont là (ou au bout d'un délai), « Prêts ? Luttez ! ».
    if (!parti) {
      const attendu = maintenant - ouvert, charge = !document.querySelector('.ch-barre');
      if (charge && pretDepuis === 0 && ((tapis && tapis.modeles().every(Boolean)) || attendu > E.attenteModelesMs)) { pretDepuis = maintenant; message('Prêts ?', E.departMs); }
      if (pretDepuis && maintenant - pretDepuis >= E.departMs) { parti = true; message('Luttez !', 900); }
      reste = 0;
    }
    // Des pas courts : les règles restent les mêmes quelle que soit la vitesse d'affichage du téléphone.
    while (reste > 1e-4 && !e.combat.termine) { const dt = Math.min(0.05, reste); bougent = pas(dt); reste -= dt; }
    afficher(bougent);
    if (e.combat.termine && !finDemandee) {
      finDemandee = true;
      setTimeout(() => {
        if (fini || S.partie !== partie) return;
        partie.etat = e.combat;
        for (const l of e.combat.journal) {
          const m = l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/);
          if (m) S.scoresPeriodes.push([Number(m[1]), Number(m[2])]);
        }
        arreterTapis();
        suite();
      }, E.finMs);
    }
  };

  const partir = () => { if (location.hash && S.partie === partie && !e.combat.termine) { S.partie = null; arreterTapis(); } };
  window.addEventListener('hashchange', partir);
  q('.tapis-quitter').addEventListener('click', () => {
    if (!confirm('Abandonner le combat ? Il sera perdu (rien n\'est compté).')) return;
    S.partie = null;
    arreterTapis();
    location.hash = '#monde';
  });

  enCours = {
    arreter: () => {
      fini = true;
      cancelAnimationFrame(image);
      tapis?.arreter();
      window.removeEventListener('pointermove', bouge);
      window.removeEventListener('pointerup', leve);
      window.removeEventListener('pointercancel', leve);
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
