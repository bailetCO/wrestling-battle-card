import { blocDefiJour, brancherDefiJour } from './defi-jour';
import { lireCommunaute } from '../communaute';
import { boutonAide, pastilles, titreBloc } from './aide-ecran';
import { fenetreJoueursEnLigne } from './communaute';
import { noterFin } from '../combats-classes';
import { ID_PERSONNAGE, personnageComplet } from '../personnage';
import { nationLanceeAvecLui } from '../personnage-quetes';
// Menu Combat, Carrière et Entraînement (choix du lutteur et de l'adversaire).

import { LUTTEURS, LUTTEUR_TEST, NATIONS, ID_RIVAL, trouverLutteur, REGLES as R_ } from '../../moteur';
import { NOM_RARETE, activerReflets, carteHTML } from '../carte';
import { adversaireAuto, deckDe, possede, sauver } from '../collection';
import { apparenceDe, drapeauSVG } from '../portrait';
import { defRenforcee, renfortDe } from '../auto';
import type { DefLutteur } from '../../moteur';
import { PAR_NATION, adversairesDe, areneTerminee, etapeArene, nationsArene } from '../arene';
import { TUTOS, type IdTuto } from '../tutos';
import { DEV } from '../dev';
import { carteJoueur, niveauDe } from './accueil';
import { attrsFiltre, badgePuissance, barreFiltres, brancherFiltres, puissanceDe } from './filtres';
import { cartes as toutesLesCartes, fenetreDeck } from './collection';
import { ouvrirFenetre, boutonAuto, brancherStyle, encartRival, lancer, lancerArene, lancerDefi, lancerOrdiEnLigne, reglagesStyle } from './combat';
import { texteOrdiEnLigne } from './recherche';
import { blocDefi } from './createurs';
import { fonctionVisible } from '../menu';
import { S, app, choixNiveau, echap, enTete, niveauOrdi, nouvelleGraine, vignette } from './commun';
import { NOM_NIVEAU, boutonTuto, brancherTutos, tutoAuto } from './tutos-courts';
import { icone } from './icones';
import { chronoChoixCarte, desengager, engager } from './engage';
import { blocCoach } from './mon-equipe';
import { coachDe } from '../mon-equipe';
import { noterDerniereCarte, type ModeCombat } from '../engagement';
import { combatEnLigneClassement } from './fin';
import { lancerClasseDirect } from './amis';
import { adversaireCartesChoisi, blocRegles, brancherEntrainement, droite3D, fondEntrainement, ligneAdversaireCartes, ligneConseils, navStyles, reglages3D, reglagesEnt } from './entrainement';

export function ecranCombatMenu() {
  S.partie = null;
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete('Combat')}
      <nav class="aide-barre" aria-label="Aide">
        <a class="aide-btn" href="#regles"><span aria-hidden="true">?</span>Règles</a>
        <a class="aide-btn" href="#tutoriel">Tutoriel<span aria-hidden="true">▶</span></a>
        <button class="aide-btn badge-en-ligne" type="button" data-joueurs-en-ligne hidden>🟢 <b>·</b> en ligne</button>
      </nav>
      ${blocDefiJour()}
      <section class="bloc tuile-mode" style="--fond-mode:url('${import.meta.env?.BASE_URL ?? './'}ui/fonds/carriere.webp')">
        ${titreBloc('Carrière', boutonAide('carriere', 'Carrière', `<p>Bats les nations une à une : 5 lutteurs chacune, de plus en plus forts, le dernier est le boss. +1 médaille par victoire, et 1 booster pour chacune de tes ${R_.collection.boostersParJour.carriere} premières victoires du jour (ensuite +${R_.collection.dollarsApresPlafondCarriere} pièces) ; nation battue : 2 ou 3 boosters, 1 booster épique et ${R_.arene.medaillesParNation} médailles.</p>`))}
        ${S.collection.bonusTutoriel ? '<p class="bandeau-bonus">Tutoriel terminé : ta prochaine victoire en Carrière rapporte 2 boosters en bonus.</p>' : ''}
        <p>${areneTerminee(S.collection) ? 'Carrière terminée : réaffronte les boss pour gagner leur carte.' : `En cours : <b>${echap(etapeArene(S.collection).nation!.nom)}</b>, adversaire ${etapeArene(S.collection).rang + 1}/${PAR_NATION}.`}</p>
        ${pastilles([
          { texte: '+1 médaille / victoire', ton: 'or' },
          { texte: `1 booster · ${R_.collection.boostersParJour.carriere} premières victoires du jour`, ton: 'bleu' },
          { texte: `Nation battue · ${R_.arene.medaillesParNation} médailles + boosters`, ton: 'vert' },
        ])}
        <a class="principal lien-bouton" href="#arene">Aller en Carrière</a>
      </section>
      <section class="bloc tuile-mode" style="--fond-mode:url('${import.meta.env?.BASE_URL ?? './'}ui/fonds/entrainement.webp')">
        ${titreBloc('Entraînement', boutonAide('entrainement', 'Entraînement', '<p>Une seule période : victoire à 10 points d\'écart, par tombé, ou aux points. Égalité à la fin : mort subite, le premier qui marque gagne. +1 médaille par victoire, sans booster.</p>'))}
        <p>Un combat rapide contre l'ordinateur, en une seule période.</p>
        ${pastilles([{ texte: '+1 médaille / victoire', ton: 'or' }, { texte: 'Sans booster' }])}
        <a class="principal lien-bouton" href="#rapide">S'entraîner contre l'ordinateur</a>
      </section>
      ${fonctionVisible(S.collection, 'amis') ? `<section class="bloc tuile-mode" style="--fond-mode:url('${import.meta.env?.BASE_URL ?? './'}ui/fonds/amis.webp')">
        ${titreBloc('En ligne', boutonAide('en-ligne', 'En ligne', '<p><b>Combat classé</b> : un joueur de ta division, sur le tapis avec ton lutteur ou aux cartes avec vos collections ; les points comptent au classement. <b>Entre amis</b> : une salle avec un code, sur le tapis ou aux cartes, pour le plaisir et les récompenses.</p>'))}
        <p>Affronte de vrais joueurs : classé ou entre amis.</p>
        <a class="principal lien-bouton" href="#amis" data-classe-direct>Combat classé</a>
        <a class="secondaire lien-bouton" href="#amis">Combat entre amis</a>
      </section>` : ''}
      <section class="bloc tutos-courts tuile-mode" style="--fond-mode:url('${import.meta.env?.BASE_URL ?? './'}ui/fonds/tapis.webp')">
        ${titreBloc('Tutoriels courts', boutonAide('tutos-courts', 'Tutoriels courts', '<p>Quelques écrans, puis une partie d\'essai guidée, pour découvrir un style de jeu. D\'autres tutoriels apparaissent au fil du mode histoire.</p>'))}
        ${(Object.keys(TUTOS) as IdTuto[]).map((id) => boutonTuto(id)).join('')}
      </section>
    </main>`;
  brancherDefiJour(app);
  // Badge « 🟢 N en ligne » (02/12/2026) : même nombre que la fenêtre Communauté ; un appui ouvre la liste.
  void lireCommunaute().then((cm) => {
    const b = app.querySelector<HTMLButtonElement>('[data-joueurs-en-ligne]');
    if (!cm || !b) return;
    b.querySelector('b')!.textContent = String(Math.max(1, cm.enLigne));
    b.hidden = false;
    b.addEventListener('click', () => void fenetreJoueursEnLigne());
  });
  brancherTutos();
  app.querySelector('[data-classe-direct]')?.addEventListener('click', () => lancerClasseDirect());
  app.querySelectorAll<HTMLButtonElement>('[data-niveau]').forEach((b) =>
    b.addEventListener('click', () => {
      const n = b.dataset.niveau;
      S.collection.niveau = n === 'fort' || n === 'facile' ? n : 'normal';
      sauver(S.collection);
      ecranCombatMenu();
    }),
  );
  window.scrollTo(0, 0);
}


// Présentation de l'adversaire (retours de Corentin du 28/11/2026, points 12 et 13) :
// l'illustration de présentation WBC Studio si elle existe, sinon sa carte. Bouton pour voir la carte.
// Les stats montrées sont celles du combat : renforcées à chaque fois que l'adversaire a été battu.
const defCarriere = (id: string) => defRenforcee(trouverLutteur(id), renfortDe(S.collection, 'carriere', id));
function ligneRenfort(id: string): string {
  const r = renfortDe(S.collection, 'carriere', id);
  const n = S.collection.auto.carriere.victoires[id] ?? 0;
  return r ? `<p class="renfort-adv">${icone('puissance')} Renforcé : +${Math.round(r * 100)} % d'endurance et de force (battu ${n} fois${r >= R_.auto.renfortMax ? ', maximum atteint' : ''})</p>` : '';
}
function presentationAdversaire(base: DefLutteur, toujoursCarte = false): string {
  const def = defCarriere(base.id);
  const a = apparenceDe(def);
  const stats = `<p class="stats-adv"><span>Endurance <b>${def.enduranceMax}</b></span><span>Force <b>${def.force}</b></span><span>Récupération <b>${Math.round(def.recuperation * 100)} %</b></span></p>`;
  if (a.studio && a.vignette && !toujoursCarte) {
    return `<figure class="presentation-adv"><img src="${a.vignette}" alt="${echap(def.nom)}" loading="lazy" style="object-position:${a.cadrageVignette ?? '50% 0%'}"></figure>
      ${stats}${ligneRenfort(def.id)}<button class="lien" data-voir-carte-adv="${def.id}">Voir sa carte</button>`;
  }
  return `${ligneRenfort(def.id)}<div class="carte-adv">${carteHTML(def)}</div>`;
}

// En-tête de l'arène : la nation en cours, ses 5 adversaires et l'adversaire à battre.
// combat : le coach et le bouton « Combattre », posés juste sous la carte de l'adversaire (Corentin, 07/12/2026 :
// écran allégé). Les boss à réaffronter sont sur un 2e panneau : on glisse vers la gauche pour les voir, vers la
// droite pour revenir à l'adversaire actuel.
export function blocArene(combat = ''): string {
  if (S.bossChoisi) {
    const n = nationsArene(S.collection).find((x) => x.id === S.bossChoisi)!;
    const boss = trouverLutteur(adversairesDe(n.id)[PAR_NATION - 1]);
    return `<section class="bloc arene-nation">${drapeauSVG(n.id)}<h2>Revanche : ${echap(boss.nom)}</h2>
      <p>Boss de ${echap(n.nom)}, ordinateur fort. Victoire : +1 médaille et 1 chance sur 3 de gagner sa carte.</p>
      ${presentationAdversaire(boss, true)}
      ${combat}
      <button class="lien" data-annuler-boss>Revenir à la Carrière</button></section>`;
  }
  const e = etapeArene(S.collection);
  const battues = e.nationsBattues;
  const boss = battues.length
    ? `<section class="bloc car-boss"><h2>Boss à réaffronter</h2><p>1 chance sur 3 de gagner sa carte à chaque victoire.</p>
        <div class="boss-liste">${battues.map((n) => {
          const b = defCarriere(adversairesDe(n.id)[PAR_NATION - 1]);
          const r = renfortDe(S.collection, 'carriere', b.id);
          return `<button class="boss" data-boss="${n.id}"><span class="vignette">${vignette(b)}</span><span><b>${echap(b.nom)}</b><small>${drapeauSVG(n.id)} ${echap(n.nom)} · ${NOM_RARETE[b.niveau ?? b.rarete]}${possede(S.collection, b.id) ? ' · carte obtenue' : ''}</small><small class="stats-boss">End. ${b.enduranceMax} · Force ${b.force} · Récup. ${Math.round(b.recuperation * 100)} %${r ? ` · 💪 +${Math.round(r * 100)} %` : ''}</small></span></button>`;
        }).join('')}</div></section>`
    : '';
  if (!e.nation) {
    return `<section class="bloc arene-nation"><h2>${icone('tournois')} Carrière terminée !</h2><p>Tu as battu les ${nationsArene(S.collection).length} nations. Réaffronte leurs boss pour gagner leur carte.</p></section>${boss}`;
  }
  const ids = adversairesDe(e.nation.id);
  const etapes = ids.map((id, i) => {
    const l = trouverLutteur(id);
    const etat = i < e.rang ? 'battu' : i === e.rang ? 'actuel' : 'a-venir';
    return `<li class="etape-arene ${etat}"><span class="vignette">${i <= e.rang ? vignette(l) : '<span class="mystere">?</span>'}</span>
      <small>${i === PAR_NATION - 1 ? 'Boss' : `${i + 1}`}</small></li>`;
  }).join('');
  const adv = trouverLutteur(e.adversaire!);
  const actuel = `
    <section class="bloc arene-nation">
      <div class="arene-titre">${drapeauSVG(e.nation.id)}<h2>${echap(e.nation.nom)}</h2><small>Nation ${nationsArene(S.collection).indexOf(e.nation) + 1}/${nationsArene(S.collection).length}</small></div>
      <ol class="etapes-arene">${etapes}</ol>
      <p class="prochain">${e.rang === PAR_NATION - 1 ? `${icone('ceinture')} Boss : ` : 'Adversaire : '}<b>${echap(adv.nom)}</b> · ${NOM_RARETE[adv.rarete]} · ordinateur ${NOM_NIVEAU[e.niveau].toLowerCase()}</p>
      ${presentationAdversaire(adv)}
      ${combat}
      ${boss ? '<button type="button" class="lien car-vers-boss" data-car-panneau="1">Boss à réaffronter ›</button>' : ''}
    </section>`;
  if (!boss) return actuel;
  return `<div class="car-glisse" aria-label="Glisse pour voir les boss à réaffronter">
      <div class="car-panneau">${actuel}</div>
      <div class="car-panneau">${boss.replace('<h2>Boss à réaffronter</h2>', '<button type="button" class="lien car-retour" data-car-panneau="0">‹ Adversaire actuel</button><h2>Boss à réaffronter</h2>')}</div>
    </div>
    <div class="car-points" aria-hidden="true"><i class="on"></i><i></i></div>`;
}


// Carte Personnage : rappel de la règle des nations (5 combats gagnés avec lui).
function bandeauPerso(): string {
  const p = S.collection.personnage;
  if (!personnageComplet(p) || S.bossChoisi) return '';
  const e = etapeArene(S.collection);
  if (!e.nation || p.nations.includes(e.nation.id)) return '';
  if (nationLanceeAvecLui(S.collection)) return `<p class="bandeau-bonus">Nation lancée avec ton lutteur (${e.rang}/5) : finis-la avec lui pour gagner un exemplaire de sa carte.</p>`;
  if (e.rang === 0) return '<p class="bandeau-bonus">Gagne les 5 combats de cette nation avec ton lutteur : elle comptera pour lui (un exemplaire pour sa fusion).</p>';
  return '';
}

// Panneaux de la Carrière : glisser (défilement natif à cran), points en dessous, liens pour passer de l'un à l'autre.
function brancherGlisse() {
  const g = app.querySelector<HTMLElement>('.car-glisse');
  if (!g) return;
  const points = [...app.querySelectorAll<HTMLElement>('.car-points i')];
  const panneaux = [...g.querySelectorAll<HTMLElement>('.car-panneau')];
  // Hauteur du cadre = celle du panneau affiché (sinon un grand vide sous la liste des boss).
  let actif = -1;
  const ajuster = () => {
    g.style.height = `${panneaux[Math.max(0, actif)]?.offsetHeight ?? 0}px`;
    g.scrollTop = 0; // pas de défilement vertical caché dans le cadre
  };
  // Suit la hauteur quand une image du panneau finit de se charger.
  if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(ajuster); panneaux.forEach((x) => ro.observe(x)); }
  const montrer = (i: number) => {
    if (i === actif) return;
    actif = i;
    points.forEach((p, k) => p.classList.toggle('on', k === i));
    ajuster();
    // Le début du panneau reste visible (après le changement de hauteur du cadre).
    setTimeout(() => { const haut = g.getBoundingClientRect().top; if (haut < 70) window.scrollBy({ top: haut - 80, behavior: 'smooth' }); }, 280);
  };
  const aller = (i: number) => g.scrollTo({ left: i * g.clientWidth, behavior: 'smooth' });
  app.querySelectorAll<HTMLButtonElement>('[data-car-panneau]').forEach((b) => b.addEventListener('click', () => aller(Number(b.dataset.carPanneau))));
  g.addEventListener('scroll', () => montrer(Math.round(g.scrollLeft / Math.max(1, g.clientWidth))), { passive: true });
  requestAnimationFrame(() => montrer(0));
  g.tabIndex = 0;
  g.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowRight') aller(1); if (ev.key === 'ArrowLeft') aller(0); });
}

export function ecranArene(rapide = false) {
  S.partie = null;
  // Format et durée pas encore ouverts par le mode histoire : on revient au réglage simple.
  if (!fonctionVisible(S.collection, 'enchainement')) S.enchainementChoisi = false;
  if (!fonctionVisible(S.collection, 'infini')) S.infiniChoisi = false;
  const miens = [...(DEV ? [LUTTEUR_TEST] : []), ...toutesLesCartes().filter((l) => possede(S.collection, l.id))]; // + Cocoach, lutteur de test (mode développeur)
  // Coach (étape 3, 04/12/2026) : la carte jouée dans tous les modes solo, sans écran de choix.
  const coach = coachDe(S.collection);
  // Adversaire du combat auto : connu en Carrière et contre Cocoach ; au hasard (parmi les battus à la main) sinon.
  const advListe: string | null = rapide ? (S.infiniChoisi ? ID_RIVAL : null) : S.bossChoisi ? adversairesDe(S.bossChoisi)[PAR_NATION - 1] : etapeArene(S.collection).adversaire ?? '';
  const defi = !rapide && S.defiChoisi ? S.collection.createurs.find((x) => x.code === S.defiChoisi) ?? null : null;
  const ordiLigne = !rapide && !defi && S.ordiEnLigne;
  // Combat engagé (01/12/2026) : contre l'ordinateur en combat classé, dès l'arrivée ; en solo, après
  // « Combattre ». Ensuite : 30 s pour choisir sa carte, seul « Abandonner » fait sortir.
  const mode: ModeCombat = defi ? 'defi' : ordiLigne ? 'classe' : rapide ? 'entrainement' : 'carriere';
  if (ordiLigne) engager('classe', () => ecranArene(false));
  else if (S.engage && S.engage.mode !== mode) desengager();
  const engage = S.engage?.mode === mode;
  if (engage) S.engage!.rendu = () => ecranArene(rapide);
  const cartes = miens.map((l, i) => {
    const niv = niveauDe(l.id);
    const boutons = `
      ${engage ? `<button class="principal cl-choisir" data-lutteur="${l.id}">Lutter avec ${echap(l.nom)}</button>` : ''}
      ${!engage || rapide || defi || ordiLigne || !advListe ? '' : boutonAuto('data-lutteur-auto', l.id, 'carriere', l.id, advListe)}
      <button class="secondaire cl-deck" data-deck="${l.id}">Régler les actions${deckDe(S.collection, l.id) ? ' (perso)' : ''}</button>`;
    return `<div class="emplacement" data-nation="${l.nation}" ${attrsFiltre(l, niv, i)}>${badgePuissance(puissanceDe(l, niv))}${carteJoueur(l, boutons)}</div>`;
  }).join('');
  // Carrière (02/12/2026, demande de Corentin) : la page montre la nation et l'adversaire, sans les cartes ;
  // « Combattre » ouvre un écran à part « Choisis ta carte » (chronomètre de 30 s).
  const carriereSeule = mode === 'carriere';
  const avecCartes = (!carriereSeule || engage) && !coach; // avec un coach, pas de liste : il part au combat
  const advCarriere = carriereSeule && advListe ? trouverLutteur(advListe) : null;
  // Le coach et « Combattre » sous la carte de l'adversaire (Carrière, hors écran « Choisis ta carte »).
  const blocCombat = coach ? `<div class="bloc-coach">${blocCoach(coach)}<button class="principal gros" data-combattre>Combattre avec ${echap(trouverLutteur(coach).nom)}</button>${!rapide && !defi && !ordiLigne && advListe ? boutonAuto('data-lutteur-auto', coach, 'carriere', coach, advListe) : ''}</div>`
    : `<div><button class="principal gros" data-combattre>Combattre</button><p class="note">Après « Combattre », ${carriereSeule ? 'un écran s\'ouvre : ' : ''}tu as 30 secondes pour choisir ta carte.</p></div>`;
  const combatDansArene = carriereSeule && !engage && !!advListe;
  // L'Entraînement à plusieurs styles (19/12/2026) : le style choisi et l'adversaire du combat de cartes (entrainement.ts).
  const styleEnt = rapide ? reglagesEnt().style : 'cartes';
  const advChoisi = rapide && !S.infiniChoisi && coach ? adversaireCartesChoisi(coach) : null;
  const nations = NATIONS.filter((n) => miens.some((l) => l.nation === n.id));
  const puces = nations.map((n) => `<button class="puce" data-aller="${n.id}">${n.nom}</button>`).join('');
  app.innerHTML = `
    <main class="choix${rapide ? ` entrainement ent-${styleEnt}` : ''}"${rapide ? ` style="--fond-entrainement:url('${fondEntrainement()}')"` : ''}>
      ${rapide
        ? `${enTete('Entraînement', styleEnt !== 'cartes' ? 'Contre l\'ordinateur, en 3D. Règle le combat, puis lutte.'
            : `Ordinateur ${niveauOrdi(S.collection.niveau)} · ${advChoisi ? `contre ${echap(trouverLutteur(advChoisi).nom)}` : 'l\'adversaire est tiré au hasard'}.`, '#combat')}
           ${navStyles()}
           <div class="marge ent-centre">${styleEnt !== 'cartes' ? reglages3D() : `${choixNiveau(S.collection.niveau, fonctionVisible(S.collection, 'fort'))}
             ${reglagesStyle('solo', S.enchainementChoisi ? 'enchainement' : 'normal', S.infiniChoisi ? 'infinie' : 'normale', [['normale', 'Normale', 'Une période'], ['infinie', 'Infinie', 'Jusqu\'au tombé contre Cocoach']])}
             ${ligneAdversaireCartes(S.infiniChoisi)}
             ${ligneConseils()}
             ${encartRival()}`}</div>`
        : ordiLigne ? `${enTete('Personne pour l\'instant', 'Combat contre l\'ordinateur, en 3 périodes.', '#amis')}<div class="marge"><p class="bandeau-bonus">${texteOrdiEnLigne()}</p></div>`
        : defi ? `${enTete(`Défi de ${echap(defi.nom)}`, 'Combat complet contre sa carte Champion du Monde, jouée par l\'ordinateur fort. À jouer toi-même.', '#challenges')}<div class="marge">${blocDefi(defi.code)}</div>`
        : engage ? `${enTete('Choisis ta carte', advCarriere ? `Contre ${echap(advCarriere.nom)} · ${NOM_RARETE[advCarriere.rarete]}${S.bossChoisi ? ' (revanche, ordinateur fort)' : ''}` : 'Carrière')}<div class="marge">${bandeauPerso()}</div>`
        : `${enTete('Carrière', 'Bats les nations une à une.', '#combat')}<div class="marge">${blocArene(combatDansArene ? blocCombat : '')}${bandeauPerso()}<div class="tutos-ligne">${boutonTuto('arene')}</div></div>`}
      ${S.collection.bonusTutoriel && !rapide ? '<p class="bandeau-bonus marge">Bonus du tutoriel : 2 boosters en plus si tu gagnes ce combat.</p>' : ''}
      ${engage ? '<p class="bandeau-bonus marge">Choisis ta carte : à la fin du chronomètre, ta dernière carte jouée dans ce mode part au combat.</p>'
        : combatDansArene ? '' : rapide ? `<div class="marge ent-droite">${styleEnt !== 'cartes' ? droite3D() : `${blocRegles(`<div class="tutos-ligne">${boutonTuto('combos')}${boutonTuto('enchainement')}${boutonTuto('infini')}</div>`)}${blocCombat}`}</div>`
        : `<div class="marge">${blocCombat}</div>`}
      ${avecCartes ? `<div class="marge">${barreFiltres(miens.map((l) => niveauDe(l.id)))}</div>
      <nav class="puces" aria-label="Aller à une nation">${puces}</nav>
      <div class="defile" tabindex="0" aria-label="Tes lutteurs">${cartes}</div>
      <div class="defile-nav">
        <button class="rond" data-pas="-1" aria-label="Carte précédente">‹</button>
        <span class="compteur" data-compte-filtre>${miens.length} lutteur${miens.length > 1 ? 's' : ''}</span>
        <button class="rond" data-pas="1" aria-label="Carte suivante">›</button>
      </div>` : ''}
      ${engage ? `<button class="lien bouton-abandon" data-abandon-choix>Abandonner le combat${ordiLigne ? ` (−${R_.classement.ordiSiPersonne.abandon} points de classement)` : ''}</button>` : ''}
    </main>`;
  const defile = app.querySelector<HTMLElement>('.defile') ?? document.createElement('div');
  if (avecCartes) brancherFiltres(app, defile, () => defile.scrollTo({ left: 0 }));
  const pas = (sens: number) => {
    const e = defile.querySelector<HTMLElement>('.emplacement');
    if (e) defile.scrollBy({ left: sens * (e.offsetWidth + 14), behavior: 'smooth' });
  };
  app.querySelectorAll<HTMLButtonElement>('[data-pas]').forEach((b) => b.addEventListener('click', () => pas(Number(b.dataset.pas))));
  defile.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowRight') pas(1);
    if (ev.key === 'ArrowLeft') pas(-1);
  });
  app.querySelectorAll<HTMLButtonElement>('[data-aller]').forEach((b) =>
    b.addEventListener('click', () => {
      const cible = defile.querySelector<HTMLElement>(`[data-nation="${b.dataset.aller}"]:not([hidden])`);
      if (cible) defile.scrollTo({ left: cible.offsetLeft - defile.offsetLeft - 16, behavior: 'smooth' });
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-deck]').forEach((b) =>
    b.addEventListener('click', () => fenetreDeck(trouverLutteur(b.dataset.deck!))),
  );
  const lutter = (id: string, auto: boolean) => {
    noterDerniereCarte(S.collection, mode, id);
    sauver(S.collection);
    desengager();
    if (defi) return lancerDefi(id, defi.code);
    if (ordiLigne) return void lancerOrdiEnLigne(id, toutesLesCartes().filter((l) => possede(S.collection, l.id) && l.id !== ID_PERSONNAGE).map((l) => l.id));
    if (!rapide) return lancerArene(id, auto);
    const autres = LUTTEURS.filter((l) => l.id !== id);
    // En auto (hors Cocoach), l'adversaire est tiré parmi les lutteurs déjà battus à la main.
    const choisi = S.infiniChoisi ? null : adversaireCartesChoisi(id); // choisi à l'Entraînement (19/12/2026)
    const ordi = choisi ?? (auto && !S.infiniChoisi ? adversaireAuto(S.collection, Math.random, (x) => x === id) : null) ?? autres[Math.floor(Math.random() * autres.length)].id;
    S.conseilsAVenir = reglagesEnt().conseils; // l'aide de l'Entraînement (19/12/2026)
    lancer(id, ordi, nouvelleGraine(), rapide, S.collection.niveau, auto);
  };
  // Carte Personnage : nation commencée avec lui, à finir avec lui pour qu'elle compte. Pas de fenêtre
  // du navigateur : le premier appui avertit, le second confirme (comme pour l'abandon).
  const avertir = (b: HTMLButtonElement, id: string) => {
    if (rapide || defi || ordiLigne || S.bossChoisi || id === ID_PERSONNAGE || !nationLanceeAvecLui(S.collection) || b.dataset.confirme) return false;
    b.dataset.confirme = '1';
    b.textContent = 'Cette nation ne comptera plus pour ton lutteur : touche encore pour lutter quand même';
    return true;
  };
  app.querySelectorAll<HTMLButtonElement>('[data-lutteur]').forEach((b) => b.addEventListener('click', () => { if (!avertir(b, b.dataset.lutteur!)) lutter(b.dataset.lutteur!, false); }));
  app.querySelectorAll<HTMLButtonElement>('[data-lutteur-auto]').forEach((b) => b.addEventListener('click', () => { if (!avertir(b, b.dataset.lutteurAuto!)) lutter(b.dataset.lutteurAuto!, true); }));
  app.querySelectorAll<HTMLButtonElement>('[data-niveau]').forEach((b) =>
    b.addEventListener('click', () => {
      const n = b.dataset.niveau;
      S.collection.niveau = n === 'fort' || n === 'facile' ? n : 'normal';
      sauver(S.collection);
      ecranArene(rapide);
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-boss]').forEach((b) =>
    b.addEventListener('click', () => { S.bossChoisi = b.dataset.boss!; ecranArene(); }),
  );
  brancherStyle('solo', (cle, v) => {
    if (cle === 'format') { S.enchainementChoisi = v === 'enchainement'; if (S.enchainementChoisi) tutoAuto('enchainement'); }
    else { S.infiniChoisi = v === 'infinie'; ecranArene(true); if (S.infiniChoisi) tutoAuto('infini'); } // l'adversaire change (Cocoach) : boutons auto à jour
  });
  brancherTutos();
  if (rapide) brancherEntrainement(app, () => ecranArene(true));
  app.querySelectorAll<HTMLButtonElement>('[data-voir-carte-adv]').forEach((b) =>
    b.addEventListener('click', () => { ouvrirFenetre(`<div class="fenetre-carte">${carteHTML(defCarriere(b.dataset.voirCarteAdv!))}</div>`, true); activerReflets(document.body); }),
  );
  brancherGlisse();
  app.querySelector('[data-annuler-boss]')?.addEventListener('click', () => { S.bossChoisi = null; ecranArene(); });
  app.querySelector('[data-combattre]')?.addEventListener('click', (ev) => {
    if (coach) { if (avertir(ev.currentTarget as HTMLButtonElement, coach)) return; engager(mode, () => ecranArene(rapide)); lutter(coach, false); return; }
    engager(mode, () => ecranArene(rapide)); ecranArene(rapide);
  });
  app.querySelector('[data-abandon-choix]')?.addEventListener('click', (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    if (!b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Appuie encore pour abandonner'; return; }
    desengager();
    if (ordiLigne) {
      combatEnLigneClassement(false, true, true);
      noterFin(S.idClasse, 'abandon'); S.idClasse = null; // comptage (tableau de bord)
      sauver(S.collection);
      S.ordiEnLigne = false;
      if (location.hash === '#amis') window.dispatchEvent(new HashChangeEvent('hashchange'));
      else location.hash = '#amis';
      return;
    }
    ecranArene(rapide);
  });
  // Coach : le combat part tout de suite (combat classé contre l'ordinateur, engagé dès l'arrivée).
  if (engage && coach) { lutter(coach, false); return; }
  if (engage) chronoChoixCarte(miens.map((l) => l.id), (id) => lutter(id, false));
  if (areneTerminee(S.collection) && !S.bossChoisi && !rapide && !defi && !ordiLigne) app.querySelector('.defile')?.closest('main')?.classList.add('arene-finie');
  activerReflets(app);
  window.scrollTo(0, 0);
  if (!defi && !ordiLigne && styleEnt === 'cartes') tutoAuto(rapide ? 'combos' : 'arene'); // pas de tutoriel des cartes sur un style 3D
}
