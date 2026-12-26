// Mode histoire, boîte à récompenses, quêtes du jour, scènes de dialogue et saison sportive.

import { brancherGlissants, glissant } from './glissant';
import { bulleAccueil } from '../accueil-unique';
import type { Ligne } from '../annonces';
import { noterPole } from '../entrainement-pole-en-ligne';
import { noterMarques } from '../marques';
import { noterBeach } from '../beach';
import { noterNoel } from '../noel';
import { noterPass, semaineDe } from '../pass';
import { noterPersonnage } from '../personnage-quetes';
import { chargementAvantCombat } from '../chargement';
import { programmerPublication } from '../classement';
import { attrsFiltre, badgePuissance, barreFiltres, brancherFiltres, puissanceDe } from './filtres';
import { ACTIONS, LUTTEURS, LUTTEUR_TEST, REGLES, ID_COCOACH, ID_RIVAL, trouverLutteur, REGLES as R_, type DefLutteur, type EtatCombat, type Niveau } from '../../moteur';
import { NOM_RARETE, activerReflets } from '../carte';
import { recompensesClub, lignesBoostersDuJour, noterBattuMain, adversaireAuto, nbExemplaires, niveauClub, possede, sauver, type Booster, type RecompenseAOuvrir, type SourceRecompense } from '../collection';
import { portraitPersonnage } from '../portrait';
import { jourDe } from '../club';
import { recompenseDisponible } from '../quotidien';
import { payerInscription } from '../tournoi';
import { changerQuete, destinationQuete, noterQuete, queteDe, quetesDuJour, quetesNouvelles, quetesVues, texteRecompense, type EvenementQuete } from '../quetes';
import { noterMystereHistoire, noterMystereSaison, mystereDe } from '../mystere';
import { progresMystere, queteEnCours, queteReussie, placeChemin, pageDeQuete, nbPagesHistoire } from '../../moteur';
import { ETAPES, NB_ETAPES, histoireFinie, noterHistoire, passerEtape, passerQuete, progression, recompenseDe, texteRecompense as texteRecompenseHistoire, type EvenementHistoire } from '../histoire';
import { areneTerminee, etapeArene, nationsArene } from '../arene';
import { palierBloque, PALIERS, creerCompetitionSaison, nbPaliers, noterSaison, nouvelleSaison, passerPalier, saisonOlympique, objectifPalier, recompensePalier, saisonFinie, saisonOuverte, type EvenementSaison } from '../saison';
import { PERSONNAGES, SCENES, scenesEnCours, varianteScene, type Personnage, type Replique } from '../dialogues';
import { DEV } from '../dev';
import { niveauDe } from './accueil';
import { miniCarteLutteur } from './club';
import { cartes as toutesLesCartes } from './collection';
import { lancer } from './combat';
import { S, app, echap, enTete, nouvelleGraine } from './commun';
import { boutonAide } from './aide-ecran';
import { vitrine } from './vitrine';
import { revelerPaquet, texteGains, visuelPaquet } from './fin';
import { coucherEcran, revenir } from './menu-principal';
import { jouer } from '../son';
import { ecranTournoiEnCours, sauverTournoi } from './tournois';
import { noterParcours } from './stats';
import { icone } from './icones';
import { verifierLuttes } from '../luttes-deblocage';

// ---------- Modes histoire (histoire et saison) ----------


// ---------- Boîte à récompenses ----------
// Tout ce qui est gagné ailleurs qu'en fin de combat (étapes, paliers, quêtes, Mon Club) arrive dans
// une seule boîte, gardée dans la sauvegarde. Les cartes sont déjà dans la collection : la boîte
// sert à les découvrir.

export const NOM_SOURCE: Record<SourceRecompense, string> = { histoire: 'Mode histoire', saison: 'Saison sportive', quetes: 'Quêtes du jour', club: 'Mon Club', classement: 'Classement', parrainage: 'Parrainage', quotidien: 'Retour au jeu', pass: 'Pass Lutteur', personnage: 'Ton lutteur', clan: 'Championnat par équipe', evenement: 'Événement cadeau', amis: 'Entre amis', tapis: 'Tapis Libre' };

export function mettreEnBoite(titre: string, source: SourceRecompense, boosters: Booster[]) {
  if (boosters.length) S.collection.aOuvrir.push({ titre, source, boosters });
}

// Monde ouvert (Corentin, 08/12/2026) : les récompenses de la boîte s'ouvrent à la suite, l'une après l'autre, chacune
// retirée de la boîte dès son ouverture (elle ne peut pas être découverte deux fois). `fin` : quand il n'en reste plus.
// `resumeFinal` (étape C Prime Time, Corentin, 18/12/2026) : pas de résumé entre deux récompenses (« Récompense 2/5 » en
// tête), un seul résumé à la fin, en 3 colonnes, pour tout ce qui a été ouvert. Le monde garde un résumé par récompense.
export function ouvrirRecompensesALaSuite(fin: () => void, resumeFinal = false) {
  S.paquetBoite = null;
  const total = S.collection.aOuvrir.length;
  const ouverts: Booster[] = [];
  const suivante = (k: number) => {
    const r = S.collection.aOuvrir.shift();
    if (!r) {
      if (!resumeFinal || !ouverts.length) return fin();
      const titre = k > 2 ? `${k - 1} récompenses ouvertes` : 'Récompense ouverte';
      return revelerPaquet({ titre, boosters: ouverts, ouvert: true, resumeSeul: true }, fin);
    }
    sauver(S.collection);
    ouverts.push(...r.boosters);
    revelerPaquet({ titre: r.titre, boosters: r.boosters, ouvert: false, sansRecap: resumeFinal, rang: resumeFinal ? [k, total] : undefined }, () => suivante(k + 1));
  };
  suivante(1);
}

// Petit lien vers la boîte, en haut des écrans qui donnent des récompenses.
export function lienBoite(): string {
  const n = S.collection.aOuvrir.length;
  return n ? `<a class="lien-boite" href="#recompenses">${icone('cadeau')} ${n} récompense${n > 1 ? 's' : ''} à ouvrir</a>` : '';
}

// La boîte à récompenses en Prime Time (étape C, Corentin, 18/12/2026) : couchée, la prochaine récompense en grand avec
// « Tout ouvrir », la liste à droite. Tout s'ouvre à la suite, puis un seul résumé ; « Continuer » ramène d'où l'on vient.
export function ecranRecompenses() {
  S.partie = null;
  S.paquetBoite = null;
  document.querySelector('.bulle-histoire')?.remove();
  const T = R_.primeTime.recompenses;
  const liste = S.collection.aOuvrir;
  const contenu = (r: RecompenseAOuvrir) => {
    const somme = (f: (b: Booster) => number | undefined) => r.boosters.reduce((x, b) => x + (f(b) ?? 0), 0);
    const n = somme((b) => b.cartes.length);
    const g = texteGains({ medailles: somme((b) => b.medailles), dollars: somme((b) => b.dollars), objets: r.boosters.flatMap((b) => b.objets ?? []) });
    return [n ? `${n} carte${n > 1 ? 's' : ''}` : '', g].filter(Boolean).join(' · ');
  };
  const premiere = liste[0];
  app.innerHTML = `<main class="pt-menu pt-recompenses pt-ecran" aria-label="${echap(T.titre)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-rc="retour">‹ Retour</button>
      <h1 class="pt-titre pt-av-titre">${echap(T.titre)}</h1>
      <span class="pt-vide"></span>
      <span class="pt-pieces">${S.collection.dollars ?? 0} <small>pièces</small></span>
    </header>
    ${premiere ? `<div class="pt-rc-grille">
      <section class="pt-rc-une">
        <button type="button" class="pt-rc-sachet" data-rc="ouvrir" aria-label="${echap(T.toutOuvrir)}">${visuelPaquet(premiere.boosters[0], liste.length > 1 ? `<span class="paquet-x">×${liste.length}</span>` : '')}</button>
        <div class="pt-rc-texte">
          <div class="pt-etiquettes"><span class="pt-vif">${echap(T.aOuvrir)}</span><span>${echap(NOM_SOURCE[premiere.source])}</span></div>
          <p class="pt-titre pt-rc-nom">${echap(premiere.titre)}</p>
          <p class="pt-phrase">${echap(contenu(premiere))}</p>
          <button type="button" class="pt-vif-bouton pt-titre" data-rc="ouvrir">${echap(liste.length > 1 ? `${T.toutOuvrir} (${liste.length})` : T.ouvrir)} ▸</button>
        </div>
      </section>
      <section class="pt-rc-liste" aria-label="${echap(T.aOuvrir)}">
        <h2 class="pt-rc-tete">${echap(T.aOuvrir)} <b>${liste.length}</b></h2>
        <ol>${liste.map((r, k) => `<li><i>${String(k + 1).padStart(2, '0')}</i><span><small>${echap(NOM_SOURCE[r.source])}</small><b>${echap(r.titre)}</b><em>${echap(contenu(r))}</em></span></li>`).join('')}</ol>
      </section>
    </div>` : `<section class="pt-rc-rien">
      ${icone('cadeau', 'pt-rc-embleme')}
      <h2 class="pt-titre">${echap(T.rien)}</h2>
      <p class="pt-phrase">${echap(T.rienTexte)}</p>
      <button type="button" class="pt-vif-bouton pt-titre" data-rc="retour">${echap(T.jouer)} ▸</button>
    </section>`}
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-recompenses')!;
  page.querySelectorAll('[data-rc="retour"]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); revenir(); }));
  page.querySelectorAll('[data-rc="ouvrir"]').forEach((b) => b.addEventListener('click', () => {
    if (!S.collection.aOuvrir.length || document.querySelector('.revelation')) return;
    jouer('clic');
    ouvrirRecompensesALaSuite(() => { if (location.hash === T.adresse) revenir(); }, true);
  }));
  coucherEcran(page);
}

// Note un événement du jeu ; une étape validée est annoncée par une bulle.
export function histoire(ev: EvenementHistoire) {
  etapesValidees(noterHistoire(S.collection, ev, Math.random));
}

export function etapesValidees(r: ReturnType<typeof noterHistoire>) {
  if (!r.length) return;
  for (const x of r) {
    const legendaire = !!recompenseDe(x.etape).legendaire;
    const titre = `Quête ${x.etape + 1} réussie${legendaire ? ', carte légendaire' : ''}`;
    if (x.boosters.length) mettreEnBoite(titre, 'histoire', x.boosters);
  }
  noterMystereHistoire(S.collection, r.length); // quête mystère de Darius (monde ouvert)
  sauver(S.collection);
  for (const x of r) noterParcours('histoire', `etape ${x.etape + 1} ${ETAPES[x.etape].id}`);
  const der = r[r.length - 1].etape;
  const gains = r.reduce((n, x) => n + x.dollars, 0);
  const suite = objectifEnCours();
  annoncer(`Quête ${der + 1} réussie : ${ETAPES[der].titre} !`, r.some((x) => x.boosters.length) ? '#recompenses' : '#histoire', r.some((x) => x.boosters.length) ? 'Touche ici pour ta récompense' : `+${gains} pièces`,
    suite ? `Prochain objectif : ${suite.texte}` : '');
  verifierLuttes(-1, 5200); // une quête du mode histoire peut débloquer une Lutte du monde (19/12/2026), après cette bulle
}

// Note un événement de la saison sportive.
export function saison(ev: EvenementSaison) {
  palierValide(noterSaison(S.collection, ev, Math.random));
}

export function palierValide(r: ReturnType<typeof noterSaison>) {
  sauver(S.collection);
  if (!r) return;
  programmerPublication(S.collection); // classement « Saison sportive »
  noterMystereSaison(S.collection);
  mettreEnBoite(`${PALIERS[r.palier].nom} : réussi${r.finSaison ? ', fin de saison' : ''}`, 'saison', r.boosters);
  sauver(S.collection);
  annoncer(r.finSaison ? `Saison ${S.collection.saison.numero} terminée !` : `${PALIERS[r.palier].nom} : objectif atteint !`);
}

// Boosters rares des nouveaux niveaux de Mon Club (6 à 10), à ouvrir dans Mon Club.
export function recompenseClub() {
  const r = recompensesClub(S.collection, Math.random);
  if (!r.length) return;
  for (const x of r) mettreEnBoite(`Mon Club niveau ${x.niveau}${x.niveau === R_.club.niveauSaison ? ' : la saison sportive est ouverte' : ''}`, 'club', [x.booster]);
  sauver(S.collection);
  const der = r[r.length - 1].niveau;
  annoncer(der >= R_.club.niveauSaison ? `Mon Club niveau ${der} : saison sportive ouverte !` : `Mon Club passe au niveau ${der} !`);
}

// Bulle d'annonce ; elle mène à la boîte à récompenses.
export function annoncer(titre: string, lien = '#recompenses', sousTitre = 'Touche ici pour ta récompense', suite = '') {
  // WBC-10 : pendant l'ouverture du jeu, les bulles passent après les fenêtres, une par une (src/page/accueil-unique.ts).
  bulleAccueil(() => {
    document.querySelector('.bulle-histoire')?.remove();
    const b = document.createElement('a');
    b.className = 'bulle-histoire';
    b.href = lien;
    b.setAttribute('role', 'status');
    b.innerHTML = `<b>${echap(titre)}</b><span>${echap(sousTitre)}</span>${suite ? `<small>${echap(suite)}</small>` : ''}`;
    document.body.append(b);
    b.addEventListener('click', () => b.remove());
    setTimeout(() => b.remove(), 5000);
  });
}

// Point 17 (28/11/2026) : l'objectif en cours, à montrer à tout moment (fin de combat, bulle de quête
// réussie). Dans l'ordre : la quête du mode histoire ; puis le palier de la saison sportive (ou Mon Club
// niveau 10 pour l'ouvrir) ; puis une quête du jour pas finie ; puis la division en ligne.
export interface Objectif { titre: string; texte: string; lien: string; bouton: string; p: [number, number] | null }
export function objectifEnCours(): Objectif | null {
  const c = S.collection;
  if (!histoireFinie(c)) {
    const e = ETAPES[c.histoire.etape];
    return { titre: `Mode histoire · quête ${c.histoire.etape + 1}/${NB_ETAPES}`, texte: e.objectif, lien: e.lien, bouton: e.bouton, p: progression(c) };
  }
  if (!saisonOuverte(c)) {
    return { titre: 'Prochain objectif', texte: `Monter Mon Club au niveau ${R_.club.niveauSaison} pour ouvrir la saison sportive`, lien: '#club', bouton: 'Voir Mon Club', p: [niveauClub(c), R_.club.niveauSaison] };
  }
  if (!saisonFinie(c)) {
    const i = c.saison.palier, v = PALIERS[i].victoires;
    return { titre: `Saison ${c.saison.numero} · palier ${i + 1}/${nbPaliers(c)}`, texte: objectifPalier(i), lien: '#saison', bouton: 'Saison sportive', p: v ? [c.saison.victoires, v] : null };
  }
  const q = quetesDuJour(c, jourDe()).find((x) => !x.faite);
  if (q) {
    const d = queteDe(q.id);
    return { titre: 'Quête du jour', texte: d.texte(q.param), lien: '#quetes', bouton: 'Quêtes du jour', p: d.but > 1 ? [q.progres, d.but] : null };
  }
  return { titre: 'Prochain objectif', texte: 'Monter ta division en ligne', lien: '#amis', bouton: 'Combat en ligne', p: null };
}

// Fin de combat : l'objectif en cours, avec sa jauge et un bouton pour y aller.
export function blocObjectif(): string {
  const o = objectifEnCours();
  if (!o) return '';
  return `<a class="bandeau-histoire objectif-fin" href="${o.lien}"><small>${icone('quetes')} ${echap(o.titre)}</small><b>${echap(o.texte)}</b>${o.p ? `${jauge(o.p)}<span>${o.p[0]}/${o.p[1]}</span>` : ''}<span class="bouton-objectif">${echap(o.bouton)} ▶</span></a>`;
}

export const jauge = (p: [number, number]) => `<span class="jauge-histoire" style="--p:${(p[0] / p[1]) * 100}%"><i></i></span>`;

export function bandeauHistoire(): string {
  const n = S.collection.aOuvrir.length;
  if (n) {
    return `<a class="bandeau-histoire pret" href="#recompenses"><small>Boîte à récompenses</small><b>${icone('cadeau')} ${n} récompense${n > 1 ? 's' : ''} à ouvrir</b><span>${echap(S.collection.aOuvrir[0].titre)}</span></a>`;
  }
  // Saison ouverte et mode histoire pas fini : un petit rappel du mode histoire en dessous.
  const reste = saisonOuverte(S.collection) && !histoireFinie(S.collection)
    ? `<a class="bandeau-histoire petit" href="#histoire"><small>Mode histoire · quête ${S.collection.histoire.etape + 1}/${NB_ETAPES}</small><b>${echap(ETAPES[S.collection.histoire.etape].objectif)}</b></a>` : '';
  if (saisonOuverte(S.collection)) {
    const num = S.collection.saison.numero;
    if (saisonFinie(S.collection)) return `<a class="bandeau-histoire fini" href="#saison"><small>Saison ${num} terminée</small><b>Commencer la saison ${num + 1} ▶</b></a>${reste}`;
    const i = S.collection.saison.palier;
    const v = PALIERS[i].victoires;
    return `<a class="bandeau-histoire" href="#saison"><small>Saison ${num} · palier ${i + 1}/${nbPaliers(S.collection)} · ${echap(PALIERS[i].nom)}</small>
      <b>${echap(objectifPalier(i))}</b>${v ? `${jauge([S.collection.saison.victoires, v])}<span>${S.collection.saison.victoires}/${v}</span>` : ''}</a>${reste}`;
  }
  // Mode histoire fini, saison pas encore ouverte : on vise le niveau 10 de Mon Club.
  if (histoireFinie(S.collection)) {
    const n = niveauClub(S.collection);
    return `<a class="bandeau-histoire fini" href="#club"><small>Mode histoire terminé · Mon Club niveau ${n || 'fermé'}/${R_.club.niveauSaison}</small><b>Monte Mon Club au niveau ${R_.club.niveauSaison} pour ouvrir la saison sportive</b></a>`;
  }
  const i = S.collection.histoire.etape;
  const p = progression(S.collection);
  return `<a class="bandeau-histoire" href="#histoire"><small>Mode histoire · quête ${i + 1}/${NB_ETAPES}</small>
    <b>${echap(ETAPES[i].objectif)}</b>${p ? `${jauge(p)}<span>${p[0]}/${p[1]}</span>` : ''}</a>`;
}


// ---------- Quêtes journalières ----------

// Note un événement pour les quêtes du jour ; une quête réussie est annoncée par une bulle.
export function quete(ev: EvenementQuete) {
  const r = noterQuete(S.collection, ev, jourDe(), Math.random);
  // Pass Lutteur (29/11/2026) : points pour tous (combat, quêtes du jour), quêtes du pass pour les acheteurs.
  if (S.collection.coach && ev.type !== 'etat') {
    const g = noterPass(S.collection, ev, jourDe(), r.filter((x) => !x.titre.startsWith('Bonus')).length);
    if (g.palierApres > g.palierAvant) annoncer(`${REGLES.pass.nom} : palier ${g.palierApres} atteint !`, '#pass', 'Touche ici pour prendre tes récompenses');
    else if (g.quetes.length) annoncer(`${REGLES.pass.nom} : quête réussie ! +${g.points} points`, '#pass', 'Touche ici pour voir ta progression');
  }
  sauver(S.collection);
  // Quêtes du personnage (29/11/2026) : ses 25 quêtes, du jour et de la semaine.
  const gp = noterPersonnage(S.collection, ev, Math.random);
  if (gp.length) {
    for (const x of gp) if (x.boosters.length) mettreEnBoite(`Ton lutteur : ${x.titre}`, 'personnage', x.boosters);
    sauver(S.collection);
    annoncer(gp.length > 1 ? `Ton lutteur : ${gp.length} quêtes réussies !` : `Ton lutteur : ${gp[0].titre} (${gp[0].texte})`, gp.some((x) => x.boosters.length) ? '#recompenses' : '#personnage', 'Touche ici pour voir');
  }
  // Quête de Noël de la semaine (02/12/2026) : cartes et boosters dans la boîte, styles et pièces tout de suite.
  const gn = S.collection.coach && ev.type !== 'etat' ? noterNoel(S.collection, ev, jourDe(), Math.random) : null;
  if (gn) {
    if (gn.boosters.length) mettreEnBoite(`Quête de Noël : ${gn.titre}`, 'evenement', gn.boosters);
    sauver(S.collection);
    annoncer(`Quête de Noël réussie : ${gn.titre} !`, gn.boosters.length ? '#recompenses' : '#collection', 'Touche ici pour voir');
  }
  // Événement Nemea (05/12/2026) : chaque quête réussie donne un exemplaire de sa carte, dans la boîte.
  const gm = S.collection.coach && ev.type !== 'etat' ? noterMarques(S.collection, ev, jourDe()) : [];
  if (gm.length) {
    for (const x of gm) mettreEnBoite(`Événement Nemea : ${x.titre}`, 'evenement', x.boosters);
    sauver(S.collection);
    annoncer(gm.length > 1 ? `Événement Nemea : ${gm.length} quêtes réussies !` : `Événement Nemea : ${gm[0].titre} !`, '#recompenses', 'Touche ici pour ouvrir ta carte');
  }
  // Événement Beach Wrestling Summer (07/12/2026) : chaque quête réussie donne une carte Beach d'une rareté donnée.
  const gb = S.collection.coach && ev.type !== 'etat' ? noterBeach(S.collection, ev, jourDe(), Math.random) : [];
  if (gb.length) {
    for (const x of gb) mettreEnBoite(`Beach Wrestling Summer : ${x.titre}`, 'evenement', x.boosters);
    sauver(S.collection);
    annoncer(gb.length > 1 ? `Beach Wrestling Summer : ${gb.length} quêtes réussies !` : `Beach Wrestling Summer : ${gb[0].titre} !`, '#recompenses', 'Touche ici pour ouvrir ta carte');
  }
  // Entraînement du jour et Stage de la semaine du pôle (étape 6, 04/12/2026).
  if (ev.type === 'combat') noterPole({ type: 'combat', gagne: ev.gagne, enLigne: ev.mode === 'enLigne', nation: ev.nation });
  else if (ev.type === 'fusion') noterPole({ type: 'fusion' });
  if (!r.length) return;
  histoire({ type: 'queteDuJour' });
  for (const x of r) mettreEnBoite(`Quête réussie : ${x.titre}`, 'quetes', x.boosters);
  sauver(S.collection);
  annoncer(r.length > 1 ? `${r.length} quêtes réussies !` : `Quête réussie : ${r[0].titre}`, r.some((x) => x.boosters.length) ? '#recompenses' : '#quetes');
}

// Événement « combat terminé » pour les quêtes, calculé à partir des tours joués.
export function queteCombat(e: EtatCombat, mode: 'arene' | 'rapide' | 'tournoi' | 'equipe' | 'enLigne', niveau: Niveau | null, champion = false) {
  const moi = e.joueurs[S.HUMAIN];
  const nom = moi.def.nom;
  let feintes = 0, contres = 0, points = 0;
  S.tours.forEach((t, i) => {
    const apres = S.tours[i + 1]?.avant ?? e;
    const ch = t.choixHumain.action;
    const fam = ch === 'lutte' || ch === 'souffle' ? null : ACTIONS[ch].famille;
    const marque = t.lignes.filter((l) => l.startsWith(`${nom} marque `));
    for (const l of marque) points += Number(l.match(/marque (\d+)/)?.[1] ?? 0);
    if (fam === 'feinte' && apres.joueurs[S.HUMAIN].bonusFeinte === REGLES.toursBonusFeinte) feintes++;
    if (fam === 'contre' && marque.length) contres++;
  });
  // Combos, chaînes brisées, second souffle : seulement dans un combat joué à la main.
  const lignes = S.combatEnAuto ? [] : S.tours.flatMap((t) => t.lignes);
  const deMoi = (l: string) => { const fin = l.slice(l.indexOf('»')); return fin.includes(` ${nom} `) && !fin.includes(` ${nom} (`); };
  const combosNoms = lignes.filter((l) => l.startsWith('Combo « ') && deMoi(l)).map((l) => l.match(/« (.+?) »/)?.[1] ?? '');
  const combos = combosNoms.length + lignes.filter((l) => l === `Combo pour ${nom} !`).length;
  const ruptures = lignes.filter((l) => l.startsWith(`Chaîne brisée : le contre de ${nom} `) || l.startsWith(`Chaîne brisée : le matraquage de ${nom} `)).length;
  const souffle = lignes.some((l) => l.startsWith(`${nom} reprend son souffle`));
  const nouveaux = combosNoms.filter((n) => n && !S.collection.combosVus.includes(n));
  if (nouveaux.length) S.collection.combosVus = [...new Set([...S.collection.combosVus, ...nouveaux])];
  const gagne = e.vainqueur === S.HUMAIN;
  if (gagne && !S.combatEnAuto && mode !== 'enLigne') noterBattuMain(S.collection, e.joueurs[S.HUMAIN === 0 ? 1 : 0].def.id);
  quete({
    type: 'combat', mode, gagne, niveau, auto: S.combatEnAuto, tombe: e.finPar === 'tombe',
    ecart: moi.score - e.joueurs[S.HUMAIN === 0 ? 1 : 0].score, points, nation: moi.def.nation,
    niveauCarte: niveauDe(moi.def.id), feintes, contres, champion,
    combos, ruptures, souffle, enchainement: !!e.enchainement, infini: !!e.infini,
    rival: e.joueurs[S.HUMAIN === 0 ? 1 : 0].def.id === ID_RIVAL, tours: e.tourGlobal, epuisement: e.epuisementDes,
    lutteur: moi.def.id, periodesPerdues: e.joueurs[S.HUMAIN === 0 ? 1 : 0].periodesGagnees,
  });
  histoire({ type: 'combat', gagne, combos, enchainement: !!e.enchainement, infini: !!e.infini, auto: S.combatEnAuto });
}

export function blocQuetes(): string {
  const liste = quetesDuJour(S.collection, jourDe());
  const faites = liste.filter((q) => q.faite).length;
  return `<a class="bloc-quetes" href="#quetes"><span class="bq-titre">Quêtes du jour <b>${faites}/${liste.length}</b></span>
    ${liste.map((q) => {
      const d = queteDe(q.id);
      return `<span class="bq-ligne ${q.faite ? 'faite' : ''}"><i>${q.faite ? '✓' : d.difficulte === 'unique' ? '★' : '•'}</i>${echap(d.texte(q.param))}${d.but > 1 && !q.faite ? ` <small>${q.progres}/${d.but}</small>` : ''}</span>`;
    }).join('')}</a>`;
}

export const NOM_DIFFICULTE: Record<string, string> = { facile: 'Facile', moyenne: 'Moyenne', difficile: 'Difficile', unique: 'Unique' };

// Refonte v1 (étape 6) : le calendrier de la récompense du jour sur 7 jours (lecture seule ; le
// bouton « Récupérer » reste sur l'accueil).
function calendrierSemaine(): string {
  const Q = R_.quotidien;
  const rang = S.collection.quotidien.rang;
  const dispo = recompenseDisponible(S.collection, jourDe());
  return `<section class="bloc calendrier-semaine"><h2 class="ruban or">Récompense du jour</h2><ol class="cal-7">${Q.calendrier.map((r, k) => `
    <li class="${k < rang || (k === rang && !dispo) ? 'fait' : k === rang ? 'aujourdhui' : ''}"><small>J${k + 1}</small>${icone(r.boostersRares ? 'cadeau' : r.boosters ? 'collection' : 'piece', 'cal-ico')}</li>`).join('')}</ol>
    <p class="note">${dispo ? `Jour ${rang + 1} : à récupérer sur l'accueil.` : 'Reçue aujourd\'hui : reviens demain !'} Le 7e jour, un booster rare.</p></section>`;
}

// Quête mystère en cours (monde ouvert, Corentin, 08/12/2026) : rappelée en haut du Tableau des quêtes.
export function blocMystere(): string {
  const m = mystereDe(S.collection), q = queteEnCours(m);
  if (!q || !m.enCours) return '';
  const fini = queteReussie(m);
  return `<section class="bloc bloc-mystere${q.easterEgg ? ' easter-egg' : ''}">
    <h2><span class="oeuf-mystere" aria-hidden="true"></span> Quête mystère : ${echap(q.titre)}</h2>
    <p>${echap(q.objectif)}.</p>
    <p class="progres">${jauge([progresMystere(m, jourDe()), q.but])} ${progresMystere(m, jourDe())}/${q.but}</p>
    <p class="note">${fini ? (q.remise ? 'Réussie ! Va chercher ta récompense là où le personnage te l’a dit.' : 'Réussie ! Retourne voir le personnage qui te l’a confiée : ta récompense t’attend.') : 'Récompense : un booster épique et une carte mystère.'}</p>
  </section>`;
}

export function ecranQuetes(message = '') {
  S.partie = null;
  document.querySelector('.bulle-histoire')?.remove();
  quete({ type: 'etat' });
  const jour = jourDe();
  const liste = quetesDuJour(S.collection, jour);
  if (quetesNouvelles(S.collection)) { quetesVues(S.collection); sauver(S.collection); }
  const P = R_.quetes.prixChangement;
  const lignes = liste.map((q, i) => {
    const d = queteDe(q.id);
    const peutChanger = !q.faite && d.difficulte !== 'unique' && !S.collection.quetes.change;
    return `<li class="etape-histoire ${q.faite ? 'faite' : 'en-cours'} q-${d.difficulte}">
      <span class="etape-n">${q.faite ? '✓' : d.difficulte === 'unique' ? '★' : i + 1}</span>
      <div><small class="q-diff">${NOM_DIFFICULTE[d.difficulte]}</small><b>${echap(d.texte(q.param))}</b>
        ${d.but > 1 ? `<p class="progres">${jauge([q.progres, d.but])} ${q.progres}/${d.but}</p>` : ''}
        <small class="gain">${icone('cadeau')} ${texteRecompense(d)}</small>
        ${!q.faite && destinationQuete(q.id) ? `<button class="principal bouton-aller" data-aller-quete="${q.id}">${echap(destinationQuete(q.id)!.bouton)} →</button>` : ''}
        ${peutChanger ? `<button class="secondaire bouton-changer" data-changer="${i}" ${S.collection.dollars >= P ? '' : 'disabled'} title="Changer cette quête (${P} pièces)">Changer (${P} pièces)</button>` : ''}
      </div></li>`;
  }).join('');
  app.innerHTML = `
    <main class="sous-menu quetes-ecran">
      ${enTete('Quêtes du jour', 'Trois nouvelles quêtes chaque jour à minuit. Celles qui ne sont pas finies disparaissent.')}
      <div class="qj-centre">
      ${blocMystere()}
      ${message}
      <ol class="etapes-histoire quetes-jour">${lignes}</ol>
      ${blocBoostersDuJour()}
      </div>
      <div class="qj-cote">
      ${calendrierSemaine()}
      ${lienBoite()}
      <section class="bloc"><p class="note">${icone('cadeau')} Les 3 quêtes réussies : ${S.collection.quetes.bonus ? 'bonus reçu ✓' : S.collection.quetes.semaineEpique === semaineDe(jour) ? '1 booster rare en bonus' : '1 booster épique en bonus (1re fois de la semaine, ensuite un rare)'}.
        ${S.collection.quetes.change ? 'Tu as déjà changé une quête aujourd\'hui.' : `Tu peux changer une quête par jour (${P} pièces), sauf une quête unique.`}
        Les quêtes uniques (★) ne reviennent jamais une fois réussies.</p>${noteBoostersDuJour()}</section>
      </div>
    </main>`;
  activerReflets(app);
  // « Aller à la quête » : l'écran où la faire, avec le bon réglage déjà choisi à l'Entraînement.
  app.querySelectorAll<HTMLButtonElement>('[data-aller-quete]').forEach((b) =>
    b.addEventListener('click', () => {
      const d = destinationQuete(b.dataset.allerQuete!);
      if (!d) return;
      if (d.reglage === 'fort') { S.collection.niveau = 'fort'; S.infiniChoisi = false; S.enchainementChoisi = false; sauver(S.collection); }
      if (d.reglage === 'enchainement') { S.enchainementChoisi = true; S.infiniChoisi = false; }
      if (d.reglage === 'infini') { S.infiniChoisi = true; S.enchainementChoisi = false; }
      location.hash = d.lien;
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-changer]').forEach((b) =>
    b.addEventListener('click', () => {
      const erreur = changerQuete(S.collection, jour, Number(b.dataset.changer));
      sauver(S.collection);
      ecranQuetes(erreur ? `<p class="alerte">${echap(erreur)}</p>` : '');
    }),
  );
  window.scrollTo(0, 0);
}


// ---------- Scènes de dialogue ----------

export const defPersonnage = (qui: Personnage): DefLutteur => ({ ...trouverLutteur('europe'), id: `perso-${qui}`, nom: PERSONNAGES[qui].nom });

// Montre les scènes de l'avancement en cours que le joueur n'a pas encore vues.
// Les scènes de l'avancement en cours (histoire et saison), vues ou non. La montre connectée du monde ouvert s'en
// sert aussi (monde.ts) : la scène arrive en message quand son étape devient l'étape en cours.
export const scenesDuMoment = (): string[] =>
  scenesEnCours(S.collection.histoire.etape, NB_ETAPES, S.collection.saison.palier, saisonFinie(S.collection), saisonOlympique(S.collection.saison.numero), S.collection.saison.numero === 1, saisonOuverte(S.collection), nbExemplaires(S.collection, ID_COCOACH) > 0);
export function scenesAuto(): boolean {
  if (document.querySelector('.voile, .scene-dialogue, .revelation')) return false;
  const cles = scenesDuMoment().filter((k) => !S.collection.scenesVues.includes(k));
  if (cles.length) montrerScene(cles);
  return cles.length > 0;
}

// Une scène façon BD : les bulles apparaissent une à une (« Suite »), « Passer » ferme tout.
// propres : répliques calculées ailleurs (annonces de la D1 et du pôle), notées vues sous la clé donnée.
// apres : appelé quand la scène se ferme (premier combat d'un nouveau joueur).
export function montrerScene(cles: string[], propres?: Ligne[], apres?: () => void) {
  // Cocoach devenu ami (il a donné sa carte) : version « ami » des scènes, cercle doré.
  const ami = S.collection.scenesVues.includes('hcocoach');
  const repliques: Replique[] = propres ?? cles.flatMap((k) => SCENES[varianteScene(k, ami)] ?? []);
  if (!repliques.length) return;
  document.querySelector('.scene-dialogue')?.remove();
  const voile = document.createElement('div');
  voile.className = 'scene-dialogue';
  voile.setAttribute('role', 'dialog');
  voile.setAttribute('aria-modal', 'true');
  voile.setAttribute('aria-label', 'Scène du mode histoire');
  document.body.append(voile);
  let n = 1;
  const fermer = () => {
    for (const k of cles) if (!S.collection.scenesVues.includes(k)) S.collection.scenesVues.push(k);
    sauver(S.collection);
    voile.remove();
    apres?.();
  };
  const rendre = () => {
    voile.innerHTML = `<div class="scene-cadre">
      <div class="scene-bulles">${repliques.slice(0, n).map((r, i) => `
        <div class="replique r-${r.qui} ${r.qui === 'cocoach' && (ami || r.ami) ? 'ami' : ''} ${i === n - 1 ? 'nouvelle' : ''}">
          <div class="replique-portrait">${portraitPersonnage(r.qui, r.humeur)}</div>
          <div class="replique-bulle"><b>${PERSONNAGES[r.qui].nom}</b><p>${echap(r.texte)}</p></div>
        </div>`).join('')}</div>
      <div class="scene-boutons">
        <button class="lien" data-passer>Passer</button>
        <button class="principal" data-suite>${n < repliques.length ? 'Suite' : 'C\'est parti !'}</button>
      </div></div>`;
    voile.querySelector('.scene-bulles')!.scrollTop = 1e6;
    voile.querySelector<HTMLButtonElement>('[data-suite]')!.focus();
    voile.querySelector('[data-suite]')!.addEventListener('click', () => { if (n < repliques.length) { n++; rendre(); } else fermer(); });
    voile.querySelector('[data-passer]')!.addEventListener('click', fermer);
  };
  rendre();
}

// ---------- Le mode histoire en chemin (maquette, Corentin, 19/12/2026) ----------
// Hors du monde et du Hall : 6 quêtes par page sur deux colonnes, reliées par une flèche qui serpente de haut en bas
// (règles : src/moteur/chemin-histoire.ts) ; à droite, la quête choisie en détail (celle en cours au départ), avec Darius.
let pageHistoire: number | null = null;
let queteChoisie: number | null = null;
const PH = R_.primeTime.histoire;

function ecranHistoireChemin() {
  const cours = S.collection.histoire.etape;
  const nbPages = nbPagesHistoire(NB_ETAPES);
  if (pageHistoire === null || pageHistoire >= nbPages) pageHistoire = pageDeQuete(Math.min(cours, NB_ETAPES - 1));
  const debut = pageHistoire * PH.parPage, fin = Math.min(NB_ETAPES, debut + PH.parPage);
  const choisie = queteChoisie ?? Math.min(cours, NB_ETAPES - 1);
  const etatDe = (i: number) => S.collection.histoire.passees.includes(ETAPES[i].id) ? 'passee' : i < cours ? 'faite' : i === cours ? 'en-cours' : 'verrouillee';
  const cases = ETAPES.slice(debut, fin).map((e, k) => {
    const i = debut + k, etat = etatDe(i), pl = placeChemin(k, fin - debut);
    const derniere = i === NB_ETAPES - 1;
    return `<button type="button" class="hc-quete ${etat} q-${e.type}${i === choisie ? ' choisie' : ''}" data-hc="${i}" data-fleche="${derniere ? '' : (pl.fleche ?? '')}" style="grid-row:${pl.ligne};grid-column:${pl.colonne + 1}">
      <span class="hc-n">${etat === 'faite' ? '✓' : etat === 'passee' ? '⏭' : i + 1}</span>
      <span class="hc-txt"><small>${e.type === 'principale' ? '★ ' : ''}${echap(etat === 'en-cours' ? PH.enCours : etat === 'faite' ? PH.faite : etat === 'passee' ? PH.passee : PH.verrou)}</small><b>${echap(e.titre)}</b></span>
    </button>`;
  }).join('');
  const e = ETAPES[choisie], i = choisie, etat = etatDe(i), p = i === cours ? progression(S.collection) : null;
  const detail = `<section class="hc-detail-quete ${etat}">
      <span class="hc-type">${echap(e.type === 'principale' ? PH.principale : PH.secondaire)} · ${i + 1} / ${NB_ETAPES}</span>
      <h2>${echap(e.titre)}</h2>
      <p>${echap(e.objectif)}</p>
      ${p ? `<p class="progres">${jauge(p)} ${p[0]}/${p[1]}</p>` : ''}
      ${i === cours ? `<a class="principal lien-bouton" href="${e.lien}">${echap(e.bouton)}</a>` : ''}
      ${etat === 'passee' ? `<a class="secondaire lien-bouton" href="${e.lien}">${echap(e.bouton)}</a>` : ''}
      <small class="gain">${icone('cadeau')} ${texteRecompenseHistoire(i)}</small>
      <div class="hc-liens">
        ${i <= cours ? `<button class="lien revoir-scene" data-scene="h${i}">${icone('chat')} Revoir la scène</button>` : ''}
        ${i === cours && e.passable ? '<button class="lien" data-passer-quete>Passer cette quête</button>' : ''}
        ${i === cours && DEV ? '<button class="lien" data-passer-etape>⏭ Étape suivante (test)</button>' : ''}
      </div>
    </section>`;
  app.innerHTML = `
    <main class="sous-menu histoire-chemin">
      ${enTete('Mode histoire', histoireFinie(S.collection) ? 'Toutes les quêtes sont validées. Bravo, coach !' : `Quête ${cours + 1} sur ${NB_ETAPES}`, '#', boutonAide('histoire', 'Mode histoire', `<p>★ Les quêtes principales te font avancer dans le jeu ; les quêtes secondaires te font découvrir ses fonctions. Touche une quête du chemin pour la voir à droite. La saison sportive est un mode à part, ouvert au niveau ${R_.club.niveauSaison} de Mon Club.</p>`))}
      <div class="hc-corps">
        <section class="hc-chemin">
          <div class="hc-grille">${cases}</div>
          <nav class="hc-pages">
            <button type="button" class="glissant-fleche" data-hc-page="-1" ${pageHistoire === 0 ? 'disabled' : ''} aria-label="Quêtes précédentes">‹</button>
            <span class="glissant-compte">${PH.page.replace('{a}', String(debut + 1)).replace('{b}', String(fin))}</span>
            <button type="button" class="glissant-fleche" data-hc-page="1" ${pageHistoire >= nbPages - 1 ? 'disabled' : ''} aria-label="Quêtes suivantes">›</button>
          </nav>
        </section>
        <aside class="hc-cote">
          <section class="darius-bulle">
            <span class="db-medaillon">${portraitPersonnage('darius', histoireFinie(S.collection) ? 'vainqueur' : 'content')}</span>
            <p class="db-texte"><b>Darius</b>${histoireFinie(S.collection) ? 'Tu as tout appris, Coach. Maintenant, à toi d\'écrire ta légende !' : echap(ETAPES[cours]?.guide ?? '')}</p>
          </section>
          ${detail}
          ${lienBoite()}
        </aside>
      </div>
    </main>`;
  app.querySelectorAll<HTMLElement>('[data-hc]').forEach((b) => b.addEventListener('click', () => { queteChoisie = Number(b.dataset.hc); ecranHistoireChemin(); }));
  app.querySelectorAll<HTMLElement>('[data-hc-page]').forEach((b) => b.addEventListener('click', () => {
    pageHistoire = Math.max(0, Math.min(nbPages - 1, (pageHistoire ?? 0) + Number(b.dataset.hcPage)));
    queteChoisie = Math.min(NB_ETAPES - 1, pageHistoire * PH.parPage + (cours >= pageHistoire * PH.parPage && cours < (pageHistoire + 1) * PH.parPage ? cours - pageHistoire * PH.parPage : 0));
    ecranHistoireChemin();
  }));
  app.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => b.addEventListener('click', () => montrerScene([b.dataset.scene!])));
  app.querySelector('[data-passer-quete]')?.addEventListener('click', () => {
    noterParcours('quete_passee', ETAPES[S.collection.histoire.etape]?.id ?? '');
    const r = passerQuete(S.collection, Math.random);
    sauver(S.collection);
    if (r) etapesValidees(r);
    queteChoisie = null; pageHistoire = null;
    ecranHistoire();
  });
  app.querySelector('[data-passer-etape]')?.addEventListener('click', () => {
    etapesValidees(passerEtape(S.collection, Math.random));
    document.querySelector('.bulle-histoire')?.remove();
    queteChoisie = null; pageHistoire = null;
    ecranHistoire();
  });
  scenesAuto();
}

export function ecranHistoire() {
  S.partie = null;
  document.querySelector('.bulle-histoire')?.remove();
  histoire({ type: 'etat' });
  if (!document.body.classList.contains('dans-monde') && !document.body.classList.contains('dans-hall')) return ecranHistoireChemin();
  const cours = S.collection.histoire.etape;
  const p = progression(S.collection);
  const lignes = ETAPES.map((e, i) => {
    const passee = S.collection.histoire.passees.includes(e.id);
    const etat = passee ? 'passee' : i < cours ? 'faite' : i === cours ? 'en-cours' : 'verrouillee';
    const recompense = texteRecompenseHistoire(i);
    return `<li class="etape-histoire ${etat} q-${e.type}">
      <span class="etape-n">${passee ? '⏭' : i < cours ? '✓' : i + 1}</span>
      <div><span class="type-quete">${e.type === 'principale' ? '★ Quête principale' : 'Quête secondaire'}</span><b>${echap(e.titre)}</b><p>${echap(e.objectif)}</p>
        ${i === cours ? `<p class="guide">${echap(e.guide)}</p>${p ? `<p class="progres">${jauge(p)} ${p[0]}/${p[1]}</p>` : ''}<a class="principal lien-bouton bouton-etape" href="${e.lien}">${echap(e.bouton)}</a>` : ''}
        ${i <= cours ? `<button class="lien revoir-scene" data-scene="h${i}">${icone('chat')} Revoir la scène</button>` : ''}
        ${passee ? `<p class="guide">⏭ Quête passée : réussis-la quand tu veux, sa récompense t'attend.</p><a class="secondaire lien-bouton" href="${e.lien}">${echap(e.bouton)}</a>` : ''}
        ${i === cours && e.passable ? '<button class="lien" data-passer-quete>Passer cette quête (tu pourras la réussir plus tard)</button>' : ''}
        ${i === cours && DEV ? '<button class="secondaire bouton-test" data-passer-etape>⏭ Passer à l\'étape suivante (test)</button>' : ''}
        <small class="gain">${icone('cadeau')} ${recompense}</small></div></li>`;
  });
  // Menu glissant (Corentin, 06/12/2026) : les quêtes par pages de 5, ouvert sur la page de la quête en cours.
  const route = glissant(`histoire:${cours}`, lignes, { parPage: R_.glissant.quetesHistoire, classe: 'etapes-histoire route-histoire', balise: 'ol', depart: cours / R_.glissant.quetesHistoire });
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete('Mode histoire', histoireFinie(S.collection) ? `Toutes les quêtes sont validées. Bravo, coach ! ${R_.corentin.bunker.motFin}` : `Quête ${cours + 1} sur ${NB_ETAPES} · chaque quête débloque la suivante`, '#', boutonAide('histoire', 'Mode histoire', `<p>★ Les quêtes principales te font avancer dans le jeu ; les quêtes secondaires te font découvrir ses fonctions. Une quête ne compte qu'une fois en cours, sauf celles qui portent sur ce que tu as déjà (Mon Club, nations battues, division, fusions…) : elles sont validées tout de suite. La saison sportive est un mode à part, ouvert au niveau ${R_.club.niveauSaison} de Mon Club.</p>`))}
      <section class="darius-bulle">
        <span class="db-medaillon">${portraitPersonnage('darius', histoireFinie(S.collection) ? 'vainqueur' : 'content')}</span>
        <p class="db-texte"><b>Darius</b>${histoireFinie(S.collection) ? 'Tu as tout appris, Coach. Maintenant, à toi d\'écrire ta légende !' : echap(ETAPES[cours]?.guide ?? '')}</p>
      </section>
      ${lienBoite()}
      <div class="histoire-glissant">${route}</div>
    </main>`;
  activerReflets(app);
  brancherGlissants(app);
  app.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => b.addEventListener('click', () => montrerScene([b.dataset.scene!])));
  app.querySelector('[data-passer-quete]')?.addEventListener('click', () => {
    noterParcours('quete_passee', ETAPES[S.collection.histoire.etape]?.id ?? '');
    const r = passerQuete(S.collection, Math.random);
    sauver(S.collection);
    if (r) etapesValidees(r);
    ecranHistoire();
  });
  app.querySelector('[data-passer-etape]')?.addEventListener('click', () => {
    etapesValidees(passerEtape(S.collection, Math.random));
    document.querySelector('.bulle-histoire')?.remove();
    ecranHistoire();
  });
  window.scrollTo(0, 0);
  scenesAuto();
}


// ---------- Saison sportive ----------

export function ecranSaison() {
  S.partie = null;
  document.querySelector('.bulle-histoire')?.remove();
  if (!saisonOuverte(S.collection)) {
    app.innerHTML = `<main class="sous-menu">${enTete('Saison sportive', 'Verrouillée')}
      ${vitrine({
        titre: 'Saison verrouillée',
        phrase: `La saison sportive s'ouvre au <b>niveau ${R_.club.niveauSaison} de Mon Club</b>. Gagne des médailles en combat pour faire monter ton club.`,
        apercu: [['saison', 'Des paliers à franchir'], ['tournois', 'Des tournois'], ['podium-or', 'Récompenses de fin']],
        jauge: { valeur: niveauClub(S.collection), max: R_.club.niveauSaison, texte: niveauClub(S.collection) ? `Club niv. ${niveauClub(S.collection)} / ${R_.club.niveauSaison}` : 'Club fermé' },
        bouton: { href: '#club', texte: 'Voir Mon Club' },
        note: S.collection.saison.palier > 0 || S.collection.saison.terminees > 0 ? `Ta progression est gardée : saison ${S.collection.saison.numero}, palier ${Math.min(S.collection.saison.palier + 1, nbPaliers(S.collection))}. Tu la retrouves dès que ton club atteint le niveau ${R_.club.niveauSaison}.` : '',
      })}</main>`;
    return;
  }
  const cours = S.collection.saison.palier;
  const enCours = !!S.tournoi && !S.tournoi.recompense;
  const C = R_.tournoi.individuel;
  const olympique = saisonOlympique(S.collection.saison.numero);
  const num = S.collection.saison.numero;
  const lignesPaliers = PALIERS.slice(0, nbPaliers(S.collection)).map((p, i) => {
    const etat = i < cours ? 'faite' : i === cours ? 'en-cours' : 'verrouillee';
    let action = '';
    if (i === cours) {
      if (p.victoires) {
        action = `<p class="progres">${jauge([S.collection.saison.victoires, p.victoires])} ${S.collection.saison.victoires}/${p.victoires} victoires</p>
          <button class="principal" data-interclub>Combat interclub</button>`;
      } else if (enCours && S.tournoi?.type === 'individuel' && S.tournoi.saison === i) {
        action = '<button class="principal" data-reprendre-competition>Reprendre la compétition</button>';
      } else if (palierBloque(S.collection)) {
        // Dernier palier (JO, ou championnats du monde) : la Carrière de la saison doit être finie (28/11/2026).
        action = `<p class="alerte-douce">${icone('cadenas')} S'ouvre quand l'étape « Terminer la Carrière » est réussie.</p>`;
      } else {
        action = `<p class="note">Inscription ${C.inscription} pièces (tu as ${S.collection.dollars} pièces). Gains habituels du tournoi individuel, plus la récompense du palier.</p>
          <button class="principal" data-competition ${enCours ? 'disabled' : ''}>S'inscrire</button>
          ${enCours ? '<p class="note">Un autre tournoi est en cours : termine-le d\'abord.</p>' : ''}`;
      }
    }
    return `<li class="etape-histoire ${etat}">
      <span class="etape-n">${i < cours ? '✓' : i + 1}</span>
      <div><b>${echap(p.nom)}</b><p>${echap(objectifPalier(i))}</p>${action}
        ${i <= cours ? `<button class="lien revoir-scene" data-scene="${i === 4 && !olympique ? 's4b' : `s${i}`}">${icone('chat')} Revoir la scène</button>` : ''}
        ${i === cours && DEV ? '<button class="secondaire bouton-test" data-passer-palier>⏭ Passer au palier suivant (test)</button>' : ''}
        <small class="gain">${icone('cadeau')} ${recompensePalier(i)}</small></div></li>`;
  });
  // Étape visible « Terminer la Carrière » (1er/12/2026, demande de Corentin), juste avant le dernier
  // palier (les Jeux, ou les championnats du monde hors saison olympique) : c'est elle qui l'ouvre.
  const dernier = nbPaliers(S.collection) - 1;
  const finie = areneTerminee(S.collection);
  const battues = etapeArene(S.collection).nationsBattues.length, total = nationsArene(S.collection).length;
  const etatCarriere = finie ? 'faite' : cours === dernier ? 'en-cours' : 'verrouillee';
  lignesPaliers.splice(dernier, 0, `<li class="etape-histoire etape-carriere ${etatCarriere}">
      <span class="etape-n">${finie ? '✓' : icone('cadenas')}</span>
      <div><b>Terminer la Carrière</b><p>Battre les ${total} nations de la Carrière de cette saison : elle ouvre ${PALIERS[dernier].nom === 'Les Jeux' ? 'les Jeux' : 'les championnats du monde'}.</p>
        <p class="progres">${jauge([battues, total])} ${battues}/${total} nations</p>
        ${!finie ? `<a class="${etatCarriere === 'en-cours' ? 'principal' : 'secondaire'} lien-bouton" href="#arene">Aller à la Carrière</a>` : ''}</div></li>`);
  const lignes = lignesPaliers.join('');
  app.innerHTML = `
    <main class="sous-menu saison-ecran">
      ${enTete(`Saison ${num}`, saisonFinie(S.collection) ? 'Saison terminée !' : `Palier ${cours + 1} sur ${nbPaliers(S.collection)} · ${PALIERS[cours].nom}`)}
      <div class="saison-cote">
      ${lienBoite()}
      ${saisonFinie(S.collection) ? `<section class="bloc saison-ouverte"><h2>Saison ${num} terminée ${icone('tournois')}</h2>
        <p>${S.collection.saison.terminees} saison${S.collection.saison.terminees > 1 ? 's' : ''} terminée${S.collection.saison.terminees > 1 ? 's' : ''} au total. La saison ${num + 1} ${saisonOlympique(num + 1) ? 'se termine aux Jeux' : 'se termine aux championnats du monde (les Jeux reviennent tous les 4 ans)'}.</p>
        <p class="note">Nouvelle saison = nouvelle Carrière : elle recommence à la 1re nation, dans un nouvel ordre. Tu gardes tes cartes ; les adversaires gardent leur renforcement. Il faudra la finir pour accéder ${saisonOlympique(num + 1) ? 'aux Jeux' : 'aux championnats du monde'}.</p>
        <button class="principal" data-nouvelle-saison>Commencer la saison ${num + 1}</button>
        <button class="lien" data-scene="${olympique ? 's6' : 's6b'}">${icone('chat')} Revoir la scène finale</button></section>` : ''}
      <section class="bloc"><p class="note">${olympique ? 'Saison des Jeux : elle se termine aux Jeux' : 'Cette saison se termine aux championnats du monde'}. Fin de saison : ${olympique ? R_.saison.cartesFinSaisonJO : R_.saison.cartesFinSaison} cartes Champion du Monde (au hasard : des exemplaires d'une même carte, ou des cartes différentes).</p></section>
      </div>
      <ol class="etapes-histoire route-saison">${lignes}</ol>
    </main>`;
  activerReflets(app);
  app.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => b.addEventListener('click', () => montrerScene([b.dataset.scene!])));
  app.querySelector('[data-interclub]')?.addEventListener('click', () => ecranChoixSaison('interclub'));
  app.querySelector('[data-competition]')?.addEventListener('click', () => ecranChoixSaison('competition'));
  app.querySelector('[data-reprendre-competition]')?.addEventListener('click', ecranTournoiEnCours);
  app.querySelector('[data-nouvelle-saison]')?.addEventListener('click', () => {
    if (nouvelleSaison(S.collection, Math.random)) sauver(S.collection);
    ecranSaison();
  });
  app.querySelector('[data-passer-palier]')?.addEventListener('click', () => {
    palierValide(passerPalier(S.collection, Math.random));
    document.querySelector('.bulle-histoire')?.remove();
    ecranSaison();
  });
  window.scrollTo(0, 0);
  scenesAuto();
}

// Choix du lutteur pour un combat interclub ou pour s'inscrire à la compétition du palier.
export function ecranChoixSaison(quoi: 'interclub' | 'competition', message = '') {
  const p = PALIERS[S.collection.saison.palier];
  if (!p) return ecranSaison();
  // Compétitions (des tournois) : seulement les lutteurs de Mon Club (28/11/2026). Interclub : toutes les cartes.
  const miens = [...(DEV ? [LUTTEUR_TEST] : []), ...toutesLesCartes().filter((l) => possede(S.collection, l.id) && (quoi === 'interclub' || S.collection.club.includes(l.id)))]; // + Cocoach, lutteur de test (mode développeur)
  if (quoi === 'competition' && palierBloque(S.collection)) return ecranSaison();
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete(p.nom, quoi === 'interclub' ? 'Combat rapide (1 période) contre un autre club' : `Inscription ${R_.tournoi.individuel.inscription} pièces (tu as ${S.collection.dollars} pièces)`, '#saison')}
      ${message}
      ${miens.length ? '' : `<section class="bloc"><p class="alerte-douce">Ajoute des cartes à ton club pour jouer en tournoi.</p><a class="principal lien-bouton" href="#club">Aller à Mon Club</a></section>`}
      ${miens.length ? `<section class="bloc"><h2>Choisis ton lutteur${quoi === 'competition' ? ' de Mon Club' : ''}</h2>${barreFiltres(miens.map((l) => niveauDe(l.id)))}</section>
      <div class="liste-recrues marge">${miens.map((l, i) => `<button data-choisir="${l.id}" ${attrsFiltre(l, niveauDe(l.id), i)} aria-label="Choisir ${echap(l.nom)}">${badgePuissance(puissanceDe(l, niveauDe(l.id)))}${miniCarteLutteur(l, `${echap(l.origine)} · ${NOM_RARETE[niveauDe(l.id)]}`, '', niveauDe(l.id))}</button>`).join('')}</div>` : ''}
    </main>`;
  brancherFiltres(app, app.querySelector<HTMLElement>('.liste-recrues'));
  app.querySelectorAll<HTMLButtonElement>('[data-choisir]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.choisir!;
      if (quoi === 'interclub') return lancerInterclub(id, false); // plus d'auto en interclub (28/11/2026)
      const erreur = payerInscription(S.collection, 'individuel');
      if (erreur) return ecranChoixSaison(quoi, `<p class="alerte">${echap(erreur)}</p>`);
      S.tournoi = creerCompetitionSaison(S.collection, id, nouvelleGraine());
      S.paquetTournoi = null;
      sauver(S.collection);
      sauverTournoi();
      chargementAvantCombat('Le tournoi va commencer…');
      ecranTournoiEnCours();
    }),
  );
  window.scrollTo(0, 0);
}

// Combat interclub : combat rapide contre un lutteur d'une autre nation, ordinateur du palier.
export function lancerInterclub(id: string, auto: boolean) {
  const nation = trouverLutteur(id).nation;
  const autres = LUTTEURS.filter((l) => l.nation !== nation);
  // En auto : un adversaire d'une autre nation déjà battu à la main (sinon le combat se joue à la main).
  const ordi = (auto ? adversaireAuto(S.collection, Math.random, (x) => trouverLutteur(x).nation === nation) : null) ?? autres[Math.floor(Math.random() * autres.length)].id;
  lancer(id, ordi, nouvelleGraine(), true, PALIERS[0].niveau as Niveau, auto, null, true);
}

// Boosters du jour (0.70.0, choix de Corentin) : à la fin des Quêtes du jour, ce qu'il reste à gagner aujourd'hui.
function blocBoostersDuJour(): string {
  const lignes = lignesBoostersDuJour(S.collection).map((l) => `
    <li title="${echap(l.nom)}"><span>${echap(l.court)}</span> <b>${l.pris}/${l.plafond}</b>${l.pris >= l.plafond ? ' <small>(les suivants demain)</small>' : ''}
      <p class="progres">${jauge([l.pris, l.plafond])}</p></li>`).join('');
  return `<section class="bloc boosters-jour"><h2>${icone('cadeau')} Boosters du jour</h2><ul class="liste-regles boosters-jour-liste">${lignes}</ul>
</section>`;
}

// La règle des boosters du jour : sous la règle des quêtes, dans la colonne de droite (écran « une page », 19/12/2026).
function noteBoostersDuJour(): string {
  return `<p class="note">${icone('cadeau')} Boosters du jour : au Tapis Libre, « Lutter en solo », 1 par victoire. Entre amis, ${R_.collection.boostersParJour.parAmi} boosters par jour contre un même ami. Après 5 victoires de Carrière : +${R_.collection.dollarsApresPlafondCarriere} pièces par victoire. Remis à zéro chaque jour à minuit (heure de Paris).</p>`;
}
