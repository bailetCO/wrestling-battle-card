// Écrans de la carte Personnage (29/11/2026) : création guidée par Darius (illustration, nation,
// actions) et choix de la 4e action à la fin du tutoriel. La logique est dans ../personnage.ts.

import { ACTIONS, NATIONS, REGLES, TAILLE_DECK, nomLocal, trouverLutteur, type DefLutteur, type Famille, type IdAction } from '../../moteur';
import { nbExemplaires, prochaineFusion, sauver } from '../collection';
import { jourDe } from '../club';
import { afficherStylePose, offrirStylePersonnage, styleDe as styleSerieDe, stylePose } from '../series';
import { semaineDe } from '../pass';
import { NOM_RARETE, carteHTML } from '../carte';
import { drapeauSVG, portraitPersonnage } from '../portrait';
import { NOM_FAMILLE, effetAction } from '../textes';
import {
  ID_PERSONNAGE, TOUTES_ACTIONS, apercuPersonnage, actionsACreer, actionsDeLaCarte, deblocagesPossibles, attendQuatriemeAction, choisirQuatriemeAction, communesIllustrees, creerPersonnage, personnageComplet, verifierActionsPersonnage,
} from '../personnage';
import {
  NB_QUETES_PERSO, QUETES_PERSO, prochaineNationPerso, ETAPES_MINI, creerMiniSaison, etapeMiniSaison, actionsAChoisir, adversaireRejeu, avanceePerso, choisirDeblocage, commencerRejeu, nationsARejouer, texteRecompensePerso,
} from '../personnage-quetes';
import { carteJoueur, niveauDe } from './accueil';
import { jauge } from './progression';
import { lancerRejeuPerso } from './combat';
import { icone } from './icones';
import { S, app, echap, enTete, nouvelleGraine, vignette } from './commun';
import { ecranTournoiEnCours, sauverTournoi } from './tournois';
import { chargementAvantCombat } from '../chargement';
import { blocPhoto, blocPhotoCreation, brancherBlocPhoto, brancherBlocPhotoCreation, proposerPhotoRarete } from './photo';

type Etape = 'accueil' | 'illustration' | 'nation' | 'actions' | 'fin';
const etat: { etape: Etape; source: string | null; nation: string | null; actions: IdAction[]; message: string } = {
  etape: 'accueil', source: null, nation: null, actions: [], message: '',
};

// Le joueur a remis la création à plus tard (ancien joueur) : on ne la repropose qu'à la prochaine ouverture.
export let creationRemise = false;

// À proposer : pseudo choisi, pas encore de personnage (et pas remis à plus tard).
export const doitCreerPersonnage = () => !!S.collection.coach && !S.collection.personnage && !creationRemise;
// Audit B3 (30/11/2026) : le lutteur créé attend encore sa 4e action (jeu rechargé sur « Ta 4e action »
// alors que le tutoriel est fini) : au retour sur l'accueil, Darius lui fait choisir sa 4e action.
export const reprendreQuatriemeAction = () => !!S.collection.personnage && attendQuatriemeAction(S.collection);

export function darius(texte: string, humeur: 'neutre' | 'content' | 'malin' | 'vainqueur' = 'neutre'): string {
  return `<section class="darius-bulle marge">
    <span class="db-medaillon">${portraitPersonnage('darius', humeur)}</span>
    <p class="db-texte"><b>Darius</b>${texte}</p>
  </section>`;
}

// Aperçu de la carte pendant la création : l'illustration de la commune, le nom et la nation choisis.
function apercu(): DefLutteur | null {
  if (!etat.source) return null;
  const s = trouverLutteur(etat.source);
  const n = NATIONS.find((x) => x.id === etat.nation);
  return apercuPersonnage({ ...s, nom: S.collection.coach ?? 'Mon lutteur', origine: n?.nom ?? s.origine, nation: n?.id ?? s.nation, actions: [...etat.actions], deblocages: [] });
}

const FAMILLES: Famille[] = ['attaque', 'defense', 'contre', 'feinte'];

// Les actions du jeu, par famille, à cocher (déjà prises : non cochables). `carte` : les actions de la
// carte d'origine (signalées) ; `permises` : seulement celles-ci (fusion : actions de la carte d'origine).
function choixActions(nation: string, choisies: IdAction[], max: number, dejaPrises: IdAction[] = [], carte: IdAction[] = [], permises: IdAction[] = TOUTES_ACTIONS): string {
  return FAMILLES.filter((f) => permises.some((a) => ACTIONS[a].famille === f)).map((f) => `
    <h3 class="perso-famille">${NOM_FAMILLE[f]}</h3>
    <div class="perso-actions">${permises.filter((a) => ACTIONS[a].famille === f).map((a) => {
      const pris = choisies.includes(a);
      const bloque = dejaPrises.includes(a) || (!pris && choisies.length >= max);
      return `<button class="choix-l perso-action ${pris ? 'pris' : ''}" data-action="${a}" ${carte.includes(a) ? 'data-carte' : ''} aria-pressed="${pris}" ${dejaPrises.includes(a) ? 'disabled' : ''} ${bloque && !dejaPrises.includes(a) ? 'data-plein' : ''}>
        <span class="pa-cout" title="Coût en endurance">${ACTIONS[a].cout}</span>
        <span><b>${echap(nomLocal(nation, a))}</b><small>${echap(effetAction(a))}${dejaPrises.includes(a) ? ' · déjà dans ta carte' : carte.includes(a) ? ' · <strong>de sa carte</strong>' : ''}</small></span>
      </button>`;
    }).join('')}</div>`).join('');
}

export function ecranCreationPersonnage() {
  S.partie = null;
  const c = S.collection;
  const nombre = actionsACreer(c.tutorielFini);
  const ap = apercu();
  const s = etat.source ? trouverLutteur(etat.source) : null;
  let corps = '';
  if (etat.etape === 'accueil') {
    corps = `
      ${darius(`${c.tutorielFini ? `Bravo pour cette période, Coach ${echap(c.coach ?? '')} ! Maintenant, crée ton propre lutteur.` : `Bienvenue au club, Coach ${echap(c.coach ?? '')} ! Moi, c'est Darius, directeur technique et ancien champion du monde. Avant ton premier combat, crée ton propre lutteur.`} Il portera ton nom et grandira avec toi : chaque fusion le fera monter, jusqu'à Champion du Monde.`, 'content')}
      ${darius('Trois choix : son apparence, sa nation, puis ses actions. Prends ton temps, c\'est ta carte.', 'malin')}
      <div class="fin-boutons marge">
        <button class="principal gros" data-etape="illustration">Créer mon lutteur</button>
        ${c.tutorielFini ? '<button class="lien" data-plus-tard>Plus tard</button>' : ''}
      </div>`;
  } else if (etat.etape === 'illustration') {
    corps = `
      ${darius('Choisis son apparence parmi les cartes communes. Ses fusions garderont les illustrations de cette carte. Il prend aussi son style et ses chiffres de départ. Et tu pourras mettre ta propre photo dessus juste après !')}
      <div class="perso-grille marge">${communesIllustrees().map((l) => `
        <button class="perso-illus ${etat.source === l.id ? 'pris' : ''}" data-source="${l.id}" aria-pressed="${etat.source === l.id}" aria-label="${echap(l.style)} (illustration de ${echap(l.nom)})">
          <span class="mc-portrait">${vignette(l, 'commune')}</span>
          <small>${echap(l.style)}</small>
        </button>`).join('')}</div>
      ${s ? `<p class="note marge">Style : <strong>${echap(s.style)}</strong> · endurance ${s.enduranceMax} · force ${s.force} · récupération ${Math.round(s.recuperation * 100)} % · famille spéciale : ${NOM_FAMILLE[s.familleSpeciale].toLowerCase()}</p>` : ''}
      <div class="fin-boutons marge validation"><button class="principal" data-etape="nation" ${s ? '' : 'disabled'}>Continuer</button><button class="lien" data-etape="accueil">Retour</button></div>`;
  } else if (etat.etape === 'nation') {
    corps = `
      ${darius('Pour quelle nation lutte-t-il ? Ses actions porteront les noms de lutte de ce pays.')}
      <div class="perso-nations marge">${NATIONS.map((n) => `
        <button class="choix-l ${etat.nation === n.id ? 'pris' : ''}" data-nation="${n.id}" aria-pressed="${etat.nation === n.id}">
          <span class="pn-drapeau">${drapeauSVG(n.id)}</span><b>${echap(n.nom)}</b>
        </button>`).join('')}</div>
      <div class="fin-boutons marge validation"><button class="principal" data-etape="actions" ${etat.nation ? '' : 'disabled'}>Continuer</button><button class="lien" data-etape="illustration">Retour</button></div>`;
  } else if (etat.etape === 'actions') {
    const erreur = verifierActionsPersonnage(etat.source!, etat.actions, nombre);
    const carte = actionsDeLaCarte(etat.source!);
    const min = REGLES.personnage.actionsDeLaCarte;
    const gardees = etat.actions.filter((a) => carte.includes(a)).length;
    corps = `
      ${darius(`Choisis ${nombre < TAILLE_DECK ? '' : 'ses '}<strong>${nombre} actions</strong>${min ? `, dont au moins <strong>${min} de sa carte</strong> (${carte.map((a) => echap(nomLocal(etat.nation!, a))).join(', ')})` : ''}, dont au moins une de la famille <strong>${NOM_FAMILLE[s!.familleSpeciale].toLowerCase()}</strong> (celle de son action spéciale). Celles marquées « de sa carte » sont ses actions d'origine.${nombre < TAILLE_DECK ? ' La 4e, tu la gagneras en finissant le tutoriel.' : ''}`, 'malin')}
      <p class="statut marge" role="status">${etat.actions.length} / ${nombre} actions choisies${min ? ` · ${gardees} de sa carte (au moins ${min})` : ''}</p>
      <div class="marge">${choixActions(etat.nation!, etat.actions, nombre, [], carte)}</div>
      <p class="erreur marge" role="alert">${echap(etat.message)}</p>
      <div class="fin-boutons marge validation"><button class="principal" data-etape="fin" ${erreur ? 'disabled' : ''}>Voir ma carte</button><button class="lien" data-etape="nation">Retour</button></div>`;
  } else {
    corps = `
      ${darius('Voilà ton lutteur. Vérifie bien : l\'apparence et la nation ne changeront plus. Ses actions, tu pourras les régler plus tard dans la Collection.', 'content')}
      <div class="fenetre-carte marge">${ap ? carteHTML(ap) : ''}</div>
      <p class="erreur marge" role="alert">${echap(etat.message)}</p>
      <div class="fin-boutons marge validation"><button class="principal gros" data-creer>C'est mon lutteur !</button><button class="lien" data-etape="actions">Changer ses actions</button></div>`;
  }
  app.innerHTML = `
    <main class="sous-menu perso-creation">
      ${enTete('Ton lutteur', 'Avec Darius', '')}
      ${corps}
    </main>`;
  brancher();
  window.scrollTo(0, 0);
}

function brancher() {
  app.querySelector('.en-tete a, .retour')?.remove(); // pas de retour au menu pendant la création
  app.querySelectorAll<HTMLButtonElement>('[data-etape]').forEach((b) => b.addEventListener('click', () => {
    etat.etape = b.dataset.etape as Etape;
    etat.message = '';
    ecranCreationPersonnage();
  }));
  app.querySelector('[data-plus-tard]')?.addEventListener('click', () => { creationRemise = true; location.hash = ''; ecranMenuApres(); });
  app.querySelectorAll<HTMLButtonElement>('[data-source]').forEach((b) => b.addEventListener('click', () => {
    etat.source = b.dataset.source!;
    ecranCreationPersonnage();
  }));
  app.querySelectorAll<HTMLButtonElement>('[data-nation]').forEach((b) => b.addEventListener('click', () => { etat.nation = b.dataset.nation!; ecranCreationPersonnage(); }));
  const nombre = actionsACreer(S.collection.tutorielFini);
  app.querySelectorAll<HTMLButtonElement>('.perso-action[data-action]').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.action as IdAction;
    if (etat.actions.includes(a)) etat.actions = etat.actions.filter((x) => x !== a);
    else if (etat.actions.length < nombre) etat.actions = [...etat.actions, a];
    else { etat.message = `Tu as déjà ${nombre} actions : retire-en une d'abord.`; return ecranCreationPersonnage(); }
    etat.message = '';
    const y = window.scrollY;
    ecranCreationPersonnage();
    window.scrollTo(0, y);
  }));
  app.querySelector('[data-creer]')?.addEventListener('click', () => {
    const erreur = creerPersonnage(S.collection, etat.source!, etat.nation!, etat.actions);
    if (erreur) { etat.message = erreur; return ecranCreationPersonnage(); }
    offrirStylePersonnage(S.collection.stylesSerie, true, jourDe(), false); // né en style Noël (03/12/2026)
    sauver(S.collection);
    ecranPersonnageCree();
  });
}

// Juste après la création : la carte, et la suite (le tutoriel pour la 4e action).
function ecranPersonnageCree() {
  const c = S.collection;
  const attend = attendQuatriemeAction(c);
  app.innerHTML = `
    <main class="sous-menu perso-creation">
      ${enTete('Ton lutteur est né', '', '')}
      ${darius(attend
        ? `Bienvenue dans l'équipe ! Il lui manque une action : <strong>finis le tutoriel</strong> et je t'apprends la 4e. Le tutoriel se joue avec Lukas Müller, un lutteur que je te prête, pour que tu apprennes sans risque.`
        : 'Bienvenue dans l\'équipe ! Il a ses 4 actions : tu le retrouves dans ta Collection, prêt à lutter.', 'vainqueur')}
      <div class="fin-boutons marge">
        ${attend ? '<a class="principal gros lien-bouton" href="#tutoriel">Lancer le tutoriel</a>' : '<a class="principal gros lien-bouton" href="#">Aller au menu</a>'}
      </div>
      ${blocPhotoCreation()}
    </main>`;
  app.querySelector('.en-tete a, .retour')?.remove();
  brancherBlocPhotoCreation();
  etat.etape = 'accueil'; etat.source = null; etat.nation = null; etat.actions = []; etat.message = '';
  window.scrollTo(0, 0);
}

function ecranMenuApres() {
  // Retour au menu (évite un import circulaire avec la navigation).
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

// Fin du tutoriel : le personnage choisit sa 4e action. `suite` affiche ensuite la fin du tutoriel.
export function ecranQuatriemeAction(suite: () => void, choisie: IdAction | null = null, message = '') {
  const c = S.collection;
  const p = c.personnage!;
  const s = trouverLutteur(p.source);
  app.innerHTML = `
    <main class="sous-menu perso-creation">
      ${enTete('Ta 4e action', 'Tutoriel réussi', '')}
      ${darius(`Bien joué, Coach ! Comme promis, ton lutteur apprend une 4e action. Choisis-la : elle complète son deck, et il pourra enfin combattre.${p.actions.some((a) => ACTIONS[a].famille === s.familleSpeciale) ? '' : ` Il lui faut une action de la famille ${NOM_FAMILLE[s.familleSpeciale].toLowerCase()}.`}`, 'vainqueur')}
      <div class="marge">${choixActions(p.nation, choisie ? [choisie] : [], 1, p.actions, actionsDeLaCarte(p.source))}</div>
      <p class="erreur marge" role="alert">${echap(message)}</p>
      <div class="fin-boutons marge validation"><button class="principal gros" data-valider ${choisie ? '' : 'disabled'}>Apprendre cette action</button></div>
    </main>`;
  app.querySelector('.en-tete a, .retour')?.remove();
  app.querySelectorAll<HTMLButtonElement>('.perso-action[data-action]:not([disabled])').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.action as IdAction;
    ecranQuatriemeAction(suite, choisie === a ? null : a);
  }));
  app.querySelector('[data-valider]')?.addEventListener('click', () => {
    const erreur = choisie ? choisirQuatriemeAction(c, choisie) : 'Choisis une action.';
    if (erreur) return ecranQuatriemeAction(suite, choisie, erreur);
    sauver(c);
    suite();
  });
  window.scrollTo(0, 0);
}

// ---------- Écran « Mon lutteur » (lots B et C, 29/11/2026) ----------
// La carte, sa progression (niveau, exemplaires), ses nations, ses 25 quêtes, ses quêtes du jour et de
// la semaine, les buffs gagnés, et le rejeu des nations déjà battues.

export function ecranPersonnage() {
  S.partie = null;
  const c = S.collection;
  const p = c.personnage;
  if (!p) {
    app.innerHTML = `
      <main class="sous-menu perso-ecran">
        ${enTete('Mon lutteur')}
        ${darius('Tu n\'as pas encore créé ton lutteur. Il porte ton nom et grandit avec toi : on s\'y met ?', 'content')}
        <div class="fin-boutons marge"><button class="principal gros" data-creer-perso>Créer mon lutteur</button></div>
      </main>`;
    app.querySelector('[data-creer-perso]')!.addEventListener('click', () => { creationRemise = false; etat.etape = 'accueil'; ecranCreationPersonnage(); });
    return;
  }
  if (!personnageComplet(p)) {
    app.innerHTML = `
      <main class="sous-menu perso-ecran">
        ${enTete('Mon lutteur')}
        ${darius(c.tutorielFini ? 'Il manque une action à ton lutteur : choisis-la, et il pourra combattre.' : 'Il manque une action à ton lutteur : finis le tutoriel et je te l\'apprends.', 'malin')}
        <div class="fin-boutons marge">${c.tutorielFini ? '<button class="principal gros" data-quatrieme>Choisir sa 4e action</button>' : '<a class="principal gros lien-bouton" href="#tutoriel">Lancer le tutoriel</a>'}</div>
        ${blocPhoto()}
      </main>`;
    app.querySelector('[data-quatrieme]')?.addEventListener('click', () => ecranQuatriemeAction(() => ecranPersonnage()));
    brancherBlocPhoto();
    return;
  }
  const def = trouverLutteur(ID_PERSONNAGE);
  const niv = niveauDe(ID_PERSONNAGE);
  const f = prochaineFusion(c, ID_PERSONNAGE);
  const aChoisir = actionsAChoisir(c);
  const a = avanceePerso(c);
  const q = QUETES_PERSO[p.quete];
  const rejouables = nationsARejouer(c);
  const prochaine = prochaineNationPerso(c);
  const rej = adversaireRejeu(c);
  const nomNation = (id: string) => NATIONS.find((n) => n.id === id)?.nom ?? id;
  const P = REGLES.personnage;
  const jourOk = p.jour.jour === jourDe();
  const semaineOk = p.semaine.semaine === semaineDe(jourDe());
  app.innerHTML = `
    <main class="sous-menu perso-ecran">
      ${enTete('Mon lutteur', `${p.quete}/${NB_QUETES_PERSO} quêtes · ${p.nations.length}/${NATIONS.length} nations · ${p.victoires} victoire${p.victoires > 1 ? 's' : ''}`)}
      ${aChoisir ? `<section class="bloc marge perso-alerte"><p><strong>Nouvelle action à apprendre !</strong> Ton lutteur passe au niveau ${NOM_RARETE[niv]} : choisis l'action qu'il débloque.</p><button class="principal" data-nouvelle-action>Choisir sa nouvelle action</button></section>` : ''}
      <div class="fenetre-carte marge">${carteJoueur(def)}</div>
      ${blocStylePerso()}
      ${blocPhoto()}
      <section class="bloc marge">
        <h2>Progression</h2>
        <p>Niveau <strong>${NOM_RARETE[niv]}</strong> · ${nbExemplaires(c, ID_PERSONNAGE)} exemplaire${nbExemplaires(c, ID_PERSONNAGE) > 1 ? 's' : ''}</p>
        ${f ? `<p class="progres">${jauge([Math.min(f.doublesDispo, f.doublesNecessaires), f.doublesNecessaires])} ${Math.min(f.doublesDispo, f.doublesNecessaires)}/${f.doublesNecessaires} doubles pour ${f.type === 'grade' ? `passer ${NOM_RARETE[f.niveau]}` : 'une étoile'}</p>${f.doublesDispo >= f.doublesNecessaires ? '<a class="secondaire lien-bouton" href="#fusion">Fusionner</a>' : ''}` : '<p>Ton lutteur est au sommet.</p>'}
        <p class="note">Chaque nation battue dans sa Carrière lui donne un exemplaire (2 pour la 12e).</p>
      </section>
      <section class="bloc marge">
        <h2>Sa Carrière <small>${p.cycle ? `Cycle ${p.cycle + 1} · ` : ''}${p.cycleNations.length}/${NATIONS.length} nations</small></h2>
        <p class="note">Une Carrière rien qu'à lui : les ${NATIONS.length} nations, une à une, 5 combats chacune, toujours avec ton lutteur. Elle ne compte ni pour la Carrière classique, ni pour la saison sportive, ni pour le classement.</p>
        <div class="perso-drapeaux">${NATIONS.map((n) => `<span class="pd ${p.cycleNations.includes(n.id) ? 'faite' : ''}" title="${echap(n.nom)}${p.cycleNations.includes(n.id) ? ' : battue avec lui' : ''}">${drapeauSVG(n.id)}${p.cycleNations.includes(n.id) ? '<i aria-hidden="true">✓</i>' : ''}</span>`).join('')}</div>
        <p class="note">Buffs en fin de nation : ${Object.entries(P.buffsNations).map(([k, v]) => `${k}e nation +${v} %`).join(' · ')}.</p>
        ${rej ? `<p>En cours : <strong>${echap(nomNation(rej.nation))}</strong>, combat ${rej.rang + 1}/5 contre ${echap(trouverLutteur(rej.id).nom)}.</p><button class="principal" data-rejeu-suite>Continuer sa Carrière</button>`
        : prochaine ? `<p>Prochaine nation : <strong>${echap(nomNation(prochaine))}</strong> (5 combats, une médaille par victoire).</p><button class="principal" data-rejouer="${prochaine}">${p.nations.length ? 'Continuer sa Carrière' : 'Commencer sa Carrière'}</button>`
        : `${blocMiniSaison()}<p class="note">Les ${NATIONS.length} nations sont battues : rejoue celle que tu veux (5 combats, une médaille par victoire).</p><div class="perso-rejeux">${rejouables.map((n) => `<button class="secondaire" data-rejouer="${n}">${echap(nomNation(n))}</button>`).join('')}</div>`}
      </section>
      <section class="bloc marge">
        <h2>Ses quêtes <small>${p.quete}/${NB_QUETES_PERSO}</small></h2>
        ${q && a ? `<div class="perso-quete-cours"><b>${echap(q.titre)}</b><p>${echap(q.objectif)}</p>${q.but > 1 ? `<p class="progres">${jauge([a.valeur, a.but])} ${a.valeur}/${a.but}</p>` : ''}<small class="gain">${icone('cadeau')} ${texteRecompensePerso(q.recompense)}</small></div>` : '<p><strong>Toutes les quêtes de ton lutteur sont réussies. Bravo, Coach !</strong></p>'}
        <ol class="perso-quetes">${QUETES_PERSO.map((x, i) => `<li class="${i < p.quete ? 'faite' : i === p.quete ? 'en-cours' : 'verrouillee'}"><span>${i < p.quete ? '✓' : i + 1}</span> ${echap(x.titre)} <small>${texteRecompensePerso(x.recompense)}</small></li>`).join('')}</ol>
      </section>
      <section class="bloc marge">
        <h2>Du jour et de la semaine</h2>
        <ul class="perso-jour">
          ${P.jour.map((x, i) => { const v = jourOk ? Math.min(p.jour.progres[i] ?? 0, x.but) : 0; const fait = jourOk && p.jour.faites[i]; return `<li class="${fait ? 'faite' : ''}">${fait ? '✓ ' : ''}${x.id === 'j-victoires' ? `Gagner ${x.but} combats avec lui` : `Marquer ${x.but} points avec lui`} <span class="progres">${jauge([v, x.but])} ${v}/${x.but}</span> <small>${texteRecompensePerso(x.recompense)}</small></li>`; }).join('')}
          ${(() => { const v = semaineOk ? Math.min(p.semaine.progres, P.semaine.but) : 0; const fait = semaineOk && p.semaine.faite; return `<li class="${fait ? 'faite' : ''}">${fait ? '✓ ' : ''}Semaine : gagner ${P.semaine.but} combats avec lui <span class="progres">${jauge([v, P.semaine.but])} ${v}/${P.semaine.but}</span> <small>${texteRecompensePerso(P.semaine.recompense)}</small></li>`; })()}
        </ul>
      </section>
      <section class="bloc marge">
        <h2>Tes buffs</h2>
        <div class="perso-buffs">${REGLES.buffs.tailles.map((t) => `<span class="pb"><b>+${t} %</b> × ${c.buffs[String(t)] ?? 0}</span>`).join('')}</div>
        <p class="note">Un buff améliore une carte de ce pourcentage (endurance, force, récupération), pour toujours, jusqu'à +${String(REGLES.buffs.plafond).replace('.', ',')} % par carte. Ils se gagnent avec les quêtes de ton lutteur et ses nations, ou s'achètent dans la Boutique. Pour en poser un, touche une carte dans la Collection. Ils comptent contre l'ordinateur, jamais en ligne.</p>
      </section>
      <div class="fin-boutons marge"><a class="secondaire lien-bouton" href="#arene">Aller en Carrière</a></div>
    </main>`;
  brancherBlocPhoto();
  brancherStylePerso();
  app.querySelector('[data-nouvelle-action]')?.addEventListener('click', () => ecranNouvelleAction());
  app.querySelector('[data-rejeu-suite]')?.addEventListener('click', () => lancerRejeuPerso());
  app.querySelector('[data-mini-reprendre]')?.addEventListener('click', () => ecranTournoiEnCours());
  app.querySelector('[data-mini-inscrire]')?.addEventListener('click', () => {
    const t = creerMiniSaison(c, nouvelleGraine());
    if (!t || (S.tournoi && !S.tournoi.recompense)) return;
    S.tournoi = t;
    S.paquetTournoi = null;
    sauverTournoi();
    chargementAvantCombat('Le tournoi va commencer…');
    ecranTournoiEnCours();
  });
  app.querySelectorAll<HTMLButtonElement>('[data-rejouer]').forEach((b) => b.addEventListener('click', () => {
    if (commencerRejeu(c, b.dataset.rejouer!)) return;
    sauver(c);
    lancerRejeuPerso();
  }));
  window.scrollTo(0, 0);
}

// Mini-saison du Personnage (1er/12/2026) : après les 12 nations du cycle, 4 tournois avec lui seul,
// inscription gratuite ; les Jeux gagnés, le cycle recommence.
function blocMiniSaison(): string {
  const i = etapeMiniSaison(S.collection);
  if (i === null) return '';
  const enCours = !!S.tournoi && !S.tournoi.recompense;
  const sienne = enCours && S.tournoi!.type === 'individuel' && S.tournoi!.perso === i;
  return `<div class="perso-mini"><h3>Sa mini-saison</h3>
    <ol class="perso-quetes">${ETAPES_MINI.map((e, k) => `<li class="${k < i ? 'faite' : k === i ? 'en-cours' : 'verrouillee'}"><span>${k < i ? '✓' : k + 1}</span> ${echap(e.nom)} <small>${e.participants} lutteurs · ${e.placeMax === 1 ? 'médaille d\'or' : `top ${e.placeMax}`} · ${texteRecompensePerso(e.recompense)}${k === ETAPES_MINI.length - 1 ? ' + cadre « Champion olympique »' : ''}</small></li>`).join('')}</ol>
    ${sienne ? '<button class="principal" data-mini-reprendre>Reprendre le tournoi</button>'
      : enCours ? '<p class="note">Un autre tournoi est en cours : termine-le d\'abord.</p>'
      : `<button class="principal" data-mini-inscrire>${echap(ETAPES_MINI[i].nom)} : s'inscrire (gratuit)</button>`}
    <p class="note">Toujours avec ton lutteur. Après les Jeux, un nouveau cycle commence : sa Carrière repart de la 1re nation.</p></div>`;
}

// Après une fusion : l'action que le personnage débloque, au choix.
function ecranNouvelleAction(choisie: IdAction | null = null, message = '') {
  const c = S.collection;
  const p = c.personnage!;
  app.innerHTML = `
    <main class="sous-menu perso-creation">
      ${enTete('Nouvelle action', `Niveau ${NOM_RARETE[niveauDe(ID_PERSONNAGE)]}`, '#personnage')}
      ${darius('Ton lutteur a grandi ! Choisis l\'action qu\'il apprend. Une action débloquée coûte 1 d\'endurance de moins que d\'habitude, et tu pourras la mettre dans son deck depuis la Collection.', 'vainqueur')}
      <div class="marge">${choixActions(p.nation, choisie ? [choisie] : [], 1, [], [], deblocagesPossibles(p))}</div>
      <p class="erreur marge" role="alert">${echap(message)}</p>
      <div class="fin-boutons marge validation"><button class="principal gros" data-valider ${choisie ? '' : 'disabled'}>Apprendre cette action</button></div>
    </main>`;
  app.querySelectorAll<HTMLButtonElement>('.perso-action[data-action]:not([disabled])').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.action as IdAction;
    ecranNouvelleAction(choisie === a ? null : a);
  }));
  app.querySelector('[data-valider]')?.addEventListener('click', () => {
    const erreur = choisie ? choisirDeblocage(c, choisie) : 'Choisis une action.';
    if (erreur) return ecranNouvelleAction(choisie, erreur);
    sauver(c);
    // Ma photo (étape 3) : Darius propose une nouvelle photo pour ce niveau (sauf s'il reste une action à choisir).
    if (actionsAChoisir(c) > 0 || !proposerPhotoRarete(niveauDe(ID_PERSONNAGE), () => ecranPersonnage())) ecranPersonnage();
  });
  window.scrollTo(0, 0);
}

// Style de la carte Personnage (03/12/2026) : le style Noël posé (offert ou gagné) s'affiche ou se range.
function blocStylePerso(): string {
  const st = S.collection.stylesSerie;
  if (stylePose(st, ID_PERSONNAGE) !== 'noel') return '';
  const actif = styleSerieDe(st, ID_PERSONNAGE) === 'noel';
  return `<section class="bloc marge styles-carte"><h2>Style de la carte</h2>
    <div class="puces"><button class="puce style-noel-puce${actif ? ' actif' : ''}" data-perso-noel="1" aria-pressed="${actif}">❄ Noël</button><button class="puce${actif ? '' : ' actif'}" data-perso-noel="0" aria-pressed="${!actif}">Sans style</button></div>
    <p class="note">Le style Noël est à ta carte pour toujours : tu peux le ranger ou le remettre quand tu veux.</p></section>`;
}
function brancherStylePerso() {
  app.querySelectorAll<HTMLButtonElement>('[data-perso-noel]').forEach((b) => b.addEventListener('click', () => {
    afficherStylePose(S.collection.stylesSerie, ID_PERSONNAGE, b.dataset.persoNoel === '1');
    sauver(S.collection);
    const y = window.scrollY;
    ecranPersonnage();
    window.scrollTo(0, y);
  }));
}
