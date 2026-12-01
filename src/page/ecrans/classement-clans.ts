// Onglet « Pôles Espoir » (ex-« Clans ») de l'écran Classement (étape C4, 30/11/2026) : les clans classés par points de
// guerre, pour la semaine en cours (en direct, places finales dès dimanche midi), la semaine dernière
// et le mois en cours (une semaine compte dans le mois de son dimanche). Les 50 premiers, et mon clan
// en bas s'il est plus loin. Règles et récompenses : functions/src/clans-regles.ts.

import {
  RECOMPENSES_GUERRE, RECOMPENSES_MOIS, RECOMPENSE_TOP_MOIS, TAILLE_CLASSEMENT, TOP_MOIS, classerGuerre, moisGuerre, phaseGuerre, semaineDe, JOUR,
} from '../../../functions/src/clans-regles';
import {
  clansDevant, lireClassementClans, lireClassementPuissance, lireLigneClan, lireLignePuissance, lireMonClan, puissanceDevant, type LigneClan, type LignePuissance, type PeriodeClans,
} from '../clan';
import { PALIERS_PUISSANCE, palierPuissance } from '../../../functions/src/puissance-clan';
import { echap } from './commun';

type VueClans = 'semaine' | 'derniere' | 'mois' | 'puissance';
let vueClans: VueClans = 'semaine';
const NOMS: Record<VueClans, string> = { semaine: 'Cette semaine', derniere: 'Semaine dernière', mois: 'Ce mois-ci', puissance: 'Puissance' };
const NOMS_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

function periode(v: Exclude<VueClans, 'puissance'>, maintenant: number): PeriodeClans {
  if (v === 'mois') return { collection: 'guerresClansMois', champ: 'mois', cle: moisGuerre(maintenant) };
  return { collection: 'guerresClans', champ: 'semaine', cle: semaineDe(v === 'derniere' ? maintenant - 7 * JOUR : maintenant) };
}

const rang = (n: number) => (n === 1 ? '1er' : `${n}e`);
const nbPart = (l: LigneClan) => Object.keys(l.participants ?? {}).length;

function ligne(l: LigneClan, place: number, moi: boolean) {
  const top = place <= RECOMPENSES_GUERRE.top;
  return `<li class="ligne-clan ${moi ? 'moi' : ''} ${top ? 'top' : ''}">
    <span class="lc-rang">${place === 1 ? '👑' : ''}${rang(place)}</span>
    <span class="lc-nom"><strong>${echap(l.nom)}</strong><small>${nbPart(l)} participant${nbPart(l) > 1 ? 's' : ''}</small></span>
    <b class="lc-points">${l.points}</b></li>`;
}

function texteRecompenses(v: VueClans): string {
  if (v === 'puissance') return `La puissance d'un pôle est la somme des médailles de club de ses membres (${PALIERS_PUISSANCE[PALIERS_PUISSANCE.length - 1].puissance.toLocaleString('fr-FR')} au plus). Chaque palier donne un coffre le dimanche midi et un bonus en Championnat par équipe. Elle se met à jour quand un membre ouvre l'écran du pôle.`;
  if (v !== 'mois') return `Chaque semaine (dimanche midi) : ${RECOMPENSES_GUERRE.pieces} pièces et un booster rare pour chaque participant, un booster épique de plus pour les ${RECOMPENSES_GUERRE.top} meilleurs pôles, et un autre pour le 1er.`;
  const r = (p: number) => RECOMPENSES_MOIS[p] ?? RECOMPENSE_TOP_MOIS;
  const quoi = (x: ReturnType<typeof r>) => [x.champions ? `${x.champions} carte${x.champions > 1 ? 's' : ''} Champion du Monde` : '', x.legendaires ? `${x.legendaires} carte légendaire` : '',
    `${x.epiques} booster${x.epiques > 1 ? 's' : ''} épique${x.epiques > 1 ? 's' : ''}`, `${x.pieces} pièces`].filter(Boolean).join(', ');
  return `Fin du mois (dernier dimanche, midi), pour chaque membre ayant joué au moins une rencontre dans le mois : 1er : ${quoi(r(1))} · 2e : ${quoi(r(2))} · 3e : ${quoi(r(3))} · 4e à ${TOP_MOIS}e : ${quoi(r(4))}.`;
}

function lignePuissance(l: LignePuissance, place: number, moi: boolean) {
  const palier = palierPuissance(l.puissance);
  return `<li class="ligne-clan ${moi ? 'moi' : ''} ${place <= 3 ? 'top' : ''}">
    <span class="lc-rang">${place === 1 ? '👑' : ''}${rang(place)}</span>
    <span class="lc-nom"><strong>${echap(l.nom)}</strong><small>${l.membres} membre${l.membres > 1 ? 's' : ''}${palier ? ` · palier ${palier}, +${PALIERS_PUISSANCE[palier - 1].bonusGuerre} %` : ''}</small></span>
    <b class="lc-points">${l.puissance.toLocaleString('fr-FR')}</b></li>`;
}

// 4e onglet (1er/12/2026) : les pôles les plus puissants, et le mien en bas s'il est plus loin.
async function remplirPuissance(bloc: HTMLElement, zone: HTMLElement) {
  let lignes: LignePuissance[]; let monClan: Awaited<ReturnType<typeof lireMonClan>> = null;
  try {
    [lignes, monClan] = await Promise.all([lireClassementPuissance(TAILLE_CLASSEMENT), lireMonClan().catch(() => null)]);
  } catch { bloc.innerHTML = '<h2>Les plus puissants</h2><p class="note">Pas de connexion : réessaie plus tard.</p>'; return; }
  let basDeListe = '';
  if (monClan && !lignes.some((l) => l.clan === monClan!.id)) {
    const l = await lireLignePuissance(monClan.id).catch(() => null);
    const devant = l ? await puissanceDevant(l.puissance).catch(() => null) : null;
    basDeListe = l && devant !== null ? `<ul class="liste-classement-clans">${lignePuissance(l, devant + 1, true)}</ul>`
      : `<p class="note">La puissance de ton pôle <strong>${echap(monClan.nom)}</strong> sera calculée à la prochaine ouverture de son écran.</p>`;
  }
  if (!zone.isConnected) return;
  bloc.innerHTML = `<h2>Les plus puissants</h2>
    ${lignes.length ? `<ol class="liste-classement-clans">${lignes.map((l, i) => lignePuissance(l, i + 1, l.clan === monClan?.id)).join('')}</ol>` : '<p>Aucun pôle n\'a encore de puissance calculée.</p>'}
    ${basDeListe ? `<p class="note">Ton pôle :</p>${basDeListe}` : ''}
    ${monClan ? '' : '<p class="note">Tu n\'as pas de pôle : <a href="#social">rejoins-en un ou crée le tien dans Social</a>.</p>'}`;
}

export async function remplirClassementClans(zone: HTMLElement) {
  const maintenant = Date.now();
  if (vueClans === 'puissance') {
    zone.innerHTML = `
      <div class="onglets-classement" role="tablist">${(Object.keys(NOMS) as VueClans[]).map((v) => `<button type="button" role="tab" data-vue-clans="${v}" class="${vueClans === v ? 'actif' : ''}" aria-selected="${vueClans === v}">${NOMS[v]}</button>`).join('')}</div>
      <section class="bloc classement-clans"><h2>Les plus puissants</h2><p class="note">Chargement…</p></section>
      <section class="bloc"><p class="note">${texteRecompenses(vueClans)}</p></section>`;
    zone.querySelectorAll<HTMLButtonElement>('[data-vue-clans]').forEach((b) => b.addEventListener('click', () => { vueClans = b.dataset.vueClans as VueClans; void remplirClassementClans(zone); }));
    await remplirPuissance(zone.querySelector<HTMLElement>('.classement-clans')!, zone);
    return;
  }
  const p = periode(vueClans as Exclude<VueClans, 'puissance'>, maintenant);
  const titre = vueClans === 'mois' ? `Mois de ${NOMS_MOIS[Number(p.cle.slice(5, 7)) - 1]}` : vueClans === 'derniere' ? 'Résultats de la semaine dernière'
    : phaseGuerre(maintenant) === 'resultats' ? 'Résultats de la semaine' : 'Semaine en cours (en direct)';
  zone.innerHTML = `
    <div class="onglets-classement" role="tablist">${(Object.keys(NOMS) as VueClans[]).map((v) => `<button type="button" role="tab" data-vue-clans="${v}" class="${vueClans === v ? 'actif' : ''}" aria-selected="${vueClans === v}">${NOMS[v]}</button>`).join('')}</div>
    <section class="bloc classement-clans"><h2>${titre}</h2><p class="note">Chargement…</p></section>
    <section class="bloc"><p class="note">${texteRecompenses(vueClans)}</p></section>`;
  zone.querySelectorAll<HTMLButtonElement>('[data-vue-clans]').forEach((b) => b.addEventListener('click', () => { vueClans = b.dataset.vueClans as VueClans; void remplirClassementClans(zone); }));
  const bloc = zone.querySelector<HTMLElement>('.classement-clans')!;
  let lignes: LigneClan[]; let monClan: Awaited<ReturnType<typeof lireMonClan>> = null;
  try {
    [lignes, monClan] = await Promise.all([lireClassementClans(p, TAILLE_CLASSEMENT), lireMonClan().catch(() => null)]);
  } catch { bloc.innerHTML = `<h2>${titre}</h2><p class="note">Pas de connexion : réessaie plus tard.</p>`; return; }
  if (!zone.isConnected) return;
  // Ordre affiché : celui des places données le dimanche, sinon le même calcul (égalités départagées).
  const places = new Map(classerGuerre(lignes).map((x) => [x.clan, x.place]));
  const placeDe = (l: LigneClan) => l.place ?? places.get(l.clan) ?? 0;
  const tri = lignes.filter((l) => placeDe(l) > 0).sort((a, b) => placeDe(a) - placeDe(b));
  const mien = monClan ? tri.find((l) => l.clan === monClan!.id) : undefined;
  let basDeListe = '';
  if (monClan && !mien) {
    const l = await lireLigneClan(p, monClan.id).catch(() => null);
    if (l && l.points > 0) {
      const devant = await clansDevant(p, l.points).catch(() => null);
      basDeListe = devant !== null ? `<ul class="liste-classement-clans">${ligne(l, l.place ?? devant + 1, true)}</ul>` : '';
    } else basDeListe = `<p class="note">Ton pôle <strong>${echap(monClan.nom)}</strong> n'a pas encore de points sur cette période.</p>`;
  }
  if (!zone.isConnected) return;
  bloc.innerHTML = `<h2>${titre}</h2>
    ${tri.length ? `<ol class="liste-classement-clans">${tri.map((l) => ligne(l, placeDe(l), l.clan === monClan?.id)).join('')}</ol>` : '<p>Aucun pôle n\'a encore joué de rencontre sur cette période.</p>'}
    ${basDeListe ? `<p class="note">Ton pôle :</p>${basDeListe}` : ''}
    ${monClan ? '' : '<p class="note">Tu n\'as pas de pôle : <a href="#social">rejoins-en un ou crée le tien dans Social</a>.</p>'}`;
}
