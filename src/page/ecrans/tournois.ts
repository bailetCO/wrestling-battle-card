import { sonFin } from '../son';
import { boutonAide, pastilles, titreBloc } from './aide-ecran';
import { noterPole } from '../entrainement-pole-en-ligne';
import { chargementAvantCombat } from '../chargement';
import { attrsFiltre, badgePuissance, barreFiltres, brancherFiltres, puissanceDe } from './filtres';
// Tournois (individuel, par équipe, compétitions de la saison).

import { victoireFort } from '../classement';
import { LUTTEUR_TEST, NATIONS, avecBonus, avecBuffTemporaire, bonusNation, trouverLutteur, REGLES as R_ } from '../../moteur';
import { Partie } from '../partie';
import { NOM_RARETE, activerReflets } from '../carte';
import { niveauClub, possede, sauver } from '../collection';
import { NOM_MATCH, perdreDuelInterrompu, avancer, creerTournoiEquipe, enregistrer, enregistrerDuel, equipeFinie, finie, gagnerCombatTournoi, payerInscription, places, prochainDuel, recompenserTournoi, scoreEquipe, avancerI, creerIndividuel, niveauMatchI, enregistrerI, exemptes, exemption, finieI, nombreParticipants, placesI, joueurInvaincu, type CleMatch, type Competition, type Individuel, type MatchI, type Tournoi, type TournoiEquipe } from '../tournoi';
import { DEV } from '../dev';
import { ICONE_MEDAILLE, defJoueur, niveauDe } from './accueil';
import { miniCarteLutteur } from './club';
import { cartes as toutesLesCartes } from './collection';
import { noterCombatAuto, renfortDe, defRenforcee } from '../auto';
import { boutonAuto, demarrer, htmlTourAncien, texteAuto } from './combat';
import { S, app, echap, enTete, nouvelleGraine, portrait, vignette } from './commun';
import { revelerPaquet, sectionPaquet } from './fin';
import { histoire, quete, queteCombat, saison } from './progression';
import { boutonTuto, brancherTutos, tutoAuto } from './tutos-courts';
import { boutonPartage, brancherPartage, type Moment } from '../partage';
import { PALIERS } from '../saison';
import { icone } from './icones';
import { enregistrerFiche } from '../personnage';
import { appliquerPhoto, proprietaireGuerre } from '../photos-cartes';
import { noterMiniSaison } from '../personnage-quetes';
import { programmerPublication } from '../classement';
import { annoncer } from './progression';
import { poserFond } from '../fonds';
import { createurValide, enregistrerCreateur } from '../createurs';
import { actionClan } from '../clan';
import { combatNoelEnCours, finCombatNoel, tournoiNoelAffiche } from './tournoi-noel';
import { boutonChampionnat, combatChampionnatEnCours, finCombatChampionnat } from './championnat';
import { lireChampionnat } from '../championnat-en-ligne';
import { tournoiEquipeEnLigne } from '../tournois-en-ligne';
import { bonusEquipe, avecBonusEquipe, coachDe, equipeDe, monBonusEquipe } from '../mon-equipe';
import { lireTournoiNoel } from '../tournoi-noel-en-ligne';
import { maintenant } from '../heure';
import { ouvrirChampionnat } from './clan';

// ---------- Tournois ----------

export const CLE_TOURNOI = 'wbc-tournoi-v1';

export function chargerTournoi(): Tournoi | null {
  try {
    const t = JSON.parse(localStorage.getItem(CLE_TOURNOI) ?? 'null');
    if (t?.type === 'equipe' && t.guerre && !enregistrerGuerre(t)) return null; // fiche illisible : guerre oubliée
    if (!(t && (t.type === 'individuel' || t.type === 'competition' || t.type === 'equipe'))) return null;
    // Audit B5 (30/11/2026) : la page a été rechargée en plein duel. Avant, le duel recommençait à 0-0
    // (on pouvait recharger pour retenter un combat perdu) ; maintenant il compte comme perdu.
    if (perdreDuelInterrompu(t)) { try { localStorage.setItem(CLE_TOURNOI, JSON.stringify(t)); } catch { /* tant pis */ } }
    return t;
  } catch {
    return null;
  }
}

export function sauverTournoi() {
  try {
    if (S.tournoi) localStorage.setItem(CLE_TOURNOI, JSON.stringify(S.tournoi));
    else localStorage.removeItem(CLE_TOURNOI);
  } catch { /* stockage indisponible : le tournoi vit seulement dans cette page */ }
}

// Guerre de clan (étape C3) : les lutteurs viennent des fiches des personnages (Interclub, clan adverse).
// false si une fiche n'est pas valide.
export function enregistrerGuerre(t: TournoiEquipe): boolean {
  if (!(t.guerre?.createurs ?? []).every((cr) => createurValide(cr) && !!enregistrerCreateur(cr))) return false;
  const ok = Object.entries(t.guerre?.fiches ?? {}).every(([id, f]) => !!enregistrerFiche(f, id, t.guerre!.grades[id] ?? 1));
  // Photos acceptées des propriétaires (30/11/2026) : visibles au prochain affichage.
  if (ok) for (const id of Object.keys(t.guerre?.fiches ?? {})) void appliquerPhoto(id, proprietaireGuerre(t.guerre!, id));
  return ok;
}


// Envoie le résultat de la guerre au serveur (une seule fois), puis réaffiche.
function envoyerGuerre(t: TournoiEquipe, zone: HTMLElement | null) {
  const g = t.guerre!;
  if (g.envoye || !zone) return;
  zone.innerHTML = '<p class="note">Envoi du résultat au pôle…</p>';
  actionClan('guerre', { rapports: g.rapports ?? [] })
    .then((r) => { g.envoye = true; g.points = Number(r.points) || 0; g.gagnesServeur = Number(r.gagnes) || 0; sauverTournoi(); if (S.tournoi === t) ecranEquipe(t); })
    .catch((e) => { zone.innerHTML = `<p class="alerte">${echap((e as Error).message)}</p><button class="secondaire" data-renvoyer>Réessayer</button>`; zone.querySelector('[data-renvoyer]')?.addEventListener('click', () => envoyerGuerre(t, zone)); });
}

// Bonus de nation d'une équipe, en clair.
export function texteBonusNation(ids: string[]): string {
  const b = bonusNation(ids);
  if (!b.bonus) return `aucun (il faut ${Object.keys(R_.tournoi.equipe.bonusNation)[0]} lutteurs d'une même nation)`;
  const nom = NATIONS.find((n) => n.id === b.nation)?.nom ?? '';
  return `<b>+${Math.round(b.bonus * 100)} %</b> sur les statistiques de toute l'équipe (${b.nombre} lutteurs ${nom === 'USA' ? 'des USA' : `de ${nom}`})`;
}

// Bonus d'équipe des lutteurs inscrits et de mon coach (étape 3, 04/12/2026), en %.
const bonusMesDuels = (mes: string[]) => { const c = coachDe(S.collection); return bonusEquipe([...mes, ...(c && !mes.includes(c) ? [c] : [])]).total; };

// La carte de mes lutteurs (avec fusion et deck) ; celles de l'ordinateur sont les cartes de base.
export const defTournoi = (id: string, moi: boolean) => (moi ? defJoueur(trouverLutteur(id)) : trouverLutteur(id));

export function ecranTournois(message = '') {
  S.partie = null;
  const C = R_.tournoi.individuel;
  const Q = R_.tournoi.equipe;
  const niv = niveauClub(S.collection);
  const equipeOk = niv >= R_.club.niveauTournoiEquipe && equipeDe(S.collection).length >= Q.duels;
  const enCours = S.tournoi && !S.tournoi.recompense;
  // « En ligne » : seulement pendant un événement (Corentin, 04/12/2026).
  const noelEnLigne = tournoiNoelAffiche();
  const equipeEnLigne = tournoiEquipeEnLigne(maintenant());
  app.innerHTML = `
    <main class="sous-menu tournois-ecran" style="--fond-tournois:url('${import.meta.env?.BASE_URL ?? './'}ui/fonds/tournois.webp')">
      ${enTete('Tournois', 'Inscription en pièces, médailles à chaque combat gagné.')}
      ${message}
      ${enCours ? `<section class="bloc reprise-tournoi"><h2>Tournoi en cours</h2><p>${NOM_TOURNOI[S.tournoi!.type]} : reprends là où tu t'es arrêté.</p><button class="principal" data-reprendre-tournoi>Reprendre</button></section>` : ''}
      <section class="bloc tn-carte tn-individuel">
        ${titreBloc(`Tournoi individuel <small>${C.inscription} pièces</small>`, boutonAide('tournoi-individuel', 'Tournoi individuel', `<p>Ton lutteur contre ${C.minimum - 1} à ${C.maximum - 1} adversaires, en double tableau : tu avances tant que tu gagnes ; une première défaite avant les 1/2 finales t'envoie dans le tableau des perdants ; une deuxième t'élimine. +${R_.tournoi.medaillesParCombatGagne} médaille par combat gagné.</p>`))}
        <p>Ton lutteur contre ${C.minimum - 1} à ${C.maximum - 1} adversaires : 2 défaites et tu sors.</p>
        ${schemaDoubleTableau()}
        ${pastilles([{ texte: `+${R_.tournoi.medaillesParCombatGagne} médaille / combat gagné`, ton: 'or' }])}
        <ul class="podium-tuiles" aria-label="Gains du podium">
          <li class="pt-or"><b>1er</b><span>${C.medailles[1]} ${icone('medaille', 'pt-ico')}</span><span>${C.dollars[1]} ${icone('piece', 'pt-ico')}</span><small>+ booster épique</small></li>
          <li class="pt-argent"><b>2e</b><span>${C.medailles[2]} ${icone('medaille', 'pt-ico')}</span><span>${C.dollars[2]} ${icone('piece', 'pt-ico')}</span></li>
          <li class="pt-bronze"><b>3e</b><span>${C.medailles[3]} ${icone('medaille', 'pt-ico')}</span><span>${C.dollars[3]} ${icone('piece', 'pt-ico')}</span></li>
        </ul>
        <div class="tn-actions">
        <button class="principal" data-individuel ${enCours ? 'disabled' : ''}>Contre l'ordinateur</button>
        ${noelEnLigne ? '<a class="secondaire lien-bouton" href="#tournoi-noel">En ligne · Tournoi de Noël</a>' : '<button class="secondaire" disabled>En ligne · pendant un événement</button>'}
        ${boutonTuto('individuel')}
        </div>
      </section>
      <section class="bloc tn-carte tn-equipe">
        ${titreBloc(`Tournoi par équipe <small>${Q.inscription} pièces</small>`, boutonAide('tournoi-equipe', 'Tournoi par équipe', `<p>Les 5 lutteurs de Mon équipe (Collection) contre 5 lutteurs d'un club adverse, un duel chacun. La première équipe à ${Q.victoiresPourGagner} victoires gagne : ${Q.medailles} médailles, ${Q.dollars} pièces et un booster épique.</p>`))}
        <p>Mon équipe contre un club adverse, un duel par lutteur.</p>
        ${pastilles([{ texte: `${Q.victoiresPourGagner} victoires pour gagner`, ton: 'bleu' }, { texte: `${Q.medailles} médailles`, ton: 'or' }, { texte: `${Q.dollars} pièces`, ton: 'or' }, { texte: 'Booster épique', ton: 'violet' }])}
        ${equipeOk ? '' : `<p class="alerte-douce">${icone('cadenas')} Il faut Mon Club au niveau ${R_.club.niveauTournoiEquipe} et ${Q.duels} lutteurs dans Mon équipe (Collection) : club ${niv ? `niveau ${niv}` : 'fermé'}, équipe ${equipeDe(S.collection).length}/${Q.duels}.</p>`}
        <div class="tn-actions">
        <button class="principal" data-equipe ${equipeOk && !enCours ? '' : 'disabled'}>Contre l'ordinateur</button>
        ${equipeEnLigne ? '<a class="secondaire lien-bouton" href="#clan" data-championnat>En ligne · Championnat par équipe</a>' : '<button class="secondaire" disabled>En ligne · pendant le Championnat</button>'}
        ${boutonChampionnat()}
        ${boutonTuto('equipe', false)}
        </div>
      </section>
    </main>`;
  brancherTutos();
  app.querySelector('[data-reprendre-tournoi]')?.addEventListener('click', ecranTournoiEnCours);
  app.querySelector('[data-championnat]')?.addEventListener('click', ouvrirChampionnat);
  // Tournoi de Noël pas encore lu (écran ouvert directement) : on le lit, puis on redessine si besoin.
  void lireTournoiNoel().then((change) => { if (change && location.hash === '#tournois') ecranTournois(message); }).catch(() => { /* pas de réseau */ });
  void lireChampionnat().then((change) => { if (change && location.hash === '#tournois') ecranTournois(message); }).catch(() => { /* pas de réseau */ });
  app.querySelector('[data-individuel]')?.addEventListener('click', () => ecranInscriptionIndividuel(R_.tournoi.individuel.parDefaut));
  app.querySelector('[data-equipe]')?.addEventListener('click', () => ecranInscriptionEquipe(equipeDe(S.collection)));
  window.scrollTo(0, 0);
  if (!S.collection.tutosVus.includes('individuel')) tutoAuto('individuel'); else tutoAuto('equipe');
}

// Refonte 2 (06/12/2026) : le double tableau en petit schéma (maquette Tournois.dc.html) : le tableau
// principal (ton lutteur en rouge) qui monte vers la ceinture, le tableau des perdants en dessous.
// Le texte reprend celui de l'aide du tournoi individuel.
function schemaDoubleTableau(): string {
  const barres = (n: number, cls = '') => `<div class="dt-col">${Array.from({ length: n }, (_, i) => `<i class="${i === 0 ? cls : ''}"></i>`).join('')}</div>`;
  return `<figure class="double-tableau">
    <figcaption>Double tableau</figcaption>
    <div class="dt-principal" aria-hidden="true">${barres(4, 'moi')}${barres(2, 'moi')}${barres(1, 'finale')}${icone('ceinture', 'dt-ceinture')}</div>
    <div class="dt-perdants" aria-hidden="true"><small>Tableau des perdants</small>${barres(2)}${barres(1)}</div>
    <p>Tu avances tant que tu gagnes ; une première défaite avant les 1/2 finales t'envoie dans le tableau des perdants ; une deuxième t'élimine.</p>
  </figure>`;
}

export const NOM_TOURNOI: Record<Tournoi['type'], string> = { individuel: 'Tournoi individuel', competition: 'Compétition', equipe: 'Tournoi par équipe' };

export function ecranInscriptionIndividuel(nombre: number) {
  const C = R_.tournoi.individuel;
  const n = nombreParticipants(nombre);
  // En tournoi, seulement les lutteurs de Mon Club (retours de Corentin du 28/11/2026).
  // Mode solo (étape 3, 04/12/2026) : c'est le coach qui s'inscrit.
  const coach = coachDe(S.collection);
  const miens = coach ? [trouverLutteur(coach)] : [...(DEV ? [LUTTEUR_TEST] : []), ...toutesLesCartes().filter((l) => S.collection.club.includes(l.id) && possede(S.collection, l.id))]; // + Cocoach, lutteur de test (mode développeur)
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete('Tournoi individuel', `Inscription ${C.inscription} pièces (tu as ${S.collection.dollars} pièces)`, '#tournois')}
      <section class="bloc nombre-participants">
        <h2>Participants</h2>
        <div class="compteur">
          <button class="rond" data-moins ${n <= C.minimum ? 'disabled' : ''} aria-label="Un participant de moins">−</button>
          <b>${n}</b>
          <button class="rond" data-plus ${n >= C.maximum ? 'disabled' : ''} aria-label="Un participant de plus">+</button>
        </div>
        <p class="note">Toi et ${n - 1} lutteurs de l'ordinateur, de ${C.minimum} à ${C.maximum}. ${n === 8 ? 'Pas d\'exemption.' : `${(n <= 8 ? 8 : 16) - n} lutteur${(n <= 8 ? 8 : 16) - n > 1 ? 's' : ''} tiré${(n <= 8 ? 8 : 16) - n > 1 ? 's' : ''} au sort passe${(n <= 8 ? 8 : 16) - n > 1 ? 'nt' : ''} directement au tour suivant (exemption).`}</p>
      </section>
      ${miens.length ? '' : `<section class="bloc"><p class="alerte-douce">Ajoute des cartes à ton club pour jouer en tournoi.</p><a class="principal lien-bouton" href="#club">Aller à Mon Club</a></section>`}
      ${miens.length ? `<section class="bloc"><h2>${coach ? 'Inscris ton coach' : 'Choisis ton lutteur de Mon Club'}</h2>${coach ? '<p class="note">Le tournoi individuel se joue avec ton coach : change-le en haut de la Collection.</p>' : ''}${barreFiltres(miens.map((l) => niveauDe(l.id)))}</section>
      <div class="liste-recrues marge">${miens.map((l, i) => `<button data-inscrire="${l.id}" ${attrsFiltre(l, niveauDe(l.id), i)} aria-label="Inscrire ${echap(l.nom)}">${badgePuissance(puissanceDe(l, niveauDe(l.id)))}${miniCarteLutteur(l, `${echap(l.origine)} · ${NOM_RARETE[niveauDe(l.id)]}`, '', niveauDe(l.id))}</button>`).join('')}</div>` : ''}
    </main>`;
  brancherFiltres(app, app.querySelector<HTMLElement>('.liste-recrues'));
  app.querySelector('[data-moins]')?.addEventListener('click', () => ecranInscriptionIndividuel(n - 1));
  app.querySelector('[data-plus]')?.addEventListener('click', () => ecranInscriptionIndividuel(n + 1));
  app.querySelectorAll<HTMLButtonElement>('[data-inscrire]').forEach((b) =>
    b.addEventListener('click', () => {
      const erreur = payerInscription(S.collection, 'individuel');
      if (erreur) return ecranTournois(`<p class="alerte">${echap(erreur)}</p>`);
      S.tournoi = creerIndividuel(b.dataset.inscrire!, n, nouvelleGraine());
      S.paquetTournoi = null;
      sauver(S.collection);
      sauverTournoi();
      chargementAvantCombat('Le tournoi va commencer…');
      ecranTournoiEnCours();
    }),
  );
}

export function ecranInscriptionEquipe(ordre: string[]) {
  const n = R_.tournoi.equipe.duels;
  const dernier = ordre.length - 1;
  const liste = ordre.map((id, i) => {
    const l = trouverLutteur(id);
    return `<li class="ordre-ligne"><span class="ordre-n">${i + 1}</span><span class="vignette">${vignette(l, niveauDe(id))}</span>
      <span class="ordre-nom"><b>${echap(l.nom)}</b><small>${echap(l.origine)} · ${NOM_RARETE[niveauDe(id)]}</small></span>
      <button class="rond" data-monter="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Monter">↑</button>
      <button class="rond" data-descendre="${i}" ${i === dernier ? 'disabled' : ''} aria-label="Descendre">↓</button></li>${i === n - 1 && dernier > i ? '<li class="ordre-separation">Remplaçants : ils ne combattent pas. Fais-en monter un pour l\'aligner.</li>' : ''}`;
  }).join('');
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete('Tournoi par équipe', `Ordre des duels · inscription ${R_.tournoi.equipe.inscription} pièces (tu as ${S.collection.dollars} pièces)`, '#tournois')}
      <section class="bloc"><p>Ton lutteur n°1 affronte leur n°1, etc. Place tes meilleurs où tu veux.</p>
        <p class="bonus-nation">${icone('bonus-nation')} Bonus d'équipe : <b>+${monBonusEquipe(S.collection).total} % de force</b> (tes 5 lutteurs et ton coach : même nation, même spéciale, même série)</p>
        <p class="note">L'équipe de l'ordinateur a aussi le sien. Compose ton équipe et ton coach en haut de la Collection.</p>
        <ol class="ordre-liste">${liste}</ol>
        <button class="principal" data-valider-equipe>Inscrire mon équipe</button></section>
    </main>`;
  const echanger = (i: number, j: number) => {
    const o = [...ordre];
    [o[i], o[j]] = [o[j], o[i]];
    ecranInscriptionEquipe(o);
  };
  app.querySelectorAll<HTMLButtonElement>('[data-monter]').forEach((b) => b.addEventListener('click', () => echanger(Number(b.dataset.monter), Number(b.dataset.monter) - 1)));
  app.querySelectorAll<HTMLButtonElement>('[data-descendre]').forEach((b) => b.addEventListener('click', () => echanger(Number(b.dataset.descendre), Number(b.dataset.descendre) + 1)));
  app.querySelector('[data-valider-equipe]')!.addEventListener('click', () => {
    const erreur = payerInscription(S.collection, 'equipe');
    if (erreur) return ecranTournois(`<p class="alerte">${echap(erreur)}</p>`);
    S.tournoi = creerTournoiEquipe(ordre.slice(0, n), nouvelleGraine());
    S.paquetTournoi = null;
    sauver(S.collection);
    sauverTournoi();
    chargementAvantCombat('Le tournoi va commencer…');
    ecranTournoiEnCours();
  });
  window.scrollTo(0, 0);
}

export function ecranTournoiEnCours() {
  S.partie = null;
  if (!S.tournoi) return ecranTournois();
  if (S.tournoi.type === 'individuel') return ecranIndividuel(S.tournoi);
  if (S.tournoi.type === 'competition') return ecranCompetition(S.tournoi);
  return ecranEquipe(S.tournoi);
}

// Gains de fin : donnés une seule fois, puis montrés dans un booster.
export function sectionFinTournoi(t: Tournoi, titre: string): string {
  if ('essai' in t && t.essai) {
    if (!t.recompense) { t.recompense = []; sauverTournoi(); }
    return '<section class="booster"><p>Tournoi d\'essai terminé : pas de gain. Inscris-toi pour de vrai dans Tournois !</p></section>';
  }
  if (!S.paquetTournoi) {
    const premiereFois = !t.recompense;
    const boosters = recompenserTournoi(S.collection, t, Math.random);
    if (premiereFois && t.type === 'individuel') histoire({ type: 'tournoiIndividuel', place: placesI(t).get(0) ?? 99, invaincu: joueurInvaincu(t) });
    if (premiereFois && t.type !== 'individuel') noterPole({ type: 'tournoiEquipe' }); // Entraînement du pôle (étape 6)
    if (premiereFois && t.type === 'individuel') quete({ type: 'tournoi', place: placesI(t).get(0) ?? 99, lutteur: t.lutteurs[0] });
    if (premiereFois && t.type === 'individuel' && t.saison !== undefined) saison({ type: 'competition', palier: t.saison, place: placesI(t).get(0) ?? 99 });
    // Mini-saison du Personnage (1er/12/2026) : étape réussie → récompense, étape suivante (ou nouveau cycle).
    if (premiereFois && t.type === 'individuel' && t.perso !== undefined) {
      const m = noterMiniSaison(S.collection, t.perso, placesI(t).get(0) ?? 99, Math.random);
      boosters.push(...m.boosters);
      if (m.finCycle) annoncer('Champion olympique !', '#personnage', `Ton lutteur a gagné les Jeux${m.cadre ? ' : nouveau cadre « Champion olympique »' : ''}. Un nouveau cycle commence.`);
      if (m.reussie) programmerPublication(S.collection); // classement « Progression personnage »
      if (m.reussie && !m.finCycle) annoncer('Étape réussie !', '#personnage', 'Prochaine étape de sa mini-saison dans « Mon lutteur ».');
    }
    if (premiereFois && t.type === 'equipe') histoire({ type: 'tournoiEquipe', gagne: scoreEquipe(t)[0] >= R_.tournoi.equipe.victoiresPourGagner });
    sauver(S.collection);
    sauverTournoi();
    S.paquetTournoi = boosters.length ? { titre, boosters, ouvert: false } : null;
  }
  if (!S.paquetTournoi && t.type === 'equipe' && t.guerre) return ''; // guerre de clan : les récompenses arrivent lundi
  return S.paquetTournoi ? sectionPaquet(S.paquetTournoi) : '<section class="booster"><p>Pas de gain cette fois. Retente ta chance !</p></section>';
}

export const textePlace = (pl: number) => (pl === 1 ? icone('podium-or') : pl === 2 ? icone('podium-argent') : pl === 3 ? icone('podium-bronze') : `${pl}e`);

// Moment à partager en fin de tournoi individuel (ou de compétition de la saison) : un podium, un
// titre, et la médaille d'or olympique. Pas pour un tournoi d'essai.
function momentTournoi(t: Individuel, place: number | undefined): Moment | null {
  if (!place || place > 3 || ('essai' in t && t.essai)) return null;
  const nom = t.nom ?? 'Tournoi individuel';
  const jo = t.saison !== undefined && PALIERS[t.saison]?.nom === 'Les Jeux';
  const titre = jo && place === 1 ? 'OR OLYMPIQUE !' : place === 1 ? 'CHAMPION !' : 'PODIUM !';
  const rang = place === 1 ? '1er' : `${place}e`;
  const def = defJoueur(trouverLutteur(t.lutteurs[0]));
  return {
    titre, sousTitre: `${rang} : ${nom}`, def, coach: S.collection.coach || 'Toi',
    texte: `${jo && place === 1 ? 'Médaille d\'or aux Jeux' : `${rang} ${jo ? 'aux Jeux' : `au ${nom}`}`} avec ${def.nom} ! Viens jouer à Wrestling Battle Card :`,
  };
}

export function ecranIndividuel(t: Individuel) {
  const prochain = avancerI(t, (i) => defTournoi(t.lutteurs[i], i === 0), S.collection.niveau);
  sauverTournoi();
  const nom = (i: number | null) => (i === null ? '…' : i === 0 ? `<b class="moi">${echap(trouverLutteur(t.lutteurs[0]).nom)}</b>` : echap(trouverLutteur(t.lutteurs[i]).nom));
  const ligne = (m: MatchI) => {
    const k = t.matchs.indexOf(m);
    const v = m.vainqueur;
    const cote = (i: number | null) => `<span class="${v !== null ? (v === i ? 'gagnant' : 'perdant') : ''}">${nom(i)}</span>`;
    return `<li class="match ${m.a === 0 || m.b === 0 ? 'avec-moi' : ''} ${k === prochain ? 'prochain' : ''}">
      <small>${echap(nomMatch(m))}</small>${cote(m.a)}<i>contre</i>${cote(m.b)}${m.detail ? `<small class="detail">${echap(m.detail)}</small>` : ''}</li>`;
  };
  const visibles = (tab: MatchI['tableau']) => t.matchs.filter((m) => m.tableau === tab && !exemption(m));
  const ex = exemptes(t);
  const fin = finieI(t);
  const p = placesI(t);
  const maPlace = p.get(0);
  const classement = fin ? `<section class="bloc"><h2>Classement</h2><ol class="classement">${[...p.entries()].sort((x, y) => x[1] - y[1]).map(([i, pl]) => `<li class="${i === 0 ? 'moi' : ''}"><span class="place p${pl}">${textePlace(pl)}</span>${nom(i)}</li>`).join('')}</ol></section>` : '';
  const m = prochain !== null ? t.matchs[prochain] : null;
  const adversaire = m ? (m.a === 0 ? m.b : m.a) : null;
  // Tours du tableau des perdants renumérotés : un tour réglé seulement par des exemptions n'apparaît pas.
  const perdants = visibles('perdants');
  const toursP = [...new Set(perdants.map((x) => x.tour))].sort((x, y) => x - y);
  const nomMatch = (x: MatchI) => (x.tableau === 'perdants' && x.nom.startsWith('Tableau') ? `Tableau des perdants, tour ${toursP.indexOf(x.tour) + 1}` : x.nom);
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete(t.nom ?? 'Tournoi individuel', fin ? `Terminé : tu finis ${maPlace === 1 ? '1er' : `${maPlace}e`}` : `${t.lutteurs.length} lutteurs · ton lutteur : ${echap(trouverLutteur(t.lutteurs[0]).nom)}`, '#tournois')}
      ${m ? `<section class="bloc prochain-combat"><h2>${echap(nomMatch(m))}</h2><p>${nom(0)} contre ${nom(adversaire)}</p><button class="principal" data-combattre>Combattre</button>${boutonAuto('data-combattre-auto', '', 'tournoi', t.lutteurs[0], t.lutteurs[adversaire!])}</section>` : ''}
      ${fin ? sectionFinTournoi(t, maPlace === 1 ? 'Tournoi individuel gagné' : 'Tournoi individuel') : ''}
      ${fin && momentTournoi(t, maPlace) ? `<div class="marge">${boutonPartage('Partager ce moment')}</div>` : ''}
      ${classement}
      <section class="bloc tableau-tournoi"><h2>Tableau principal</h2>
        ${ex.length ? `<p class="note">Exempté${ex.length > 1 ? 's' : ''} du premier tour : ${ex.map(nom).join(', ')}</p>` : ''}
        ${arbreTableau(visibles('principal'), nom, prochain === null ? null : t.matchs[prochain])}</section>
      <section class="bloc tableau-tournoi perdants"><h2>Tableau des perdants</h2>
        <p class="note">Une première défaite avant les 1/2 finales mène ici (côté A pour le haut du tableau, côté B pour le bas) ; une deuxième élimine. Le vainqueur de chaque côté affronte le perdant de la 1/2 finale opposée pour aller en petite finale : au mieux 3e.</p>
        <ul class="matchs">${perdants.length ? perdants.map(ligne).join('') : '<li class="match"><small>En attente des premiers perdants</small></li>'}</ul></section>
      <section class="bloc"><h2>Finales</h2><ul class="matchs">${visibles('finales').map(ligne).join('')}</ul></section>
      ${fin ? '<button class="principal marge" data-terminer>Terminer</button>' : '<button class="lien marge" data-abandonner-tournoi>Abandonner le tournoi</button>'}
    </main>`;
  activerReflets(app);
  brancherPartage(app, () => momentTournoi(t, maPlace));
  app.querySelector('[data-combattre]')?.addEventListener('click', () => lancerCombatTournoi(prochain!, t.lutteurs[0], t.lutteurs[adversaire!]));
  app.querySelector('[data-combattre-auto]')?.addEventListener('click', () => lancerCombatTournoi(prochain!, t.lutteurs[0], t.lutteurs[adversaire!], true));
  brancherFinTournoi();
  window.scrollTo(0, 0);
}

// Refonte 2 (06/12/2026, accord de Corentin) : le tableau principal d'un tournoi en cours dessiné en arbre,
// une colonne par tour (1er tour à gauche, 1/2 finales à droite), qu'on fait glisser de côté sur téléphone.
// Ton lutteur en rouge, le prochain combat entouré en orange, le vainqueur de chaque match en gras.
function arbreTableau(matchs: MatchI[], nom: (i: number | null) => string, prochain: MatchI | null): string {
  const tours = [...new Set(matchs.map((m) => m.tour))].sort((x, y) => x - y);
  if (!tours.length) return '<p class="note">Le tableau se remplit au premier tour.</p>';
  const cote = (m: MatchI, i: number | null) => `<span class="at-cote ${i === 0 ? 'moi' : ''} ${m.vainqueur !== null ? (m.vainqueur === i ? 'gagnant' : 'perdant') : ''}">${nom(i)}</span>`;
  const colonnes = tours.map((tour) => {
    const ms = matchs.filter((m) => m.tour === tour);
    return `<div class="at-col"><small class="at-tour">${echap(ms[0].nom)}</small><div class="at-matchs">${ms.map((m) =>
      `<div class="at-match ${m.a === 0 || m.b === 0 ? 'avec-moi' : ''} ${m === prochain ? 'prochain' : ''}">${cote(m, m.a)}${cote(m, m.b)}</div>`).join('')}</div></div>`;
  }).join('');
  return `<div class="arbre-tableau" role="list" aria-label="Tableau principal en arbre">${colonnes}<div class="at-col at-fin" aria-hidden="true">${icone('ceinture', 'at-ceinture')}</div></div>`;
}

export function ecranCompetition(c: Competition) {
  const prochain = avancer(c, (i) => defTournoi(c.lutteurs[i], i === 0), S.collection.niveau);
  sauverTournoi();
  const nom = (i: number | null) => (i === null ? '…' : i === 0 ? `<b class="moi">${echap(trouverLutteur(c.lutteurs[0]).nom)}</b>` : echap(trouverLutteur(c.lutteurs[i]).nom));
  const ligne = (k: CleMatch) => {
    const m = c.matchs[k];
    const v = m.vainqueur;
    const cote = (i: number | null) => `<span class="${v !== null ? (v === i ? 'gagnant' : 'perdant') : ''}">${nom(i)}</span>`;
    return `<li class="match ${m.a === 0 || m.b === 0 ? 'avec-moi' : ''} ${k === prochain ? 'prochain' : ''}">
      <small>${NOM_MATCH[k]}</small>${cote(m.a)}<i>contre</i>${cote(m.b)}${m.detail ? `<small class="detail">${echap(m.detail)}</small>` : ''}</li>`;
  };
  const tableau = (t: 0 | 1) => `
    <section class="bloc tableau-tournoi"><h2>Tableau ${t === 0 ? 'A' : 'B'}</h2>
      <p class="note">Qualifié d'office pour la 1/2 finale : ${nom(c.tableaux[t][0])}</p>
      <ul class="matchs">${ligne(t === 0 ? 'QA' : 'QB')}${ligne(t === 0 ? 'SA' : 'SB')}</ul></section>`;
  const fin = finie(c);
  const p = places(c);
  const classement = fin ? `<section class="bloc"><h2>Classement</h2><ol class="classement">${[...p.entries()].sort((x, y) => x[1] - y[1]).map(([i, pl]) => `<li class="${i === 0 ? 'moi' : ''}"><span class="place p${pl}">${textePlace(pl)}</span>${nom(i)}</li>`).join('')}</ol></section>` : '';
  const maPlace = p.get(0);
  const adversaire = prochain ? (c.matchs[prochain].a === 0 ? c.matchs[prochain].b : c.matchs[prochain].a) : null;
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete('Compétition', fin ? `Terminé : tu finis ${maPlace === 1 ? '1er' : `${maPlace}e`}` : `Ton lutteur : ${echap(trouverLutteur(c.lutteurs[0]).nom)}`, '#tournois')}
      ${prochain ? `<section class="bloc prochain-combat"><h2>${NOM_MATCH[prochain]}</h2><p>${nom(0)} contre ${nom(adversaire)}</p><button class="principal" data-combattre>Combattre</button>${boutonAuto('data-combattre-auto', '', 'tournoi', c.lutteurs[0], c.lutteurs[adversaire!])}</section>` : ''}
      ${fin ? sectionFinTournoi(c, maPlace === 1 ? 'Compétition gagnée' : 'Compétition') : ''}
      ${classement}
      ${tableau(0)}${tableau(1)}
      <section class="bloc"><h2>Repêchage et finales</h2><ul class="matchs">${(['R1', 'R2', 'F', 'R3'] as CleMatch[]).map(ligne).join('')}</ul></section>
      ${fin ? '<button class="principal marge" data-terminer>Terminer</button>' : '<button class="lien marge" data-abandonner-tournoi>Abandonner le tournoi</button>'}
    </main>`;
  activerReflets(app);
  const combattre = (auto: boolean) => {
    const m = c.matchs[prochain!];
    lancerCombatTournoi(prochain!, c.lutteurs[0], c.lutteurs[m.a === 0 ? m.b! : m.a!], auto);
  };
  app.querySelector('[data-combattre]')?.addEventListener('click', () => combattre(false));
  app.querySelector('[data-combattre-auto]')?.addEventListener('click', () => combattre(true));
  brancherFinTournoi();
  window.scrollTo(0, 0);
}

export function ecranEquipe(t: TournoiEquipe) {
  const [moi, eux] = scoreEquipe(t);
  const prochain = prochainDuel(t);
  const fin = equipeFinie(t);
  const gagne = moi > eux;
  const duels = t.mes.map((id, i) => {
    const r = t.resultats[i];
    const a = trouverLutteur(id), b = trouverLutteur(t.leurs[i]);
    return `<li class="match avec-moi ${i === prochain ? 'prochain' : ''}"><small>Duel ${i + 1}</small>
      <span class="${r === true ? 'gagnant' : r === false ? 'perdant' : ''}"><b class="moi">${echap(a.nom)}</b></span><i>contre</i>
      <span class="${r === false ? 'gagnant' : r === true ? 'perdant' : ''}">${echap(b.nom)}</span>
      ${t.details[i] ? `<small class="detail">${echap(t.details[i])}</small>` : r === null && fin ? '<small class="detail">Pas joué</small>' : ''}</li>`;
  }).join('');
  const g = t.guerre;
  poserFond(g ? 'clan' : 'tournois'); // la guerre de clan garde le fond du clan (même après un combat)
  const blocGuerre = g && fin ? `<section class="bloc fin-guerre">${g.envoye
    ? `<h2>${gagne ? 'Rencontre gagnée !' : 'Rencontre terminée'}</h2><p><b>+${g.points ?? 0} point${(g.points ?? 0) > 1 ? 's' : ''}</b> pour ton pôle (${g.gagnesServeur ?? moi} duel${(g.gagnesServeur ?? moi) > 1 ? 's' : ''} gagné${(g.gagnesServeur ?? moi) > 1 ? 's' : ''}${(g.gagnesServeur ?? moi) >= R_.tournoi.equipe.victoiresPourGagner ? ' + 2 de victoire' : ''}, vérifié par le serveur). Résultats et récompenses dimanche midi, selon la place du pôle.</p>${g.gagnesServeur !== undefined && g.gagnesServeur !== moi ? '<p class="note">Le serveur n\'a pas pu vérifier tous tes duels : seuls les duels vérifiés comptent.</p>' : ''}`
    : '<div data-envoi-guerre><p class="note">Envoi du résultat au pôle…</p></div>'}</section>` : '';
  const avisFin = g && !fin ? '<p class="note">Termine tes 5 duels avant <b>dimanche midi</b> : après, la rencontre ne compte plus.</p>' : '';
  app.innerHTML = `
    <main class="sous-menu">
      ${g ? enTete('Championnat par équipe', `Ton pôle contre ${echap(t.nomAdverse)}${g.niveau === 'fort' ? ' (ordinateur fort)' : ''}${g.bonusClan ? ` · ton pôle +${g.bonusClan} %` : ''}${g.buffAdverse || g.bonusEux ? ` · adversaires +${(g.buffAdverse ?? 0) + (g.bonusEux ?? 0)} %` : ''}`, '#clan')
        : enTete('Tournoi par équipe', `Club de ${echap(S.collection.coach ?? '')} contre ${echap(t.nomAdverse)}`, '#tournois')}
      <section class="bloc score-equipe"><span>${moi}</span><i>–</i><span>${eux}</span></section>
      ${avisFin}${blocGuerre}
      ${g ? `<section class="bloc"><p class="bonus-nation">${icone('bonus-nation')} Ton bonus de nation : ${texteBonusNation(t.mes)}</p>
        <p class="bonus-nation adverse">${icone('bonus-nation')} ${echap(t.nomAdverse)} : ${texteBonusNation(t.leurs)}</p></section>`
        : `<section class="bloc"><p class="bonus-nation">${icone('bonus-nation')} Ton bonus d'équipe : <b>+${bonusMesDuels(t.mes)} % de force</b></p>
        <p class="bonus-nation adverse">${icone('bonus-nation')} ${echap(t.nomAdverse)} : <b>+${bonusEquipe(t.leurs).total} % de force</b></p></section>`}
      ${prochain !== null ? `<section class="bloc prochain-combat"><h2>Duel ${prochain + 1}</h2><p><b class="moi">${echap(trouverLutteur(t.mes[prochain]).nom)}</b> contre ${echap(trouverLutteur(t.leurs[prochain]).nom)}</p><button class="principal" data-combattre>Combattre</button>${g ? '' : boutonAuto('data-combattre-auto', '', 'tournoi', t.mes[prochain], t.leurs[prochain])}</section>` : ''}
      ${fin ? sectionFinTournoi(t, g ? 'Championnat par équipe' : gagne ? 'Tournoi par équipe gagné' : 'Tournoi par équipe') : ''}
      <section class="bloc"><h2>Les duels</h2><ul class="matchs">${duels}</ul></section>
      ${fin ? (g && !g.envoye ? '' : '<button class="principal marge" data-terminer>Terminer</button>') : `<button class="lien marge" data-abandonner-tournoi>${g ? 'Abandonner (les duels restants sont perdus)' : 'Abandonner le tournoi'}</button>`}
    </main>`;
  activerReflets(app);
  if (g && fin && !g.envoye) envoyerGuerre(t, app.querySelector('[data-envoi-guerre]'));
  app.querySelector('[data-combattre]')?.addEventListener('click', () => lancerCombatTournoi(prochain!, t.mes[prochain!], t.leurs[prochain!]));
  app.querySelector('[data-combattre-auto]')?.addEventListener('click', () => lancerCombatTournoi(prochain!, t.mes[prochain!], t.leurs[prochain!], true));
  brancherFinTournoi();
  window.scrollTo(0, 0);
}

export function allerAuxTournois(guerre = false) {
  if (guerre) { location.hash = '#clan'; return; }
  if (location.hash === '#tournois') ecranTournois();
  else location.hash = '#tournois';
}

export function brancherFinTournoi() {
  app.querySelector('[data-ouvrir-paquet]')?.addEventListener('click', () => S.paquetTournoi && revelerPaquet(S.paquetTournoi, ecranTournoiEnCours));
  app.querySelector('[data-terminer]')?.addEventListener('click', () => {
    const guerre = S.tournoi?.type === 'equipe' && !!S.tournoi.guerre;
    S.tournoi = null;
    S.paquetTournoi = null;
    sauverTournoi();
    allerAuxTournois(guerre);
  });
  const ab = app.querySelector<HTMLButtonElement>('[data-abandonner-tournoi]');
  ab?.addEventListener('click', () => {
    if (!ab.dataset.confirme) {
      ab.dataset.confirme = '1';
      ab.textContent = S.tournoi?.type === 'equipe' && S.tournoi.guerre ? 'Appuie encore : les duels restants comptent comme perdus' : 'Appuie encore : l\'inscription est perdue (les médailles gagnées restent)';
      return;
    }
    // Guerre de clan : abandonner termine la guerre (duels restants perdus) et envoie le résultat.
    if (S.tournoi?.type === 'equipe' && S.tournoi.guerre) {
      const t = S.tournoi;
      t.resultats = t.resultats.map((r) => r ?? false);
      t.details = t.details.map((d, i) => d || (t.resultats[i] === false ? 'par abandon' : d));
      sauverTournoi();
      return ecranEquipe(t);
    }
    S.tournoi = null;
    S.paquetTournoi = null;
    sauverTournoi();
    allerAuxTournois();
  });
}

export function lancerCombatTournoi(cle: CleMatch | number, idMoi: string, idLui: string, auto = false) {
  if (location.hash) history.replaceState(null, '', location.pathname);
  S.mode = 'solo';
  S.HUMAIN = 0;
  S.ORDI = 1;
  // Tournoi par équipe : le bonus de nation de chaque équipe s'applique à ses lutteurs.
  const equipe = S.tournoi?.type === 'equipe' ? S.tournoi : null;
  // Hors guerre de clan (étape 3, 04/12/2026) : le bonus d'équipe (force) remplace le bonus de nation,
  // pour mon équipe (5 + coach) comme pour celle de l'ordinateur ; tournoi individuel : celui de mon coach.
  const guerre = equipe?.guerre;
  const bMoi = guerre ? bonusNation(equipe!.mes).bonus : 0;
  const bLui = guerre ? bonusNation(equipe!.leurs).bonus : 0;
  const eqMoi = guerre ? 0 : equipe ? bonusMesDuels(equipe.mes) : monBonusEquipe(S.collection).total;
  const eqLui = guerre || !equipe ? 0 : bonusEquipe(equipe.leurs).total;
  S.bonusEnCours = equipe ? { moi: guerre ? bMoi : eqMoi / 100, lui: guerre ? bLui : eqLui / 100, equipe: !guerre } : null;
  const niveau = guerre ? guerre.niveau : S.tournoi?.type === 'individuel' && typeof cle === 'number' ? niveauMatchI(S.tournoi, cle, S.collection.niveau) : S.collection.niveau;
  // Guerre de clan : les lutteurs des fiches tels quels (pas de buff, pas de renfort), sauf le buff
  // temporaire de l'équipe de l'ordinateur fixé par le serveur.
  // 1er/12/2026 : plus les bonus de puissance des clans (le serveur fait le même calcul : verif-guerre.ts).
  const defMoi = guerre ? avecBuffTemporaire(trouverLutteur(idMoi), guerre.bonusClan ?? 0) : defTournoi(idMoi, true);
  const defLui = guerre ? avecBuffTemporaire(trouverLutteur(idLui), (guerre.buffAdverse ?? 0) + (guerre.bonusEux ?? 0)) : defRenforcee(defTournoi(idLui, false), renfortDe(S.collection, 'tournoi', idLui)); // renforcé à chaque victoire (28/11/2026)
  // Guerre de clan : le numéro de hasard du duel vient du serveur (il rejouera le duel pour le vérifier).
  const graine = guerre?.graines && typeof cle === 'number' ? guerre.graines[cle] : nouvelleGraine();
  S.partie = new Partie(idMoi, idLui, graine, niveau, avecBonusEquipe(avecBonus(defMoi, bMoi), eqMoi), [], false, avecBonusEquipe(avecBonus(defLui, bLui), eqLui));
  S.tours = [];
  S.scoresPeriodes = [];
  S.enAttente = false;
  S.endurancesAvant = null;
  S.recompenseDonnee = true; // pas de récompense d'arène
  S.tuto = false;
  S.enTournoi = cle;
  if (S.tournoi) { (S.tournoi as { duelEnCours?: CleMatch | number }).duelEnCours = cle; sauverTournoi(); } // audit B5
  S.interclubEnCours = false;
  demarrer(auto);
}

// Fin d'un combat du joueur dans un tournoi : on note le résultat, +1 médaille s'il gagne.
export function finCombatTournoi(abandon: boolean) {
  if (combatNoelEnCours()) return finCombatNoel(abandon); // Tournoi de Noël en ligne (03/12/2026)
  if (combatChampionnatEnCours()) return finCombatChampionnat(abandon); // championnat entre joueurs (04/12/2026)
  const cle = S.enTournoi;
  if (S.tournoi) delete (S.tournoi as { duelEnCours?: unknown }).duelEnCours;
  S.enTournoi = null;
  S.bonusEnCours = null;
  if (!S.partie || !S.tournoi || cle === null) return ecranTournois();
  const e = S.partie.etat;
  const gagne = !abandon && e.vainqueur === S.HUMAIN;
  if (!abandon) sonFin(`tournoi-${S.partie.debut}`, gagne, e.finPar === 'tombe');
  const essaiT = 'essai' in S.tournoi && !!S.tournoi.essai;
  const enGuerre = S.tournoi.type === 'equipe' && !!S.tournoi.guerre;
  // Guerre vérifiée : les choix du joueur à chaque tour partent au serveur, qui rejoue le duel.
  if (enGuerre && S.tournoi.type === 'equipe' && S.tournoi.guerre?.rapports && typeof cle === 'number') {
    S.tournoi.guerre.rapports[cle] = abandon ? null : S.partie.rapport().tours.map((x) => ({ h: x.h, ...(x.f ? { f: x.f } : {}) }));
  }
  if (!abandon && !essaiT && !enGuerre) noterCombatAuto(S.collection, 'tournoi', S.partie.idOrdi, gagne, S.combatEnAuto);
  if (!abandon && !essaiT) queteCombat(e, S.tournoi.type === 'equipe' ? 'equipe' : 'tournoi', S.partie.niveau);
  const detail = abandon ? 'par abandon' : e.finPar === 'tombe' ? 'par tombé'
    : `${Math.max(e.joueurs[0].periodesGagnees, e.joueurs[1].periodesGagnees)} périodes à ${Math.min(e.joueurs[0].periodesGagnees, e.joueurs[1].periodesGagnees)}`;
  if (S.tournoi.type === 'individuel' && typeof cle === 'number') {
    const m = S.tournoi.matchs[cle];
    enregistrerI(S.tournoi, cle, gagne ? 0 : (m.a === 0 ? m.b! : m.a!), detail);
  } else if (S.tournoi.type === 'competition' && typeof cle === 'string') {
    const m = S.tournoi.matchs[cle];
    const lui = m.a === 0 ? m.b! : m.a!;
    enregistrer(S.tournoi, cle, gagne ? 0 : lui, detail);
  } else if (S.tournoi.type === 'equipe' && typeof cle === 'number') {
    enregistrerDuel(S.tournoi, cle, gagne, detail);
  }
  if (gagne && !essaiT) {
    gagnerCombatTournoi(S.collection, S.tournoi);
    if (S.partie.niveau === 'fort' && !S.combatEnAuto) victoireFort(S.collection); // classement « Ordinateur fort »
    histoire({ type: 'victoire', nation: trouverLutteur(S.partie.idOrdi).nation, niveau: S.partie.niveau, auto: S.combatEnAuto });
  }
  sauver(S.collection);
  sauverTournoi();
  const lutteur = e.joueurs[gagne ? S.HUMAIN : S.ORDI].def;
  const anciens = S.tours.slice().reverse().map((t) => htmlTourAncien(t, e)).join('');
  S.partie = null;
  app.innerHTML = `
    <main class="fin">
      <section class="verdict ${gagne ? 'rouge' : 'bleu'}">
        <div class="rayons" aria-hidden="true"></div>
        <div class="verdict-portrait">${portrait(lutteur)}</div>
        <h1 class="onomato ${gagne ? 'rouge' : 'bleu'}">${gagne ? 'VICTOIRE !' : 'DÉFAITE…'}</h1>
        <p>${echap(lutteur.nom)} gagne ${detail}.</p>
        ${S.combatEnAuto ? `<p class="hist">${texteAuto()}</p>` : ''}
        ${gagne ? `<p class="recap-gains">${ICONE_MEDAILLE}<b>+${R_.tournoi.medaillesParCombatGagne} médaille</b></p>` : ''}
      </section>
      <div class="fin-boutons"><button class="principal" data-suite-tournoi>${enGuerre ? 'Voir la rencontre' : 'Voir le tournoi'}</button></div>
      ${anciens ? `<section class="journal"><h2>Le combat tour par tour</h2>${anciens}</section>` : ''}
    </main>`;
  app.querySelector('[data-suite-tournoi]')!.addEventListener('click', ecranTournoiEnCours);
  window.scrollTo(0, 0);
}
