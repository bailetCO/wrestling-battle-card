import { badgeTag } from './tag-club';
import { scoresSemaine } from '../semaine';
import { icone } from './icones';
import { blocInvitation, brancherInvitation } from './parrainage';
// Écran « Classement » (28/11/2026, 2e version) : trois classements en onglets (division en ligne du mois,
// ordinateur fort et saison sportive à vie), chacun pour tous les joueurs, mes amis ou mon pays. Sans compte :
// explication et bouton pour créer son compte. Fin de saison : récompense de la division, cadre et Top 10.

import { scorePerso, textePerso } from '../personnage-quetes';
import { REGLES } from '../../moteur';
import {
  DIVISIONS, PAYS, divisionDePoints, type Ligne, badgeDe, barreDe, cloturerMois, dansLeTop, drapeau, joursRestants, lireClassement, maValeur, majPeriode, nomDivision, nomMois, finDeSaison,
  moisUTC, nationsCarriere, numeroSaison, programmerPublication, scoreSaison, texteSaison, type Resultat, type TypeClassement, type Vue,
} from '../classement';
import { tuileVisible } from '../menu';
import { cloturerChallenges, majChallenges } from '../challenges';
import { sauver } from '../collection';
import { compteActuel } from '../compte';
import { S, app, echap, enTete } from './commun';
import { fenetreCompte } from './compte';
import { annoncer, mettreEnBoite } from './progression';
import { remplirClassementClans } from './classement-clans';

const R = REGLES.classement;
let vue: Vue = 'monde';
// Emblèmes des divisions (29/11/2026, images de Corentin : public/ui/divisions/<id>.webp), à la taille du
// texte. Avant : des emojis (🥉🥈🥇💠💎👑🏆), encore utilisés dans les phrases des notifications.
const IMG_DIV = import.meta.env?.BASE_URL ?? './';
export const NOMS_EMBLEMES = ['bronze', 'argent', 'or', 'platine', 'diamant', 'maitre', 'top'] as const;
export const emblemeDivision = (id: string, classe = 'emb-div') => `<img class="${classe}" src="${IMG_DIV}ui/divisions/${id}.webp" alt="" aria-hidden="true" decoding="async">`;
export const ICONE_DIVISION: Record<string, string> = Object.fromEntries(NOMS_EMBLEMES.map((id) => [id, emblemeDivision(id)]));

// Petit badge à côté d'un pseudo : 🏆 Top 10, ou la division de la saison dernière.
export function pastilleBadge(badge: string): string {
  if (!ICONE_DIVISION[badge]) return '';
  const titre = badge === 'top' ? 'Top 10 de la saison dernière' : `Division ${nomDivision(badge)} la saison dernière`;
  return `<span class="badge-classement" title="${titre}" aria-label="${titre}">${ICONE_DIVISION[badge]}</span>`;
}
// Badge « Challenger » : Top 10 de la division Challenge du mois dernier (28/11/2026).
const moisPrecedent = () => { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); };
export const pastilleMonBadge = () => pastilleBadge(badgeDe(S.collection))
  + (S.collection.challenges.badge && S.collection.challenges.badge >= moisPrecedent() ? '<span class="badge-classement" title="Top 10 Challenge le mois dernier" aria-label="Challenger">🎯</span>' : '');

// Au lancement : nouvelle saison ? Récompense des saisons terminées (Top 10 vérifié en ligne avec un compte).
export async function demarrerClassement() {
  majPeriode(S.collection);
  for (const { mois } of [...S.collection.classement.enAttente]) {
    const top = compteActuel() ? await dansLeTop(mois) : false;
    if (top === null) continue; // hors ligne : on réessaiera au prochain lancement
    const r = cloturerMois(S.collection, mois, top);
    if (r) {
      if (r.boosters.length) mettreEnBoite(r.titre, 'classement', r.boosters);
      annoncer(r.titre, '#recompenses', 'Récompenses et cadre de saison : pose le cadre sur une carte dans ta Collection.');
    }
  }
  // Division Challenge : récompense des mois terminés (Top 10 vérifié en ligne avec un compte).
  majChallenges(S.collection, moisUTC(Date.now()));
  for (const { mois } of [...S.collection.challenges.enAttente]) {
    const top = compteActuel() ? await dansLeTop(mois, 'challenges') : false;
    if (top === null) continue;
    const r = cloturerChallenges(S.collection, mois, top, Math.random);
    if (r) {
      if (r.boosters.length) mettreEnBoite(r.titre, 'classement', r.boosters);
      annoncer(r.titre);
    }
  }
  sauver(S.collection);
  programmerPublication(S.collection, 1000);
}

// La division en ligne en cours : icône, nom, barre de progression.
export function blocDivision(compact = false): string {
  const k = S.collection.classement;
  const d = DIVISIONS[k.division], suivante = DIVISIONS[k.division + 1];
  const barre = barreDe(k.division);
  const pct = barre ? Math.round((k.progression / barre) * 100) : 100;
  return `
    <div class="division d-${d.id} ${compact ? 'compacte' : ''}">
      <p class="div-nom"><span class="div-ico">${ICONE_DIVISION[d.id]}</span> <b>${d.nom}</b></p>
      <div class="div-jauge" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      ${compact ? '' : `<p class="note">${suivante && barre ? `${k.progression}/${barre} vers ${ICONE_DIVISION[suivante.id]} ${suivante.nom}.` : `Division maximale ! ${k.progression} points en Maître : vise le Top ${R.top.places}.`}</p>`}
    </div>`;
}

const ONGLETS: { type: TypeClassement; titre: string }[] = [
  { type: 'enLigne', titre: `${icone('en-ligne')} En ligne` }, { type: 'challenge', titre: `${icone('createur')} Challenge` }, { type: 'fort', titre: `${icone('ordinateur-fort')} Ordi fort` }, { type: 'saison', titre: `${icone('saison')} Saison` },
  { type: 'perso', titre: `${icone('personnage-rouge')} Lutteur` },
];
let type: TypeClassement = 'enLigne';
let clansActif = false; // onglet « Clans » (étape C4) : classement des clans par points de guerre

function blocMoi(): string {
  const k = S.collection.classement;
  const jours = joursRestants();
  if (type === 'fort') {
    const n = S.collection.palmares.fort;
    return `<section class="bloc mon-classement"><p class="mc-mois">Classement à vie</p>
      <p class="mc-points"><b>${n}</b> victoire${n > 1 ? 's' : ''} contre l'ordinateur fort</p>
      <p class="note">Seules comptent les victoires en jouant toi-même (pas en mode auto) : Carrière, entraînement et tournois.</p></section>`;
  }
  if (type === 'challenge') {
    const ch = S.collection.challenges;
    const F = REGLES.challenges.finDeMois;
    return `<section class="bloc mon-classement"><p class="mc-mois">Division Challenge · ${nomMois(moisUTC(Date.now()))} · encore ${jours} jour${jours > 1 ? 's' : ''}</p>
      <p class="mc-points"><b>${ch.points}</b> point${ch.points > 1 ? 's' : ''} de challenge ce mois-ci</p>
      <p class="note">Défis relevés avec tes créateurs (<a href="#challenges">Challenge ton Créateur</a>) : facile 1 point, moyen 2, difficile 3, expert 5. Fin du mois : ${F.seuils.map((x) => `dès ${x.points} points, ${x.rares ? `${x.rares} booster rare` : `${x.epiques} booster épique`}`).join(' ; ')} ; Top ${F.top.places} : +${F.top.epiques} booster épique et le badge 🎯 Challenger.</p></section>`;
  }
  if (type === 'perso') {
    return `<section class="bloc mon-classement"><p class="mc-mois">Classement à vie</p>
      <p class="mc-points">${S.collection.personnage ? `Ton lutteur : <b>${textePerso(scorePerso(S.collection))}</b>` : 'Crée ton lutteur pour entrer dans ce classement.'}</p>
      <p class="note">Progression de la carte Personnage : Jeux gagnés (🥇), puis nations de sa Carrière, puis étapes de sa mini-saison une fois débloquée.</p></section>`;
  }
  if (type === 'saison') {
    return `<section class="bloc mon-classement"><p class="mc-mois">Classement à vie</p>
      <p class="mc-points">${tuileVisible(S.collection, 'saison') ? `Saison sportive : <b>${texteSaison(scoreSaison(S.collection), nationsCarriere(S.collection))}</b>` : 'La saison sportive s\'ouvre au niveau 10 de Mon Club.'}</p>
      <p class="note">Les joueurs sont classés selon leurs saisons terminées, puis le palier en cours.</p></section>`;
  }
  return `
    <section class="bloc mon-classement">
      <p class="mc-mois">Saison ${numeroSaison(k.mois)} · ${nomMois(k.mois)} · encore ${jours} jour${jours > 1 ? 's' : ''}</p>
      <p class="note">Fin de la saison : ${finDeSaison(k.mois)} (heure de ton téléphone).</p>
      ${blocDivision()}
      <ol class="echelle-divisions" aria-label="Les divisions">${DIVISIONS.map((d, i) => `<li class="ed-${d.id}${i === k.division ? ' actuelle' : i < k.division ? ' passee' : ''}"><span class="ed-blason">${ICONE_DIVISION[d.id]}</span><small>${d.nom}</small></li>`).join('')}</ol>
      <p class="mc-points">${k.enLigne} combat${k.enLigne > 1 ? 's' : ''} en ligne ce mois-ci${k.enLigne ? '' : ' : joue au moins un combat en ligne pour recevoir la récompense de fin de saison'}</p>
    </section>`;
}

const texteRecompense = (d: (typeof DIVISIONS)[number]) =>
  [d.classiques ? `${d.classiques} booster classique` : '', d.rares ? `${d.rares} booster${d.rares > 1 ? 's' : ''} rare${d.rares > 1 ? 's' : ''}` : '', d.carte ? `1 carte ${d.carte === 'epique' ? 'épique' : 'légendaire'}` : ''].filter(Boolean).join(' + ');

function blocRegles(): string {
  return `
    <details class="bloc regles-classement">
      <summary>Comment ça marche ?</summary>
      <p><b>🌐 En ligne</b> : ta division du mois, ${DIVISIONS.map((d) => `${ICONE_DIVISION[d.id]} ${d.nom}`).join(' → ')}.</p>
      <ul>
        <li>Seuls les combats classés (« Trouver un adversaire ») comptent, pas les salles entre amis : victoire <b>+${R.victoireEnLigne}</b> aux cartes, <b>+${R.tapis.victoire}</b> sur le tapis ; défaite <b>−${R.defaiteEnLigne}</b>, abandon <b>−${R.abandonEnLigne}</b> (jamais sous le début de ta division).</li>
        <li>Barres de plus en plus longues : ${R.barres.map((b, i) => `${b} pour ${DIVISIONS[i + 1].nom}`).join(', ')}.</li>
        <li>Une saison = un mois. Le 1er du mois, tout le monde repart en Bronze.</li>
      </ul>
      <p><b>Fin de saison</b> (si tu as joué au moins un combat en ligne dans le mois) : récompenses dans la boîte, et un <b>cadre de saison</b> à poser sur une carte de ta Collection.</p>
      <ul>
        ${DIVISIONS.map((d) => `<li>${ICONE_DIVISION[d.id]} ${d.nom} : ${texteRecompense(d)}</li>`).join('')}
        <li>${icone('tournois')} Top ${R.top.places} du mois : +${R.top.rares} booster rare.</li>
      </ul>
      <p><b>🤖 Ordinateur fort</b> (à vie) : tes victoires contre l'ordinateur fort, en jouant toi-même.</p>
      <p><b>🏅 Saison sportive</b> (à vie) : tes saisons terminées, puis ton palier en cours.</p>
      <p class="note">Ton badge de division s'affiche à côté de ton pseudo toute la saison suivante.</p>
    </details>`;
}

const choixPays = () => `
  <label class="choix-pays">Mon pays
    <select data-pays>
      <option value="">Choisir…</option>
      ${PAYS.map(([c, n]) => `<option value="${c}" ${S.collection.pays === c ? 'selected' : ''}>${drapeau(c)} ${echap(n)}</option>`).join('')}
    </select>
  </label>`;

export function brancherPays(racine: ParentNode, apres: () => void) {
  racine.querySelector<HTMLSelectElement>('[data-pays]')?.addEventListener('change', (ev) => {
    S.collection.pays = (ev.target as HTMLSelectElement).value;
    sauver(S.collection);
    programmerPublication(S.collection, 500);
    apres();
  });
}

function lignesHTML(r: Resultat): string {
  if (!r.lignes.length) {
    return vue === 'amis'
      ? '<p class="note">Aucun ami classé ici. Invite tes amis pour te mesurer à eux : ils apparaissent quand ils ont un compte.</p>'
      : `<p class="note">${type === 'enLigne' ? 'Personne n\'a encore joué en ligne ce mois-ci : sois le premier !' : 'Personne n\'est encore classé : sois le premier !'}</p>`;
  }
  // Classements enrichis (19/12/2026) : en division en ligne, la division et les victoires – défaites de chacun.
  const enrichi = type === 'enLigne';
  const vd = (l: Ligne) => {
    const v = l.moi ? S.collection.classement.victoires : l.victoires, d = l.moi ? S.collection.classement.defaites : l.defaites;
    return v === undefined ? '—' : `${v} – ${d ?? 0}`;
  };
  const lignes = r.lignes.map((l, i) => `
    <li class="${l.moi ? 'moi' : ''} ${i < 3 ? `podium-${i + 1}` : ''}">
      <span class="cl-rang">${i + 1}</span>
      <span class="cl-nom">${drapeau(l.pays)} ${badgeTag(l.tag, l.tagCouleurs)}${echap(l.pseudo)} ${pastilleBadge(l.badge)}</span>
      ${enrichi ? `<span class="cl-division">${echap(DIVISIONS[divisionDePoints(l.points)]?.nom ?? '')}</span><span class="cl-vd" title="Victoires – défaites">${vd(l)}</span>` : ''}
      <span class="cl-points">${type === 'saison' ? texteSaison(l.points, l.departage ?? 0) : type === 'perso' ? textePerso(l.points) : l.points}</span>
    </li>`).join('');
  const horsListe = vue === 'monde' && r.maPlace && !r.lignes.some((l) => l.moi)
    ? `<p class="ma-place">Ta place : <b>${r.maPlace}e</b> avec ${type === 'saison' ? texteSaison(maValeur(S.collection, type), nationsCarriere(S.collection)) : type === 'perso' ? textePerso(maValeur(S.collection, type)) : `${maValeur(S.collection, type)} ${type === 'fort' ? 'victoires' : 'points'}`}</p>` : '';
  const tete = enrichi ? `<div class="cl-entete" aria-hidden="true"><span>#</span><span>Coach</span><span>Division</span><span>V – D</span><span>Points</span></div>` : '';
  return `${tete}<ol class="liste-classement${enrichi ? ' cl-enrichi' : ''}">${lignes}</ol>${horsListe}`;
}

async function chargerListe() {
  const zone = app.querySelector<HTMLElement>('.zone-classement');
  if (!zone) return;
  if (vue === 'pays' && !S.collection.pays) {
    zone.innerHTML = `<p class="note">Choisis ton pays pour voir le classement des joueurs de ton pays.</p>${choixPays()}`;
    brancherPays(zone, () => void chargerListe());
    return;
  }
  zone.innerHTML = '<p class="note">Chargement du classement…</p>';
  const v = vue;
  try {
    const t = type;
    const r = await lireClassement(S.collection, v, t);
    if (v !== vue || t !== type || !zone.isConnected) return;
    zone.innerHTML = `${v === 'pays' ? `<p class="note">${drapeau(S.collection.pays)} ${echap(PAYS.find(([c]) => c === S.collection.pays)?.[1] ?? '')} · <button class="lien" data-changer-pays>changer</button></p>` : ''}${lignesHTML(r)}${v === 'amis' ? `<div class="invitation-classement">${blocInvitation()}</div>` : ''}`;
    brancherInvitation(zone);
    zone.querySelector('[data-changer-pays]')?.addEventListener('click', () => { zone.innerHTML = choixPays(); brancherPays(zone, () => void chargerListe()); });
  } catch {
    if (v === vue && zone.isConnected) zone.innerHTML = '<p class="note">Classement indisponible pour le moment. Vérifie ta connexion internet et réessaie.</p>';
  }
}

// Classements de la semaine (02/12/2026) : mes scores et la récompense (un créateur pour le top 5).
function blocSemaine(): string {
  const w = scoresSemaine(S.collection);
  return `<section class="bloc marge semaine-bloc"><div class="semaine-banniere" style="background-image:url('${IMG_DIV}ui/evenements/createur-semaine.webp')"><h2>Cette semaine</h2><small>Jusqu'à dimanche midi</small><p>Un créateur à gagner</p></div>
    <p class="note">Top 5 de chaque classement de la semaine : <b>un créateur gagné</b> (sa carte + un booster épique). Pôles : top 5 du Championnat de la semaine, et top 3 du mois.</p>
    <div class="tb-chiffres"><div class="tb-chiffre"><small>Combats classés</small><b>${w.enLigne}</b><small>points</small></div><div class="tb-chiffre"><small>Défis créateurs</small><b>${w.challenge}</b><small>points</small></div><div class="tb-chiffre"><small>Ton lutteur</small><b>${w.perso}</b><small>progression</small></div></div>
    ${compteActuel() ? '' : '<p class="note">Connecte-toi à ton compte pour apparaître dans les classements.</p>'}</section>`;
}

export function ecranClassement() {
  S.partie = null;
  majPeriode(S.collection);
  const compte = compteActuel();
  const onglet = (v: Vue, t: string) => `<button type="button" role="tab" data-vue="${v}" class="${vue === v ? 'actif' : ''}" aria-selected="${vue === v}">${t}</button>`;
  const types = `<div class="onglets-classement types" role="tablist">${ONGLETS.map((o) => `<button type="button" role="tab" data-type="${o.type}" class="${!clansActif && type === o.type ? 'actif' : ''}" aria-selected="${!clansActif && type === o.type}">${o.titre}</button>`).join('')}<button type="button" role="tab" data-type-clans class="${clansActif ? 'actif' : ''}" aria-selected="${clansActif}">${icone('ceinture')} Pôles</button></div>`;
  const brancherTypes = () => {
    app.querySelector('[data-type-clans]')?.addEventListener('click', () => { clansActif = true; ecranClassement(); });
    app.querySelectorAll<HTMLButtonElement>('[data-type]').forEach((b) => b.addEventListener('click', () => { if (clansActif) { clansActif = false; type = b.dataset.type as TypeClassement; ecranClassement(); } }));
  };
  if (clansActif) {
    app.innerHTML = `
    <main class="sous-menu classement">
      ${enTete('Classement', 'Les Pôles Espoir classés par points de championnat.')}
      ${types}
      <div data-classement-clans></div>
    </main>`;
    brancherTypes();
    void remplirClassementClans(app.querySelector<HTMLElement>('[data-classement-clans]')!);
    window.scrollTo(0, 0);
    return;
  }
  app.innerHTML = `
    <main class="sous-menu classement">
      ${enTete('Classement', 'Tes classements du mois et à vie.')}
      ${types}
      <div class="cl-centre">
      <div class="zone-moi">${blocMoi()}</div>
      ${compte ? `
        <div class="onglets-classement" role="tablist">${onglet('monde', `${icone('classement-tous')} Tous`)}${onglet('amis', `${icone('classement-amis')} Amis`)}${onglet('pays', `${drapeau(S.collection.pays) || icone('classement-pays')} Pays`)}</div>
        <section class="zone-classement" aria-live="polite"></section>`
      : `<section class="bloc classement-compte">
          <p>${icone('cadenas')} <b>Crée ton compte pour entrer dans les classements.</b> Ce que tu fais déjà compte : tu apparaîtras dès que ton compte sera créé.</p>
          <button class="principal" data-creer-compte>Créer mon compte</button>
        </section>`}
      </div>
      <aside class="cl-cote">${blocSemaine()}${blocRegles()}</aside>
    </main>`;
  app.querySelectorAll<HTMLButtonElement>('[data-vue]').forEach((b) => b.addEventListener('click', () => {
    vue = b.dataset.vue as Vue;
    app.querySelectorAll<HTMLButtonElement>('[data-vue]').forEach((x) => { x.classList.toggle('actif', x === b); x.setAttribute('aria-selected', String(x === b)); });
    void chargerListe();
  }));
  app.querySelectorAll<HTMLButtonElement>('[data-type]').forEach((b) => b.addEventListener('click', () => {
    type = b.dataset.type as TypeClassement;
    app.querySelectorAll<HTMLButtonElement>('[data-type]').forEach((x) => { x.classList.toggle('actif', x === b); x.setAttribute('aria-selected', String(x === b)); });
    app.querySelector('.zone-moi')!.innerHTML = blocMoi();
    if (compteActuel()) void chargerListe();
  }));
  app.querySelector('[data-creer-compte]')?.addEventListener('click', () => fenetreCompte());
  brancherTypes();
  if (compte) void chargerListe();
  window.scrollTo(0, 0);
}

// Pour la fenêtre « Mon compte » : le choix du pays.
export { choixPays };
