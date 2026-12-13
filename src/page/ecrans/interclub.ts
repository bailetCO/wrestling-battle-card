// Onglet Interclub de l'écran du clan (étape C3, 30/11/2026) : les lutteurs de l'Interclub (le
// personnage de chaque membre volontaire, 10 au plus) et la guerre de clan de la semaine. Règles :
// functions/src/clans-regles.ts ; la guerre se joue comme un tournoi par équipe (./tournois.ts).

import { niveauCarte, trouverLutteur, type DefLutteur, type Niveau, type NiveauCarte } from '../../moteur';
import { PHOTOS_CARTES } from '../portrait';
import { photoDe } from '../photos-cartes';
import { NOM_RARETE } from '../carte';
import { actionClan, lireGuerre, type ClanLu } from '../clan';
import {
  DUELS_GUERRE, MAX_INTERCLUB, RECOMPENSES_GUERRE, bornesSemaine, dernierDimancheDuMois, equipeCreateurs, interclubDe, peutGerer, peutJouerGuerre, phaseGuerre, semaineDe, volontairesDe, type Membre,
} from '../../../functions/src/clans-regles';
import { creerTournoiEquipe, type TournoiEquipe } from '../tournoi';
import { chargementAvantCombat } from '../chargement';
import { S, app, echap, enTete, nouvelleGraine, vignette } from './commun';
import { ecranTournoiEnCours, enregistrerGuerre, sauverTournoi } from './tournois';
import { ID_PERSONNAGE, defDepuisFiche } from '../personnage';
import { createurValide, enregistrerCreateur, idCarteCreateur, lireCreateursActifs } from '../createurs';
import { miniCarteLutteur } from './club';
import { poserFond } from '../fonds';
import { icone } from './icones';

const grade = (m: Membre) => Number((m.perso as { gr?: unknown } | null)?.gr) || 1;
const dateCourte = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

// Photo acceptée du joueur (1er/12/2026) : dans les listes du pôle, son lutteur s'affiche avec sa photo
// de profil (comme sa carte) au lieu de l'illustration choisie à la création. La vignette est d'abord
// dessinée avec l'illustration, puis remplacée dès que la photo publique est lue (mémorisée ensuite).
const vignettesMembres = new Map<string, { l: DefLutteur; niveau: NiveauCarte }>();
export function vignetteMembre(u: string, l: DefLutteur, niveau: NiveauCarte): string {
  const id = `membre-${u}`;
  vignettesMembres.set(u, { l, niveau });
  return `<span class="vignette" data-photo-membre="${echap(u)}">${vignette(PHOTOS_CARTES[id] ? { ...l, id } : l, niveau)}</span>`;
}
export function chargerPhotosMembres(racine: ParentNode) {
  racine.querySelectorAll<HTMLElement>('[data-photo-membre]').forEach((el) => {
    const u = el.dataset.photoMembre!;
    const id = `membre-${u}`;
    if (PHOTOS_CARTES[id] || !/^[A-Za-z0-9_-]{1,128}$/.test(u)) return;
    void photoDe(u).then((p) => {
      const v = vignettesMembres.get(u);
      if (!p || !v || !el.isConnected) return;
      PHOTOS_CARTES[id] = p;
      el.innerHTML = vignette({ ...v.l, id }, v.niveau);
    });
  });
}

function ligneLutteur(clan: ClanLu, u: string, boutons: string) {
  const m = clan.membres[u];
  const d = m ? defDepuisFiche(m.perso, ID_PERSONNAGE, grade(m)) : null;
  const s = d ? trouverLutteur(String((m.perso as { s: string }).s)) : null;
  const l = d && s ? { ...d, id: s.id } : null;
  return `<li class="membre-clan">
    ${l ? vignetteMembre(u, l, niveauCarte(l, grade(m))) : '<span class="vignette"></span>'}
    <span class="mc-infos"><strong>${echap(d?.nom ?? m?.pseudo ?? '?')}</strong><small>de ${echap(m?.pseudo ?? '?')}</small>
      <small>${l ? `${echap(l.origine)} · ${NOM_RARETE[niveauCarte(l, grade(m))]}` : ''}</small></span>
    ${boutons ? `<span class="mc-actions">${boutons}</span>` : ''}
  </li>`;
}

// Corps de l'onglet (la partie « guerre » se remplit ensuite, après lecture des points).
// Les trois temps de la semaine, en clair.
const TEXTE_PHASE = {
  preparation: '<b>Préparation</b> : inscriptions à l\'équipe du Championnat jusqu\'à <b>mardi minuit</b>. Les combats commencent mercredi.',
  combats: '<b>Combats</b> : l\'équipe du Championnat est verrouillé ; ses membres jouent leur rencontre jusqu\'à <b>dimanche midi</b>.',
  resultats: '<b>Résultats</b> : les combats sont finis. Nouvelle rencontre lundi : chacun réinscrit son lutteur.',
};

export function corpsInterclub(clan: ClanLu, uid: string): string {
  const gere = peutGerer(clan, uid);
  const maintenant = Date.now();
  const semaine = semaineDe(maintenant);
  const phase = phaseGuerre(maintenant);
  const ouvert = phase === 'preparation';
  const ic = interclubDe(clan, semaine);
  const vo = volontairesDe(clan, semaine);
  const dedans = ic.includes(uid) || vo.includes(uid);
  const lignes = ic.map((u) => ligneLutteur(clan, u, ouvert && (u === uid || gere) ? `<button class="lien danger" data-retirer-lutteur="${u}">${u === uid ? 'Me désinscrire' : 'Retirer'}</button>` : '')).join('');
  const lignesVo = vo.map((u) => ligneLutteur(clan, u, !ouvert ? '' : [
    gere && ic.length < MAX_INTERCLUB ? `<button class="principal petit-bouton" data-choisir-lutteur="${u}">Faire entrer</button>` : '',
    u === uid || gere ? `<button class="lien danger" data-retirer-lutteur="${u}">Retirer</button>` : '',
  ].join(''))).join('');
  return `
    <section class="bloc marge phase-guerre phase-${phase}"><p>${TEXTE_PHASE[phase]}</p>${dernierDimancheDuMois(maintenant) && phase !== 'resultats' ? '<p>🎬 <b>Dernière semaine du mois</b> : cette semaine, tout le monde affronte <b>l\'équipe des créateurs</b> (cartes Champion du Monde) !</p>' : ''}</section>
    ${dernierDimancheDuMois(maintenant) && phase !== 'resultats' ? '<section class="bloc marge createurs-guerre" data-createurs-guerre><h2>' + icone('equipe') + ' L\'équipe à affronter</h2><p class="note">Chargement des créateurs…</p></section>' : ''}
    <section class="bloc marge" data-guerre><h2>Rencontre de la semaine</h2><p class="note">Chargement…</p></section>
    <section class="bloc marge">
      <h2>Lutteurs de l'équipe du Championnat <small>${ic.length}/${MAX_INTERCLUB}</small>${ouvert ? '' : ` ${icone('cadenas')}`}</h2>
      <p class="note">Les ${MAX_INTERCLUB} membres inscrits pour la rencontre de la semaine, avec leur lutteur : eux seuls la jouent. Il en faut au moins ${DUELS_GUERRE}. L'équipe du Championnat repart de zéro chaque lundi ; inscriptions et désinscriptions jusqu'à mardi minuit, puis il est verrouillé jusqu'à la semaine suivante. Équipe pleine : le Coach et les adjoints choisissent parmi les volontaires (retirer un lutteur libère sa place).</p>
      ${ic.length ? `<ul class="membres-clan">${lignes}</ul>` : `<p>${ouvert ? 'Aucun lutteur inscrit pour l\'instant.' : 'Aucun lutteur inscrit cette semaine.'}</p>`}
      ${dedans || !ouvert ? '' : `<button class="principal" data-proposer-lutteur>${ic.length < MAX_INTERCLUB ? 'Inscrire mon lutteur à l\'équipe du Championnat' : 'Proposer mon lutteur'}</button>`}
      ${vo.length ? `<h3>Volontaires <small>${vo.length}</small></h3><ul class="membres-clan">${lignesVo}</ul>` : ''}
    </section>`;
}

export function brancherInterclub(clan: ClanLu, uid: string, reafficher: (message?: string) => void) {
  const agir = (b: HTMLButtonElement, action: string, donnees: Record<string, unknown>, apres = '') => {
    b.disabled = true;
    actionClan(action, donnees).then(() => reafficher(apres)).catch((e) => reafficher(`<p class="alerte marge">${echap((e as Error).message)}</p>`));
  };
  app.querySelector<HTMLButtonElement>('[data-proposer-lutteur]')?.addEventListener('click', (ev) => agir(ev.currentTarget as HTMLButtonElement, 'proposerLutteur', {}));
  app.querySelectorAll<HTMLButtonElement>('[data-retirer-lutteur]').forEach((b) => b.addEventListener('click', () => agir(b, 'retirerLutteur', { uid: b.dataset.retirerLutteur })));
  app.querySelectorAll<HTMLButtonElement>('[data-choisir-lutteur]').forEach((b) => b.addEventListener('click', () => agir(b, 'choisirLutteur', { uid: b.dataset.choisirLutteur })));
  void remplirGuerre(clan, uid);
  void remplirCreateurs();
}

// Dernière semaine du mois : les 5 cartes créateur à affronter, mises en avant au-dessus de la guerre
// (le même choix que le serveur pour cette semaine).
async function remplirCreateurs() {
  const zone = app.querySelector<HTMLElement>('[data-createurs-guerre]');
  if (!zone) return;
  let equipe;
  try { equipe = equipeCreateurs(await lireCreateursActifs(), semaineDe(Date.now())); } catch { zone.remove(); return; }
  if (!app.contains(zone)) return;
  if (!equipe) { zone.remove(); return; }
  const cartes = equipe.map((cr) => { const d = enregistrerCreateur(cr); return miniCarteLutteur(d, echap(d.nom), '', d.rarete); }).join('');
  zone.innerHTML = `<h2>${icone('equipe')} L'équipe à affronter</h2>
    <p>Dernière semaine du mois : chaque rencontre se joue contre <b>l'équipe des créateurs</b>, en cartes Champion du Monde (ordinateur fort).</p>
    <div class="cartes-createurs-guerre">${cartes}</div>`;
}

async function remplirGuerre(clan: ClanLu, uid: string) {
  const zone = app.querySelector<HTMLElement>('[data-guerre]');
  if (!zone) return;
  const maintenant = Date.now();
  const semaine = semaineDe(maintenant);
  const { lundi, dimanche } = bornesSemaine(maintenant);
  let g;
  try { g = await lireGuerre(clan.id, semaine); } catch { zone.innerHTML = '<h2>Rencontre de la semaine</h2><p class="note">Pas de connexion : réessaie plus tard.</p>'; return; }
  if (!app.contains(zone)) return;
  const participants = Object.entries(g?.participants ?? {}).sort(([, a], [, b]) => b.points - a.points);
  const dejaJoue = !!g?.participants?.[uid];
  const t = S.tournoi;
  const enCours = t?.type === 'equipe' && t.guerre && t.guerre.semaine === semaine && !t.guerre.envoye ? t : null;
  const autreTournoi = !!t && !enCours;
  const ic = interclubDe(clan, semaine);
  const phase = phaseGuerre(maintenant);
  const R = RECOMPENSES_GUERRE;
  const interdit = enCours ? null : peutJouerGuerre(clan, uid, g?.participants ?? {}, semaine, phase);
  const bouton = dejaJoue ? '<p class="succes">Tu as joué ta rencontre cette semaine. Résultats dimanche midi !</p>'
    : enCours ? '<button class="principal" data-reprendre-guerre>Reprendre ma rencontre</button>'
    : interdit ? `<p class="alerte-douce">${echap(interdit)}</p>`
    : ic.length < DUELS_GUERRE ? `<p class="alerte-douce">Il faut au moins ${DUELS_GUERRE} lutteurs dans l'équipe du Championnat (${ic.length} cette semaine).</p>`
    : autreTournoi ? '<p class="alerte-douce">Termine d\'abord ton tournoi en cours (Tournois).</p>'
    : '<button class="principal" data-jouer-guerre>Jouer ma rencontre</button>';
  const place = (g as { place?: number } | null)?.place;
  const resultat = phase === 'resultats' ? `<p class="resultat-guerre">${!g?.points && !participants.length ? 'Ton pôle n\'a pas joué cette semaine.'
    : place ? `Ton pôle termine <b>${place === 1 ? '1er' : `${place}e`}</b> avec ${g!.points} point${g!.points > 1 ? 's' : ''} !${place <= R.top ? ' Booster épique en plus pour chaque participant.' : ''}`
    : 'Classement en cours de calcul : reviens dans quelques minutes.'}</p>` : '';
  zone.innerHTML = `<h2>${phase === 'resultats' ? 'Résultat de la rencontre' : 'Rencontre de la semaine'}</h2>
    <p class="note">Du lundi ${dateCourte(lundi)} au dimanche ${dateCourte(dimanche)}</p>
    ${resultat}
    <p class="points-guerre"><b>${g?.points ?? 0}</b> point${(g?.points ?? 0) > 1 ? 's' : ''} pour le pôle · ${participants.length} participant${participants.length > 1 ? 's' : ''}</p>
    <p class="note">Seuls les ${MAX_INTERCLUB} membres de l'équipe du Championnat jouent, une rencontre chacun, de mercredi à dimanche midi : ${DUELS_GUERRE} lutteurs de l'équipe du Championnat contre une équipe de l'ordinateur, les ${DUELS_GUERRE} duels sont joués. Chaque duel gagné = 1 point, rencontre gagnée (3 duels ou plus) = 2 points de plus. Dimanche midi : ${R.pieces} pièces et un booster rare pour chaque participant, un booster épique de plus pour les ${R.top} meilleurs pôles, et encore un pour le 1er.</p>
    ${bouton}
    ${participants.length ? `<ul class="liste-clans">${participants.map(([u, p]) => `<li><span><strong>${echap(p.pseudo)}${u === uid ? ' (toi)' : ''}</strong><small>${p.gagnes} duel${p.gagnes > 1 ? 's' : ''} gagné${p.gagnes > 1 ? 's' : ''}</small></span><b>+${p.points}</b></li>`).join('')}</ul>` : ''}`;
  zone.querySelector('[data-reprendre-guerre]')?.addEventListener('click', () => ecranTournoiEnCours());
  zone.querySelector('[data-jouer-guerre]')?.addEventListener('click', () => ecranChoixGuerre(clan, semaine, ic.slice(0, DUELS_GUERRE), ic));
}

// Choix et ordre des 5 lutteurs (les autres de l'Interclub sont remplaçants).
function ecranChoixGuerre(clan: ClanLu, semaine: string, choisis: string[], tous: string[]) {
  poserFond('clan'); // pages du clan : fond du clan
  const ordre = [...choisis, ...tous.filter((u) => !choisis.includes(u))];
  const dernier = ordre.length - 1;
  const liste = ordre.map((u, i) => {
    const m = clan.membres[u];
    const d = defDepuisFiche(m.perso, ID_PERSONNAGE, grade(m));
    const s = d ? trouverLutteur(String((m.perso as { s: string }).s)) : null;
    const l = d && s ? { ...d, id: s.id } : null;
    return `<li class="ordre-ligne"><span class="ordre-n">${i + 1}</span>${l ? vignetteMembre(u, l, niveauCarte(l, grade(m))) : '<span class="vignette"></span>'}
      <span class="ordre-nom"><b>${echap(d?.nom ?? m.pseudo)}</b><small>de ${echap(m.pseudo)}${l ? ` · ${NOM_RARETE[niveauCarte(l, grade(m))]}` : ''}</small></span>
      <button class="rond" data-monter="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Monter">↑</button>
      <button class="rond" data-descendre="${i}" ${i === dernier ? 'disabled' : ''} aria-label="Descendre">↓</button></li>${i === DUELS_GUERRE - 1 && dernier > i ? '<li class="ordre-separation">Remplaçants : ils ne combattent pas. Fais-en monter un pour l\'aligner.</li>' : ''}`;
  }).join('');
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete('Championnat par équipe', 'Choisis tes 5 lutteurs et leur ordre', '#clan')}
      <section class="bloc"><p>Ton lutteur n°1 affronte leur n°1, etc. Les buffs ne comptent pas en Championnat par équipe.</p>
        <ol class="ordre-liste">${liste}</ol>
        <button class="principal" data-partir-guerre>Lancer la rencontre</button>
        <p class="erreur" role="alert"></p></section>
    </main>`;
  chargerPhotosMembres(app);
  const echanger = (i: number, j: number) => { const o = [...ordre]; [o[i], o[j]] = [o[j], o[i]]; ecranChoixGuerre(clan, semaine, o.slice(0, DUELS_GUERRE), tous); };
  app.querySelectorAll<HTMLButtonElement>('[data-monter]').forEach((b) => b.addEventListener('click', () => echanger(Number(b.dataset.monter), Number(b.dataset.monter) - 1)));
  app.querySelectorAll<HTMLButtonElement>('[data-descendre]').forEach((b) => b.addEventListener('click', () => echanger(Number(b.dataset.descendre), Number(b.dataset.descendre) + 1)));
  app.querySelector<HTMLButtonElement>('[data-partir-guerre]')!.addEventListener('click', (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    b.disabled = true;
    b.textContent = 'Recherche d\'un adversaire…';
    partirEnGuerre(clan, semaine, ordre.slice(0, DUELS_GUERRE)).catch((e) => {
      b.disabled = false;
      b.textContent = 'Lancer la rencontre';
      app.querySelector('.erreur')!.textContent = (e as Error).message;
    });
  });
  window.scrollTo(0, 0);
}

// Crée la guerre : mes 5 lutteurs (fiches de l'Interclub) contre 5 lutteurs d'un autre clan (ordinateur
// fort), ou à défaut une équipe de l'ordinateur (normal).
export async function partirEnGuerre(clan: ClanLu, _semaine: string, uids: string[]) {
  // Le serveur fixe les deux équipes et les numéros de hasard des 5 duels (guerre vérifiée,
  // 30/11/2026) ; une guerre déjà commencée cette semaine (sur un autre appareil) revient telle quelle.
  const rep = await actionClan('debutGuerre', { uids });
  const g = rep.guerre as {
    semaine: string; uids: string[]; fiches: unknown[]; niveau: Niveau; graines: number[]; buffAdverse?: number; bonusClan?: number; bonusEux?: number;
    adversaire: { type: 'clan'; nom: string; fiches: unknown[]; uids?: string[] } | { type: 'createurs'; nom: string; createurs: unknown[] } | { type: 'ordinateur'; nom: string; ids: string[] };
  } | undefined;
  if (!g || !Array.isArray(g.graines) || g.graines.length !== DUELS_GUERRE) throw new Error('Réponse du serveur incomplète : réessaie.');
  const fiches: Record<string, unknown> = {};
  const grades: Record<string, number> = {};
  const garder = (id: string, f: unknown) => { fiches[id] = f; grades[id] = Number((f as { gr?: unknown } | null)?.gr) || 1; return id; };
  const mes = g.fiches.map((f, i) => garder(`guerre-moi-${i}`, f));
  const t: TournoiEquipe = creerTournoiEquipe(mes, nouvelleGraine());
  const a = g.adversaire;
  let createurs: { code: string; nom: string; nation: string; image: string }[] = [];
  if (a.type === 'createurs') {
    createurs = a.createurs.filter(createurValide);
    t.leurs = createurs.map((cr) => idCarteCreateur(cr.code));
  } else if (a.type === 'clan') {
    t.leurs = a.fiches.map((f, i) => garder(`guerre-eux-${i}`, f));
  } else {
    t.leurs = [...a.ids];
  }
  t.nomAdverse = a.nom;
  t.guerre = { semaine: g.semaine, clan: clan.id, uids: g.uids, fiches, grades, niveau: g.niveau, envoye: false, graines: g.graines, rapports: Array(DUELS_GUERRE).fill(null), ...(Number(g.buffAdverse) > 0 ? { buffAdverse: Number(g.buffAdverse) } : {}), ...(Number(g.bonusClan) > 0 ? { bonusClan: Number(g.bonusClan) } : {}), ...(Number(g.bonusEux) > 0 ? { bonusEux: Number(g.bonusEux) } : {}), ...(createurs.length ? { createurs } : {}), ...(a.type === 'clan' && Array.isArray(a.uids) ? { uidsEux: a.uids.filter((u) => typeof u === 'string').slice(0, DUELS_GUERRE) } : {}) };
  if (t.leurs.length !== DUELS_GUERRE || !enregistrerGuerre(t)) throw new Error('Un lutteur de la rencontre n\'est pas valide : réessaie plus tard.');
  S.tournoi = t;
  S.paquetTournoi = null;
  sauverTournoi();
  chargementAvantCombat('Le Championnat par équipe commence…');
  ecranTournoiEnCours();
}
