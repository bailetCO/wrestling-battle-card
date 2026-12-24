// Le duel éclair et le combat au chrono en ligne, mesurés sur le vrai relais (23/12/2026). Pas d'écran : les vraies règles du dialogue
// (HoteDuel/InviteDuel, HoteTapis/InviteTapis), deux connexions par salle comme deux téléphones, des joueurs simulés, 60 images par seconde.
// Noms neutres, rien n'est gardé sur le relais. « avant » : les réglages d'avant le 23/12/2026 ; « apres » : ceux de src/moteur/config.ts.
//   npx tsx outils/mesure-relais/duel-et-chrono.ts avant 60
// Pour la défense au duel : 5 salles de duel sans chrono, et l'attente à essayer (secondes ; sinon celle du jeu).
//   npx tsx outils/mesure-relais/duel-et-chrono.ts apres 360 5 0.35
import mqtt from 'mqtt';
import { REGLES } from '../../src/moteur/config';
import { creerHasard } from '../../src/moteur/hasard';
import { memoireTapis, deciderTapis } from '../../src/moteur/cerveau-tapis';
import type { EtatChrono } from '../../src/moteur/combat-chrono';
import type { EtatDuel } from '../../src/moteur/duel-eclair';
import { HoteDuel, InviteDuel, PROFIL_MOYEN, encoderMessageDuel, lireMessageHoteDuel, lireMessageInviteDuel, type GesteDuel } from '../../src/moteur/duel-ligne';
import { HoteTapis, InviteTapis, cleDeChoix, encoderMessage, lireMessageHote, lireMessageInvite } from '../../src/moteur/tapis-ligne';
import type { Joueur } from '../../src/moteur/types';

const [reglage = 'apres', duree = '60', duels = '', attente = ''] = process.argv.slice(2), S = Number(duree), RELAIS = 'wss://broker.emqx.io:8084/mqtt';
type Chiffres = { envoiHoteHz: number; envoiInviteHz: number };
const D = REGLES.combat3d.duel, LD = D.deux.ligne as Chiffres, LC = REGLES.combatChrono.ligne as Chiffres;
if (reglage === 'avant') { LD.envoiHoteHz = 15; LD.envoiInviteHz = 20; LC.envoiInviteHz = 15; }
if (attente) (D.deux as { graceDefenseS: number }).graceDefenseS = Number(attente);

const heure = () => performance.now() / 1000;
const attendre = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
const quantile = (l: number[], q: number) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(q * l.length))] ?? 0;

/** Un sens du dialogue : ce qui part, ce qui arrive, quand. */
class Sens {
  partis = new Map<number, number>(); arrives: [number, number][] = [];
  resume(nom: string, debut: number, fin: number): string {
    const p = [...this.partis].filter(([, t]) => t >= debut && t < fin - 1.5), vus = new Set(this.arrives.map(([n]) => n)), perdus = p.filter(([n]) => !vus.has(n)).length;
    const a = this.arrives.filter(([, t]) => t >= debut && t < fin), trous = a.slice(1).map(([, t], k) => t - a[k][1]), delais = a.map(([n, t]) => t - this.partis.get(n)!);
    return `${nom} : ${(p.length / (fin - 1.5 - debut)).toFixed(1)} envoyés/s, perdus ${Math.round((100 * perdus) / p.length)} % ; délai ${Math.round(1000 * quantile(delais, 0.5))} ms (95 % : ${Math.round(1000 * quantile(delais, 0.95))}) ; attentes de plus de 0,3 s : ${trous.filter((x) => x > 0.3).length} (la plus longue ${Math.round(1000 * Math.max(0, ...trous))} ms)`;
  }
}
async function telephone(ecoute: string, recevoir: (texte: string) => void) {
  const c = mqtt.connect(RELAIS, { connectTimeout: 8000, reconnectPeriod: 0 });
  await new Promise<unknown>((ok, ko) => { c.once('connect', ok); c.once('error', ko); setTimeout(() => ko(new Error('pas de connexion')), 9000); });
  c.on('message', (_, m) => recevoir(String(m))); await new Promise<unknown>((ok) => c.subscribe(ecoute, { qos: 0 }, ok));
  return c;
}
const sujet = () => `essai-mesure/${Math.random().toString(36).slice(2, 12)}`;

/** Le joueur simulé des tests du duel (tests/duel-ligne.test.ts) : 0,5 s pour toucher une zone qui apparaît. */
function robotDuel(graine: number, q: 0 | 1) {
  const b = creerHasard(graine), gauss = (s: number) => (b() + b() + b() - 1.5) * s * 2; let vise: [string, number] = ['', 0], signe = '';
  return (e: EtatDuel | null): GesteDuel | null => {
    if (!e) return null;
    if (e.phase === 'defense' && e.echange!.qui !== q) {
      const d = e.defense!, k = `d${e.echanges.length}-${d.rang}`; if (vise[0] !== k) vise = [k, Math.max(0.5 + gauss(0.1), d.duree * D.pic + gauss(0.04))];
      return d.age >= 0 && d.age >= vise[1] ? { g: 't', c: d.cibles[d.rang] } : null;
    }
    if (e.phase === 'signe' && e.signe!.qui !== q) { const k = `s${e.echanges.length}-${e.signe!.plan.cible}`; if (signe !== k && e.signe!.age > 0.3) { signe = k; if (b() < 0.3) return { g: 'b' }; } return null; }
    const o = e.phase === 'garde' ? e.deux![q].ouverture : null; if (!o) return null;
    const k = `o${e.deux![q].n}`; if (vise[0] !== k) vise = [k, o.duree * D.pic + gauss(0.04)];
    return o.age >= vise[1] ? { g: 't', c: o.cible } : null;
  };
}

async function salleDuel(k: number) {
  const base = sujet(), etats = new Sens(), gestes = new Sens(), profil = { ...PROFIL_MOYEN, niveau: 1 }, bilan = { duels: 0, defenses: [0, 0], arretees: [0, 0], gagnes: [0, 0] };
  const hote = new HoteDuel(profil, creerHasard(Date.now() % 1e6 + k), 'Essai A'), invite = new InviteDuel(profil, 'Essai B'), rH = robotDuel(k + 1, 0), rI = robotDuel(k + 2, 1), scene = [-1, -1];
  const ch = await telephone(`${base}/i`, (x) => { const m = lireMessageInviteDuel(x)!; gestes.arrives.push([m.n, heure()]); hote.recevoir(m, heure()); });
  const ci = await telephone(`${base}/h`, (x) => { const m = lireMessageHoteDuel(x)!; etats.arrives.push([m.n, heure()]); invite.recevoir(m, heure()); });
  let compte = -1;
  const image = () => {
    const t = heure(), gh = hote.phase === 'duel' ? rH(hote.etat) : null; hote.avancer(t, gh ? [gh] : []);
    if (invite.phase === 'duel') { const g = rI(invite.etat(t)); if (g) invite.jouer(g, t); }
    const eh = hote.etat, ei = invite.etat(t); // chaque écran joue une prise pendant 2,5 s
    if (eh?.phase === 'scene') { if (scene[0] < 0) scene[0] = t; if (t - scene[0] > 2.5) hote.sceneFinie(); } else scene[0] = -1;
    if (ei?.phase === 'scene') { if (scene[1] < 0) scene[1] = t; if (t - scene[1] > 2.5) invite.sceneFinie(t); } else scene[1] = -1;
    if (hote.phase === 'fin' && compte !== hote.partie) {
      compte = hote.partie; bilan.duels++; const v = hote.vainqueur(); if (v !== null) bilan.gagnes[v]++;
      for (const x of hote.etat!.echanges) { const d = 1 - x.qui; bilan.defenses[d]++; if (x.issue !== 'passe') bilan.arretees[d]++; }
    }
    if (hote.phase === 'fin') hote.revanche(); if (invite.phase === 'fin') invite.revanche();
    hote.faits(); invite.faits();
    const mh = hote.message(t); if (mh) { etats.partis.set(mh.n, t); ch.publish(`${base}/h`, encoderMessageDuel(mh), { qos: 0 }); }
    const mi = invite.message(t); if (mi) { gestes.partis.set(mi.n, t); ci.publish(`${base}/i`, encoderMessageDuel(mi), { qos: 0 }); }
  };
  return { nom: 'Duel éclair', image, etats, gestes, bilan, fermer: () => { ch.end(true); ci.end(true); } };
}

async function salleChrono(k: number) {
  const base = sujet(), etats = new Sens(), gestes = new Sens(), b = creerHasard(k), rien = { vitesse: { x: 0, z: 0 }, touches: [] as string[] };
  let hote = new HoteTapis('usa-explosif', creerHasard(k)), invite = new InviteTapis('usa-explosif'), mem = [memoireTapis(), memoireTapis()], decale = 0, salle = 0;
  const ch = await telephone(`${base}/i`, (x) => { const [s, texte] = [Number(x[0]), x.slice(1)], m = lireMessageInvite(texte)!; if (s !== salle % 10) return; gestes.arrives.push([m.n + decale, heure()]); hote.recevoir(m, heure()); });
  const ci = await telephone(`${base}/h`, (x) => { const [s, texte] = [Number(x[0]), x.slice(1)], m = lireMessageHote(texte)!; if (s !== salle % 10) return; etats.arrives.push([m.n + decale, heure()]); invite.recevoir(m, heure()); });
  const decider = (e: EtatChrono | null, j: Joueur) => {
    if (!e) return rien;
    const d = deciderTapis(e, j, 'normal', null, mem[j], 1 / 60, b); mem[j] = d.memoire; const c = d.repondre ?? d.lancer;
    return { vitesse: d.vitesse, touches: d.souffler ? ['souffle'] : c ? [cleDeChoix(c)] : [] };
  };
  const image = () => {
    const t = heure();
    if (hote.phase === 'fin') { salle++; decale += 1e6; hote = new HoteTapis('usa-explosif', creerHasard(k + salle)); invite = new InviteTapis('usa-explosif'); mem = [memoireTapis(), memoireTapis()]; }
    hote.avancer(t, hote.phase === 'combat' ? decider(hote.etat, 0) : rien);
    const lui = invite.phase === 'combat' ? decider(invite.etat(t), 1) : rien; for (const c of lui.touches) invite.jouer(c);
    const mi = invite.message(t, lui.vitesse); if (mi) { gestes.partis.set(mi.n + decale, t); ci.publish(`${base}/i`, `${salle % 10}${encoderMessage(mi)}`, { qos: 0 }); }
    const mh = hote.message(t); if (mh) { etats.partis.set(mh.n + decale, t); ch.publish(`${base}/h`, `${salle % 10}${encoderMessage(mh)}`, { qos: 0 }); }
  };
  return { nom: 'Combat au chrono', image, etats, gestes, bilan: null, fermer: () => { ch.end(true); ci.end(true); } };
}

const salles: { nom: string; image: () => void; etats: Sens; gestes: Sens; bilan: { duels: number; defenses: number[]; arretees: number[]; gagnes: number[] } | null; fermer: () => void }[] = [];
for (let k = 1; k <= Number(duels || 3); k++) salles.push(await salleDuel(10 * k));
if (!duels) salles.push(await salleChrono(40));
const debut = heure() + 1; let images = 0, prochaine = heure();
while (heure() < debut + S) { for (const s of salles) s.image(); if (heure() > debut) images++; prochaine = Math.max(heure(), prochaine + 1 / 60); await attendre(Math.max(0, prochaine - heure())); }
const fin = heure(); await attendre(1.5);
console.log(`Réglage « ${reglage} » · duel hôte ${LD.envoiHoteHz}, invité ${LD.envoiInviteHz} · chrono hôte ${LC.envoiHoteHz}, invité ${LC.envoiInviteHz} · défense attendue ${D.deux.graceDefenseS} s · ${S} s · ${Math.round(images / S)} images/s`);
for (const s of salles) {
  console.log(`${s.nom}\n  ${s.etats.resume('hôte → invité', debut, fin)}\n  ${s.gestes.resume('invité → hôte', debut, fin)}`);
  if (s.bilan) console.log(`  BILAN duels finis ${s.bilan.duels} ; gagnés hôte/invité ${s.bilan.gagnes.join('/')} ; prises arrêtées : hôte ${s.bilan.arretees[0]}/${s.bilan.defenses[0]}, invité ${s.bilan.arretees[1]}/${s.bilan.defenses[1]}`);
  s.fermer();
}
process.exit(0);
