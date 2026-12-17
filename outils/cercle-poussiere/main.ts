// La maquette du Cercle de Poussière (combats 3D, lot 2 ; Corentin, 16/12/2026) : un combat éclair contre Malik sur la plage. L'écran
// est celui du jeu (src/page/duel/ecran-duel.ts, le même que le duel en ligne) ; cette page ne garde que la carte : le style, le niveau
// de Malik, la revanche. Construction : node outils/cercle-poussiere/construire.mjs → dist/ (artifact privé).
import { REGLES, avecGrade, trouverLutteur } from '../../src/moteur/config';
import { creerHasard } from '../../src/moteur/hasard';
import { atoutsDeCarte, duelNeuf, NIVEAUX_DUEL, STYLES_DUEL, type StyleDuel } from '../../src/moteur/duel-eclair';
import { lancerDuel } from '../../src/monde/scene-duel';
import { prechargerPrise } from '../../src/monde/scene-clip';
import { conseilApresDefaite, monterDuel, PRISES_DU_DUEL } from '../../src/page/duel/ecran-duel';
import { piloteSolo, type PiloteSolo } from '../../src/page/duel/pilote-solo';
import { piloteLigne } from '../../src/page/duel/pilote-ligne';
import { HoteDuel, InviteDuel, encoderMessageDuel, lireMessageHoteDuel, lireMessageInviteDuel, type GesteDuel } from '../../src/moteur/duel-ligne';
import type { EtatDuel } from '../../src/moteur/duel-eclair';

const D = REGLES.combat3d.duel;
// Les cartes des deux lutteurs : « Mon lutteur » au départ, et la vraie carte de Malik, plus rare à chaque niveau.
const M = REGLES.monLutteur.depart, MOI = atoutsDeCarte({ enduranceMax: M.endurance, force: M.force, recuperation: M.recuperation });
const malik = (n: number) => ({ atouts: atoutsDeCarte(avecGrade(trouverLutteur(REGLES.malik.carte), NIVEAUX_DUEL[n].grade)), style: REGLES.cerveau.stylesMonde.personnages.malik as StyleDuel });
let graine = Date.now() % 2 ** 31, hasard = creerHasard(graine), niveau = 0, style: StyleDuel = 'technicien', premier = true;
let pilote: PiloteSolo | null = null;

const ecran = monterDuel(document.getElementById('page')!, {
  adversaire: 'Malik', scene: (c) => lancerDuel(c, { decor: location.hash === '#plage' ? 'plage' : 'club' }), hasard: () => hasard(), // Malik au club (17/12/2026) ; « #plage » : la plage
  fin: (f) => {
    if (enLigne) { enLigne.revancheProposee = true; return ecran.carte({ sur: `Toi ${f.e.score.points[0]} – ${f.e.score.points[1]} Robot`, titre: f.gagne ? 'Victoire' : 'Défaite', texte: f.gagne ? 'Tu as battu le robot, en ligne.' : conseilApresDefaite(f), bouton: 'Revanche', second: 'Contre Malik', regles: false }); }
    const plusFort = f.gagne && niveau < NIVEAUX_DUEL.length - 1;
    if (plusFort) niveau++;
    carte(f.gagne ? 'Victoire' : 'Défaite', f.gagne ? (plusFort ? `Malik veut sa revanche. Cette fois, il est ${NIVEAUX_DUEL[niveau].nom.toLowerCase()}.` : 'Tu as battu le Malik le plus fort.') : conseilApresDefaite(f), f.gagne && plusFort ? 'Suivant' : 'Revanche', `Toi ${f.e.score.points[0]} – ${f.e.score.points[1]} Malik`);
  },
});
const montrerNiveaux = ecran.groupe('niveaux', NIVEAUX_DUEL.map((N, i) => ({ nom: N.nom, valeur: i as number })), () => niveau, (i) => { niveau = i; if (ecran.page.dataset.etape === 'fin') { ecran.el('texte').textContent = `Malik ${NIVEAUX_DUEL[i].nom.toLowerCase()} t’attend.`; ecran.el('lancer').textContent = 'Revanche'; } });
const montrerStyles = ecran.groupe('styles', STYLES_DUEL.map((s) => ({ nom: D.styles[s].nom, valeur: s })), () => style, (s) => { style = s; ecran.el('phrase').textContent = D.styles[s].phrase; });
function carte(titre: string, texte: string, bouton: string, sur: string) {
  ecran.carte({ sur, titre, texte, bouton, second: 'En ligne (essai)' }); ecran.el('phrase').textContent = D.styles[style].phrase; montrerNiveaux(); montrerStyles();
}
ecran.surBouton(() => {
  if (enLigne) { enLigne.invite.revanche(); return; }
  graine = (graine * 16807 + 11) % 2 ** 31; hasard = creerHasard(graine);
  pilote = piloteSolo(duelNeuf(hasard, { niveau, style, atouts: MOI, adversaire: malik(niveau) }), hasard);
  void ecran.commencer(pilote, premier); premier = false;
});
// ---------- Le duel en ligne, pour essayer sur un seul téléphone ----------
// Ce téléphone est l'INVITÉ (le vrai dialogue du jeu : src/moteur/duel-ligne.ts) ; l'HÔTE tourne dans la page, joué par un robot.
// Entre les deux, un faux réseau : 0,12 s de retard en moyenne, un message sur vingt perdu. Comme deux téléphones, sans internet.
interface EnLigne { hote: HoteDuel; invite: InviteDuel; partie: number; revancheProposee: boolean; arreter: () => void }
let enLigne: EnLigne | null = null;
function essayerEnLigne() {
  const hasardRobot = creerHasard(graine + 7), gestes: GesteDuel[] = [];
  const hote = new HoteDuel({ atouts: MOI, style: 'technicien', niveau }, creerHasard(graine + 3), 'Robot'), invite = new InviteDuel({ atouts: MOI, style, niveau }, 'Toi');
  const file: { a: number; vers: 'h' | 'i'; texte: string }[] = [];
  const poster = (vers: 'h' | 'i', texte: string, t: number) => { if (hasardRobot() > 0.05) file.push({ a: t + 0.12 * (0.6 + 0.8 * hasardRobot()), vers, texte }); };
  // Un robot « humain », selon le niveau choisi (Corentin, 17/12/2026 : il était trop rapide) : son temps pour toucher une zone qui
  // apparaît, sa justesse sur l'anneau, s'il laisse passer des zones, s'il tente la combinaison, s'il tourne.
  const R = [
    { reaction: 0.78, ecart: 0.16, vise: 0.2, passe: 0.45, combo: 0.15, tourne: 0.1 },
    { reaction: 0.62, ecart: 0.12, vise: 0.12, passe: 0.25, combo: 0.35, tourne: 0.2 },
    { reaction: 0.5, ecart: 0.09, vise: 0.07, passe: 0.1, combo: 0.55, tourne: 0.3 },
  ][niveau];
  let vise = ['', 0] as [string, number], scene = -1, image = 0;
  const bruit = (s: number) => (hasardRobot() + hasardRobot() + hasardRobot() - 1.5) * s * 2;
  const robot = (e: EtatDuel | null, t: number): GesteDuel | null => {
    if (!e) return null;
    if (e.phase === 'scene') { if (scene < 0) scene = t; if (t - scene > 2.2) hote.sceneFinie(); return null; } scene = -1;
    // Se défendre : le temps de voir la zone et d'y poser le doigt.
    if (e.phase === 'defense' && e.echange!.qui !== 0) { const d = e.defense!, k = `d${e.echanges.length}-${d.rang}`; if (vise[0] !== k) vise = [k, Math.max(R.reaction + bruit(R.ecart), d.duree * D.pic + bruit(R.vise))]; return d.age >= 0 && d.age >= vise[1] ? { g: 't', c: d.cibles[d.rang] } : null; }
    // Sa combinaison : il la tente parfois, avec le même temps de réaction.
    const c = e.phase === 'signe' && e.signe!.qui === 0 ? e.signe!.combo : null;
    if (c && !c.fin) { const k = `c${e.echanges.length}-${c.rang}`; if (vise[0] !== k) vise = [k, c.rang === 0 && hasardRobot() > R.combo ? Infinity : Math.max(R.reaction + bruit(R.ecart), c.duree * D.pic + bruit(R.vise))]; return c.age >= 0 && c.age >= vise[1] ? { g: 't', c: c.cibles[c.rang] } : null; }
    if (e.phase === 'signe' && e.signe!.qui !== 0) { const k = `s${e.echanges.length}`; if (vise[0] !== k && e.signe!.age > 0.45) { vise = [k, 0]; if (hasardRobot() < R.tourne) return { g: 'b' }; } return null; }
    const o = e.phase === 'garde' ? e.deux![0].ouverture : null; if (!o) return null;
    const k = `o${e.deux![0].n}`; if (vise[0] !== k) vise = [k, hasardRobot() < R.passe ? Infinity : o.duree * D.pic + bruit(R.vise)];
    return o.age >= vise[1] ? { g: 't', c: o.cible } : null;
  };
  const tic = () => {
    image = requestAnimationFrame(tic);
    const t = performance.now() / 1000;
    for (let i = 0; i < file.length;) if (file[i].a <= t) { const m = file.splice(i, 1)[0]; if (m.vers === 'h') { const x = lireMessageInviteDuel(m.texte); if (x) hote.recevoir(x, t); } else { const x = lireMessageHoteDuel(m.texte); if (x) invite.recevoir(x, t); } } else i++;
    if (hote.phase === 'fin' && enLigne?.revancheProposee) hote.revanche();
    const g = hote.phase === 'duel' ? robot(hote.etat, t) : null; if (g) gestes.push(g);
    hote.avancer(t, gestes.splice(0));
    const mh = hote.message(t); if (mh) poster('i', encoderMessageDuel(mh), t);
    const mi = invite.message(t); if (mi) poster('h', encoderMessageDuel(mi), t);
    if ((invite.phase === 'depart' || invite.phase === 'duel') && enLigne && invite.partie !== enLigne.partie) {
      enLigne.partie = invite.partie; enLigne.revancheProposee = false; ecran.nommer('Robot');
      void ecran.commencer(piloteLigne(null, invite, []), premier); premier = false;
    }
  };
  enLigne = { hote, invite, partie: 0, revancheProposee: false, arreter: () => cancelAnimationFrame(image) };
  ecran.carte({ sur: 'Essai en ligne', titre: 'Connexion…', texte: 'Le robot joue l’autre téléphone, à travers un faux réseau (0,12 s de retard).', bouton: null, second: null });
  image = requestAnimationFrame(tic);
}
ecran.surSecond(() => {
  if (enLigne) { enLigne.arreter(); enLigne = null; ecran.nommer('Malik'); carte('Malik', `Un combat éclair : ${REGLES.combat3d.styles[D.style].victoirePoints} points ou ${D.dureeS} secondes.`, 'Défier', location.hash === '#plage' ? 'Lutte de plage · Île du Sable' : 'Maison du club · le dojo'); return; }
  essayerEnLigne();
});
carte('Malik', `Un combat éclair : ${REGLES.combat3d.styles[D.style].victoirePoints} points ou ${D.dureeS} secondes.`, 'Défier', location.hash === '#plage' ? 'Lutte de plage · Île du Sable' : 'Maison du club · le dojo');
void ecran.scene.prets().then(async () => {
  ecran.etape('accueil');
  // Les prises arrivent ensuite, une par une : la première part sans attendre.
  for (const a of PRISES_DU_DUEL()) await prechargerPrise(a);
});
// Pour les essais.
(window as unknown as { __duel?: object }).__duel = {
  scene: ecran.scene, etat: () => pilote?.etat(), mettre: (x: object) => pilote?.mettre(x), tirer: (h: () => number) => { hasard = h; pilote?.tirer(h); },
  viser: (z: string) => (ecran.page.querySelector(`.cp-zone[aria-label]`) && [...ecran.page.querySelectorAll<HTMLButtonElement>('.cp-zone')].find((b) => b.getAttribute('aria-label') === { tete: 'Tête', bras: 'Bras', taille: 'Taille', jambes: 'Jambes', pression: 'Pousse !', pivot: 'Pivote !' }[z])?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))),
};
