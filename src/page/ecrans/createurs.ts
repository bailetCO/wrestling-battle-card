// Zone « Challenge ton Créateur » (28/11/2026) : tuile du menu (#challenges). En haut, le champ du code
// créateur (il débloque le créateur, avec un booster épique) ; dessous, un bloc par créateur débloqué,
// avec sa série de 4 défis du mois (voir ../challenges.ts). Cocoach (code COCOACH) est intégré au jeu.

import { REGLES } from '../../moteur';
import { moisUTC } from '../classement';
import { COCOACH_CREATEUR, DEFIS, cadreCreateur, createursDebloques, debloquerCreateur, majChallenges, prochainDefi } from '../challenges';
import { sauver } from '../collection';
import { codeValide, codesCreateursExistants, enregistrerCreateur, lienInstagram, lireCode, lireCreateursActifs, noterSoutien, normaliserCode } from '../createurs';
import { carteJoueur } from './accueil';
import { ecranArene } from './carriere';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, app, echap, enTete, portrait } from './commun';
import { revelerPaquet } from './fin';
import { icone } from './icones';

const R = (d: (typeof DEFIS)[number]) => [
  d.exemplaires ? `${d.exemplaires} exemplaire${d.exemplaires > 1 ? 's' : ''} de sa carte` : '',
  d.boosters ? `${d.boosters} booster` : '', d.rares ? `${d.rares} booster rare` : '', d.epiques ? `${d.epiques} booster${d.epiques > 1 ? 's' : ''} épique${d.epiques > 1 ? 's' : ''}` : '',
].filter(Boolean).join(' + ');

export function blocCodeCreateur(): string {
  return `
    <section class="bloc code-createur">
      <h2>Code créateur</h2>
      <p>Tu suis un créateur de contenu lutte ? Entre son code : tu débloques <b>ses défis</b> et tu reçois <b>un booster épique</b>. Bats-le pour gagner <b>sa carte Champion du Monde</b> !</p>
      <form class="form-code-createur" novalidate>
        <input name="code" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" aria-label="Code créateur">
        <button class="principal" type="submit">Valider</button>
      </form>
      <p class="etat-code note" role="status">Essaie avec le code <b>COCOACH</b> !</p>
    </section>`;
}

// Le bloc d'un créateur : ses 4 défis du mois, faits, en cours ou verrouillés.
// Bouton Instagram du créateur (30/11/2026) : appareil photo dessiné (pas de logo de marque).
const ICONE_INSTA = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';

function blocCreateur(code: string): string {
  const cr = S.collection.createurs.find((x) => x.code === code)!;
  const mois = moisUTC(Date.now());
  const suivant = prochainDefi(S.collection, code, mois);
  const faits = S.collection.challenges.faits[code] ?? 0;
  const insta = lienInstagram(code);
  const lignes = DEFIS.map((d, i) => {
    const etat = i < faits ? 'fait' : i === suivant ? 'en-cours' : 'verrouille';
    return `<li class="defi-ch ${etat}">
      <span class="defi-n">${i < faits ? '✓' : i + 1}</span>
      <div><small>${d.difficulte} · +${d.points} point${d.points > 1 ? 's' : ''}</small><b>${echap(d.titre)}</b>
        <span class="note">${icone('cadeau')} ${i === 0 ? 'Sa carte la 1re fois (sinon 1 exemplaire)' : R(d)}${d.boosters && i === 0 ? ` + ${d.boosters} booster` : ''}${i === DEFIS.length - 1 && !S.collection.classement.cadres.includes(cadreCreateur(code)) ? ' + son cadre « Créateur »' : ''}</span>
        ${i === suivant ? `<button class="principal petit" data-defi="${code}">Relever le défi</button>` : ''}</div></li>`;
  }).join('');
  // Dépliable (28/11/2026) : la flèche cache ou montre les défis ; toujours déplié à l'ouverture.
  return `<details class="bloc createur-ch" open>
      <summary>
        <span class="ch-presentation">${portrait(enregistrerCreateur(cr))}</span>
        <span class="ch-nom"><b>${echap(cr.nom)}</b><small>${faits}/${DEFIS.length} défis ce mois-ci${suivant === null ? ' ✓' : ''}</small></span>
        <button type="button" class="ch-voir" data-voir-carte="${code}" aria-label="Voir la carte de ${echap(cr.nom)}">🃏</button>
        ${insta ? `<a class="ch-insta" href="${insta}" target="_blank" rel="noopener noreferrer" data-insta aria-label="Instagram de ${echap(cr.nom)}" title="Son Instagram">${ICONE_INSTA}</a>` : ''}
        <span class="ch-fleche" aria-hidden="true">▾</span>
      </summary>
      <ol class="defis-ch">${lignes}</ol>
      ${suivant === null ? '<p class="note">✓ Tous ses défis sont relevés ce mois-ci. Nouveaux défis le 1er du mois !</p>' : ''}
    </details>`;
}

export function ecranChallenges(message = '') {
  S.partie = null;
  majChallenges(S.collection, moisUTC(Date.now()));
  const k = S.collection.challenges;
  app.innerHTML = `
    <main class="sous-menu challenges">
      ${enTete('Challenge ton Créateur', 'Relève les défis de tes créateurs de contenu préférés. Nouveaux défis chaque mois !')}
      ${message}
      <section class="bloc"><p>${icone('createur')} Ce mois-ci : <b>${k.points} point${k.points > 1 ? 's' : ''}</b> de challenge. <a class="secondaire lien-bouton" href="#classement">Voir la division Challenge</a></p></section>
      <section class="bloc chasse-createurs" data-chasse><p class="note">Chargement des créateurs…</p></section>
      ${blocCodeCreateur()}
      ${S.collection.createurs.map((x) => blocCreateur(x.code)).join('')}
    </main>`;
  brancherCodeCreateur(app);
  void remplirChasse(app);
  // Petit bouton 🃏 : la carte du créateur en grand (sans plier ni déplier ses défis).
  app.querySelectorAll<HTMLButtonElement>('[data-voir-carte]').forEach((b) => b.addEventListener('click', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const cr = S.collection.createurs.find((x) => x.code === b.dataset.voirCarte);
    if (cr) ouvrirFenetre(`<div class="fenetre-carte">${carteJoueur(enregistrerCreateur(cr))}</div><button class="lien" data-fermer>Fermer</button>`, true);
  }));
  // Le lien Instagram s'ouvre sans plier ni déplier les défis.
  app.querySelectorAll<HTMLAnchorElement>('[data-insta]').forEach((a) => a.addEventListener('click', (ev) => ev.stopPropagation()));
  window.scrollTo(0, 0);
}

// Chasse aux créateurs (30/11/2026, demande de Corentin) : combien de créateurs sont débloqués sur tous
// ceux qui existent (sans dévoiler les codes des autres), et la récompense du mois quand tous leurs
// défis sont relevés.
async function remplirChasse(racine: ParentNode) {
  const bloc = racine.querySelector<HTMLElement>('[data-chasse]');
  if (!bloc) return;
  let existants: string[];
  try { existants = codesCreateursExistants(await lireCreateursActifs()); } catch { bloc.remove(); return; }
  if (!racine.contains(bloc)) return;
  const c = S.collection;
  const n = createursDebloques(c, existants);
  const tousFaits = existants.filter((code) => (c.challenges.faits[code] ?? 0) >= DEFIS.length).length;
  const T = REGLES.challenges.tousLesCreateurs;
  const obtenue = c.challenges.tous === c.challenges.mois && !!c.challenges.mois;
  bloc.innerHTML = `
    <h2>${icone('createur')} Chasse aux créateurs <small>${n} / ${existants.length}</small></h2>
    <p>Créateurs débloqués : <b>${n} sur ${existants.length}</b>.${n < existants.length ? ` Il en reste ${existants.length - n} à trouver : abonne-toi aux comptes des créateurs de lutte, ils partagent leur code !` : ' Tu les as tous trouvés !'}</p>
    <p>Défis de tous les créateurs relevés ce mois-ci : <b>${tousFaits} / ${existants.length}</b>. ${obtenue ? '✓ Récompense du mois reçue.' : `Récompense : ${T.champions} carte Champion du Monde, ${T.epiques} boosters épiques et le cadre « Chasseur de créateurs ».`}</p>`;
}

// En haut du choix du lutteur : la carte du créateur et le défi en cours.
export function blocDefi(code: string): string {
  const cr = S.collection.createurs.find((x) => x.code === code);
  const i = prochainDefi(S.collection, code, moisUTC(Date.now()));
  if (!cr || i === null) return '';
  const d = DEFIS[i];
  return `<section class="bloc defi-createur">
      <div class="fenetre-carte">${carteJoueur(enregistrerCreateur(cr))}</div>
      <p><b>Défi ${i + 1} · ${d.difficulte}</b> : ${echap(d.titre)}.</p>
      <p class="note">Combat classique en 3 périodes, ordinateur ${d.niveau === 'fort' ? 'fort' : 'normal'}, à jouer toi-même. Choisis ton lutteur ci-dessous.</p>
    </section>`;
}

// apres : l'écran affiché après le déblocage (Challenge ton Créateur, ou l'onglet Créateurs de la Collection).
export function brancherCodeCreateur(racine: ParentNode, apres: () => void = () => ecranChallenges()) {
  racine.querySelectorAll<HTMLButtonElement>('[data-defi]').forEach((b) => b.addEventListener('click', () => {
    fermerFenetre();
    S.defiChoisi = b.dataset.defi!;
    ecranArene(false);
  }));
  const form = racine.querySelector<HTMLFormElement>('.form-code-createur');
  if (!form) return;
  const etat = racine.querySelector<HTMLElement>('.etat-code')!;
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    // COCOACHGAME (ancien code d'entrée publié par Corentin, 02/12/2026) : compris comme le code créateur COCOACH.
    const saisi = normaliserCode(form.querySelector<HTMLInputElement>('[name=code]')!.value);
    const code = saisi === 'COCOACHGAME' ? COCOACH_CREATEUR.code : saisi;
    if (!codeValide(code)) { etat.textContent = 'Ce code n\'est pas valide : 3 à 20 lettres ou chiffres.'; return; }
    if (S.collection.createurs.some((x) => x.code === code)) { etat.textContent = 'Tu as déjà débloqué ce créateur : ses défis sont dans « Challenge ton Créateur ».'; return; }
    const bouton = form.querySelector<HTMLButtonElement>('button')!;
    bouton.disabled = true;
    etat.textContent = 'Vérification…';
    try {
      const cr = code === COCOACH_CREATEUR.code ? COCOACH_CREATEUR : await lireCode(code);
      if (!cr) { etat.textContent = 'Code inconnu. Vérifie-le auprès de ton créateur.'; bouton.disabled = false; return; }
      const boosters = debloquerCreateur(S.collection, cr, Math.random);
      if (!boosters) { etat.textContent = 'Tu as déjà débloqué ce créateur.'; bouton.disabled = false; return; }
      sauver(S.collection);
      if (cr !== COCOACH_CREATEUR) void noterSoutien(code, S.collection.idCoach).catch(() => false);
      fermerFenetre();
      revelerPaquet({ titre: `${cr.nom} débloqué : à toi ses défis !`, boosters, ouvert: false }, apres);
    } catch {
      etat.textContent = 'Vérification impossible pour le moment. Vérifie ta connexion internet et réessaie.';
      bouton.disabled = false;
    }
  });
}

export function fenetreCodeCreateur() {
  const f = ouvrirFenetre(`${blocCodeCreateur()}<button class="lien" data-fermer>Fermer</button>`, true);
  brancherCodeCreateur(f);
}
