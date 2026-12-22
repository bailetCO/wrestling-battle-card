// F3 bis (Corentin, QCM J7 à J9 du 22/12/2026) : le Tapis Libre à deux quand un joueur quitte l'appli.
// - J7 : l'invité quitte l'appli moins de 10 s : l'ordinateur joue à sa place (avant : son lutteur s'arrêtait) ; il reprend la main
//   dès son retour. J7 bis : sa dernière commande vaut toujours 0,3 s (inchangé).
// - J8 : celui qui revient après plus de 10 s lit « Tu as quitté le jeu trop longtemps : combat interrompu, il ne compte pas. »
// - J9 (choix (a)) : en classé, partir plus de 10 s est un abandon (−7) ; celui qui reste gagne par abandon s'il a reçu le signal du
//   départ ; une simple coupure de réseau ne compte pour personne.
// Et le choix (b) pour le classé aux cartes contre l'ordinateur : 5 min d'absence (assez pour « Rafraîchir ») = abandon −10.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES, RAFRAICHIR } from '../src/moteur/config';
import { creerHasard } from '../src/moteur/hasard';
import { encoderLigne, HoteLibre, InviteLibre, lireMessageHoteLibre, lireMessageInviteLibre, type Profil, type ReglageLigne } from '../src/moteur/tapis-libre-ligne';
import type { Evenement } from '../src/moteur/tapis-libre';
import { delaiAbsenceOrdiMin, texteAbandonCompte } from '../src/page/engagement';
import { resultatLigne, type VueFinLigne } from '../src/moteur/tapis-deux-compte';

const L = REGLES.combat3d.tapisLibre.ligne;
const profil = (nom: string): Profil => ({ nom, modele: 'aventurier-sport', tag: 'WBC', couleurs: ['#102040', '#f6d27a'], celebration: 'victoire-poings' });
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

/** L'hôte et l'invité reliés par un fil sans retard ; `muet` : la page de l'invité ne parle plus. */
function salle(reglage: ReglageLigne = { mode: 'libre' }) {
  const hote = new HoteLibre(profil('Hôte'), creerHasard(11), reglage), invite = new InviteLibre(profil('Invité'));
  hote.pret(); invite.pret = true;
  const vus: Evenement[] = [];
  const s = { t: 0, joy: { x: 0, z: 0 }, muet: false, hoteMuet: false };
  const image = (dt = 1 / 60) => {
    s.t += dt;
    const m = invite.message(s.t, s.joy.x, s.joy.z);
    if (m && !s.muet) hote.recevoir(lireMessageInviteLibre(encoderLigne(m))!, s.t);
    vus.push(...hote.avancer(s.t, { x: 0, z: 0, touches: [] }));
    const h = hote.message(s.t);
    if (h && !s.hoteMuet) invite.recevoir(lireMessageHoteLibre(encoderLigne(h))!, s.t);
  };
  const pendant = (sec: number) => { const fin = s.t + sec; while (s.t < fin) image(); };
  for (let i = 0; i < 60 * 8 && !(hote.phase === 'combat' && hote.etat?.phase === 'debout'); i++) image();
  assert.equal(hote.phase, 'combat');
  return { hote, invite, s, vus, image, pendant };
}

describe('J7 : l’invité quitte l’appli, l’ordinateur joue à sa place', () => {
  it('les réglages : son niveau (config.ts), et 0,3 s pour sa dernière commande (J7 bis, inchangé)', () => {
    assert.equal(L.commandeMaxS, 0.3);
    assert.equal(L.remplacant.niveau, 1);
    assert.equal(L.remplacant.niveauReflexe, 6);
    assert.ok(L.remplacant.niveau < REGLES.combat3d.tapisLibre.niveaux.length);
    assert.ok(L.remplacant.niveauReflexe < REGLES.combat3d.tapisLibre.reflexe.niveaux.length);
  });
  it('il le dit en partant : l’ordinateur prend la main tout de suite, et son lutteur bouge (il n’attend pas, figé)', () => {
    const p = salle();
    p.hote.recevoir(lireMessageInviteLibre(encoderLigne(p.invite.cacher(p.s.t)))!, p.s.t);
    p.s.muet = true;
    p.image();
    assert.equal(p.hote.remplace, true);
    const a = { ...p.hote.etat!.l[1].pos };
    p.pendant(4);
    const b = p.hote.etat!.l[1].pos;
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.1, 'l’ordinateur le fait lutter');
    assert.equal(p.hote.phase, 'combat');
  });
  it('il revient : il reprend la main dès son premier message', () => {
    const p = salle();
    p.hote.recevoir(lireMessageInviteLibre(encoderLigne(p.invite.cacher(p.s.t)))!, p.s.t);
    p.s.muet = true;
    p.pendant(3);
    assert.equal(p.hote.remplace, true);
    p.invite.revenir(p.s.t); p.s.muet = false;
    p.pendant(0.2);
    assert.equal(p.hote.remplace, false);
    assert.equal(p.invite.message(p.s.t + 1, 0, 0, true)!.cache, false);
  });
  it('style Réflexe : sa défense devient automatique tant que l’ordinateur joue, puis redevient la sienne', () => {
    const p = salle({ mode: 'reflexe' });
    assert.deepEqual(p.hote.etat!.manuel, [true, true]);
    p.hote.recevoir(lireMessageInviteLibre(encoderLigne(p.invite.cacher(p.s.t)))!, p.s.t);
    p.s.muet = true;
    p.image();
    assert.deepEqual(p.hote.etat!.manuel, [true, false]);
    p.invite.revenir(p.s.t); p.s.muet = false;
    p.pendant(0.2);
    assert.deepEqual(p.hote.etat!.manuel, [true, true]);
  });
});

describe('J9 : départ ou coupure ? le signal voyage dans les messages', () => {
  it('l’invité parti plus de 10 s après l’avoir dit : un départ ; muet sans rien dire : une coupure ; l’invité reçoit le motif', () => {
    const p = salle();
    p.hote.recevoir(lireMessageInviteLibre(encoderLigne(p.invite.cacher(p.s.t)))!, p.s.t);
    p.s.muet = true;
    p.pendant(L.absenceS + 0.5);
    assert.equal(p.hote.phase, 'fin');
    assert.equal(p.hote.abandon, 1);
    assert.equal(p.hote.finPar, 'depart');
    assert.equal(p.invite.finPar, 'depart'); // l'hôte le lui dit (il lit ses messages à son retour)
    const q = salle();
    q.s.muet = true;
    q.pendant(L.absenceS + 0.5);
    assert.equal(q.hote.abandon, 1);
    assert.equal(q.hote.finPar, 'coupure');
  });
  it('une fin normale, un bouton « quitter » : leur motif aussi', () => {
    const p = salle();
    p.hote.quitter();
    assert.equal(p.hote.finPar, 'quitte');
    const q = salle();
    q.invite.quitter(); q.pendant(0.2);
    assert.equal(q.hote.finPar, 'quitte');
  });
  it('relecture : l’hôte revenu après 5 s n’a pas l’air d’entendre l’invité muet (l’ordinateur ne le reprend pas)', () => {
    const p = salle();
    p.s.t += 5; // sa page était cachée : rien n'a été lu ni calculé
    p.hote.reprendre(p.s.t);
    p.hote.avancer(p.s.t + 1 / 60, { x: 0, z: 0, touches: [] });
    assert.equal(p.hote.remplace, false);
    assert.equal(p.hote.phase, 'combat');
  });
  it('l’hôte revenu après plus de 10 s : c’est lui qui est parti (motif « parti »), dit à l’invité', () => {
    const p = salle();
    p.hote.revenuTropTard();
    assert.equal(p.hote.finPar, 'parti');
    assert.equal(p.hote.abandon, 0);
    p.pendant(0.2);
    assert.equal(p.invite.finPar, 'parti');
  });
  it('relecture : l’invité revenu laisse à l’hôte le temps de se faire entendre avant de le croire perdu', () => {
    const p = salle();
    p.s.hoteMuet = true; p.s.muet = true;
    p.s.t += 12; // sa page cachée n'a rien lu
    p.invite.revenir(p.s.t);
    assert.equal(p.invite.hotePerdu(p.s.t), false);
    assert.equal(p.invite.hotePerdu(p.s.t + L.silenceS + 0.1), true);
  });
  it('l’hôte qui quitte l’appli le dit à l’invité, et plus après son retour', () => {
    const p = salle();
    const m = p.hote.cacher(p.s.t)!;
    assert.equal(m.cache, true);
    p.invite.recevoir(lireMessageHoteLibre(encoderLigne(m))!, p.s.t);
    assert.equal(p.invite.hoteCache, true);
    p.hote.reprendre(p.s.t + 1);
    p.pendant(0.3);
    assert.equal(p.invite.hoteCache, false);
  });
  it('un message sans le champ (version d’avant) se lit comme « pas parti »', () => {
    const i = JSON.parse(encoderLigne(new InviteLibre(profil('I')).message(1, 0, 0, true)!));
    delete i.cache;
    assert.equal(lireMessageInviteLibre(JSON.stringify(i))!.cache, false);
  });
});

describe('J8 et J9 : la page', () => {
  const page = lire('page/ecrans/tapis-libre-ligne.ts');
  const jeu = lire('page/tapis-libre/jeu.ts');
  it('revenu après plus de 10 s en pleine partie : l’hôte arrête le combat (« parti ») ; l’invité le note pour cette partie', () => {
    assert.match(page, /const t = maintenant\(\), loin = cacheA !== null && t - cacheA > L\.absenceS && \(phaseVue === 'depart' \|\| phaseVue === 'combat'\);/);
    assert.match(page, /if \(invite\) \{ invite\.revenir\(t\); if \(loin\) revenuTard = invite\.partie; \}/);
    assert.match(page, /else \{ hote!\.reprendre\(t\); if \(loin\) hote!\.revenuTropTard\(\); \}/);
  });
  it('le résultat vient d’une seule règle (resultatLigne), avec le motif dit par l’hôte', () => {
    assert.match(page, /resultat: \(\) => resultatLigne\(\{/);
    assert.match(page, /finPar: hote \? hote\.finPar : invite!\.finPar/);
    assert.match(page, /commencee: partieVue >= 0 && partieVue === \(hote \? hote\.partie : invite!\.partie\)/);
    assert.match(page, /revenuTard: !!invite && revenuTard === invite\.partie/);
  });
  it('l’écran de fin : les textes de Corentin, sans répéter « il ne compte pas »', () => {
    assert.equal(L.parti.texte, 'Tu as quitté le jeu trop longtemps : combat interrompu, il ne compte pas.');
    assert.match(jeu, /x\.parti \? \(x\.raison === 'abandon' \? 'parti-abandon' : 'parti'\)/);
    assert.match(jeu, /if \(parti\) id\('texte'\)\.textContent = abandonParti \? PARTI\.texteClasse : PARTI\.texte;/);
    assert.match(jeu, /if \(plus && !\(parti && !abandonParti\)\)/);
  });
  it('chez l’hôte, l’écran dit que l’ordinateur joue à la place de l’invité', () => {
    assert.match(page, /muet: hote\.phase === 'combat' && hote\.remplace/);
    assert.match(jeu, /M\.invite \? 'On attend' : 'L’ordinateur joue à sa place'/);
  });
});

describe('Choix (b) : classé aux cartes contre l’ordinateur laissé en arrière-plan', () => {
  it('le délai est celui de « Rafraîchir » (5 min), plus court que les 10 min de la reprise', () => {
    assert.equal(RAFRAICHIR.absenceMin, 5);
    assert.equal(delaiAbsenceOrdiMin(), 5);
    assert.match(texteAbandonCompte(true, false, delaiAbsenceOrdiMin()).sousTitre, /plus de 5 minutes/);
  });
  it('le retour dans l’appli l’utilise (avant « Rafraîchir », qui annulerait le combat sans rien compter)', () => {
    assert.match(lire('page/ecrans/abandon-classe.ts'), /maintenant - cacheA > delaiAbsenceOrdiMin\(\) \* 60_000 && combatOrdiEnCours\(\)/);
  });
});

describe('resultatLigne : qui a fini comment (relecture du 22/12/2026)', () => {
  const vue = (x: Partial<VueFinLigne>): VueFinLigne => ({ hote: false, classe: true, commencee: true, finPar: null, vainqueurEstMoi: false, hotePerdu: false, hoteCache: false, revenuTard: false, ...x });
  it('J9 : celui qui part est en abandon (classé) ; entre amis, combat interrompu, rien ne compte', () => {
    assert.deepEqual(resultatLigne(vue({ hote: true, finPar: 'parti' })), { gagne: false, raison: 'abandon', parti: true });
    assert.deepEqual(resultatLigne(vue({ hote: true, finPar: 'parti', classe: false })), { gagne: false, raison: 'coupure', parti: true });
    assert.deepEqual(resultatLigne(vue({ finPar: 'depart' })), { gagne: false, raison: 'abandon', parti: true });
  });
  it('J9 : celui qui reste gagne par abandon seulement s’il sait que l’autre a quitté l’appli', () => {
    assert.deepEqual(resultatLigne(vue({ hote: true, finPar: 'depart' })), { gagne: true, raison: 'abandon' });
    assert.deepEqual(resultatLigne(vue({ hote: true, finPar: 'coupure' })), { gagne: true, raison: 'coupure' });
    assert.deepEqual(resultatLigne(vue({ finPar: 'parti' })), { gagne: true, raison: 'abandon' });
    assert.deepEqual(resultatLigne(vue({ hotePerdu: true, hoteCache: true })), { gagne: true, raison: 'abandon' });
    assert.deepEqual(resultatLigne(vue({ hotePerdu: true })), { gagne: false, raison: 'coupure' });
    assert.deepEqual(resultatLigne(vue({ hote: true, finPar: 'depart', classe: false })), { gagne: true, raison: 'coupure' });
  });
  it('défaut 1 : parti 12 s, mais le combat a fini normalement pendant ce temps : le vrai résultat compte', () => {
    assert.deepEqual(resultatLigne(vue({ finPar: 'combat', revenuTard: true, vainqueurEstMoi: true })), { gagne: true, raison: 'combat' });
    assert.deepEqual(resultatLigne(vue({ finPar: 'combat', revenuTard: true })), { gagne: false, raison: 'combat' });
  });
  it('défaut 1 : l’hôte a touché « Abandonner » pendant l’absence de l’invité : l’invité gagne, il n’est pas « parti »', () => {
    assert.deepEqual(resultatLigne(vue({ finPar: 'quitte', revenuTard: true, vainqueurEstMoi: true })), { gagne: true, raison: 'abandon' });
  });
  it('défaut 3 : une coupure de réseau n’est pas un départ, sauf pour celui qui sait être parti', () => {
    assert.deepEqual(resultatLigne(vue({ finPar: 'coupure' })), { gagne: false, raison: 'coupure' });
    assert.deepEqual(resultatLigne(vue({ finPar: 'coupure', revenuTard: true })), { gagne: false, raison: 'abandon', parti: true });
    assert.deepEqual(resultatLigne(vue({ hotePerdu: true, revenuTard: true })), { gagne: false, raison: 'abandon', parti: true });
  });
  it('défaut 2 : pendant le compte à rebours, partir ne coûte rien (pas de −7 avant le coup d’envoi)', () => {
    assert.deepEqual(resultatLigne(vue({ hote: true, finPar: 'parti', commencee: false })), { gagne: false, raison: 'coupure', parti: true });
    assert.deepEqual(resultatLigne(vue({ finPar: 'depart', commencee: false })), { gagne: false, raison: 'coupure', parti: true });
  });
});
