// Écrans des avis et des signalements de bug (bêta).

import { pastilleChat } from '../chat-general';
import { demarrerPastilleChat, ouvrirChatGeneral } from './chat-general';
import { icone } from './icones';
import { CONTACT } from './stats';
import { LUTTEURS } from '../../moteur';
import {
  QUESTIONS, avisEnvoye, avisInvite, compterCombat, construireAvis, contact, envoyer, garderContact, inviterAvis, viderFile,
  type ContexteBug, type Donnees, type Pratique,
  erreurExterieure,
} from '../avis';
import { dernierEnvoi, deposer } from '../firebase';
import { garderPratique } from '../stats';
import type { Partie, RapportCombat } from '../partie';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, app, echap } from './commun';
import { LIMITES_SIGNALEMENT, SUJETS_AMELIORATION, SUJETS_MAX, THEMES_SIGNALEMENT, formatEcran, validerSignalement } from '../../../functions/src/signalements-regles';
import { capturerEcran } from '../capture';
import { boutonBugMasque, envoyerSignalement, masquerBoutonBug } from '../signalement';
import { preparerOriginal } from '../photos-image';
import { versBase64 } from '../photos';
import { VERSION } from '../nouveautes';
import { compteActuel } from '../compte';
import { fenetreCompte } from './compte';
import { choisirPlace, type Rect } from '../place-bouton';
import { chercherProblemes, visageJarvis } from '../support';
import { collerAuBord, estAccueil, estGlisser, garderPlace, noterJarvisDecouvert, placeGardee, TAILLE_BOUTON } from '../bouton-jarvis';
import { ouvrirSupport } from './support';
import { discuterAvecJarvis, nouvelleConversation } from '../jarvis-chat';
import type { LigneChat } from '../../../functions/src/jarvis-chat-regles';
import { REGLES } from '../../moteur';

const envoi = (d: Donnees) => envoyer(deposer, 'avis', d, 'avis');

// ---------- Dernier combat joué (joint aux signalements de bug) ----------

let dernierCombat: RapportCombat | null = null;
const comptees = new WeakSet<object>();

// Appelé à la fin de chaque combat : garde de quoi le rejouer, et compte les combats (invitation à l'avis).
export function noterFinCombat(partie: Partie | null, cle: object | null = partie) {
  if (partie) dernierCombat = partie.rapport();
  if (cle && !comptees.has(cle)) {
    comptees.add(cle);
    compterCombat();
  }
}

function contexte(): ContexteBug {
  return {
    ecranJeu: location.hash.slice(1) || 'menu',
    appareil: navigator.userAgent,
    ecran: `${innerWidth}×${innerHeight}`,
    combat: S.partie ? S.partie.rapport() : dernierCombat,
  };
}

// ---------- Morceaux de formulaire ----------

const cases = (nom: string, choix: string[]) => `<div class="av-cases">${choix.map((c) => `<label class="av-case"><input type="checkbox" name="${nom}" value="${echap(c)}"> ${echap(c)}</label>`).join('')}</div>`;

// E-mail de réponse (Corentin, 02/12/2026) : avec un compte, c'est celui du compte (affiché, non modifiable ;
// le serveur prend de toute façon l'adresse de la connexion) ; sans compte, le champ (15 ans et plus) et un lien
// « Créer mon compte ».
const blocContact = () => {
  const c = contact();
  const compte = compteActuel();
  if (compte?.email) return `<div class="av-contact">
    <p class="note">Réponse envoyée à l'adresse de ton compte : <b>${echap(compte.email)}</b>.<br>Signé de ton pseudo de coach (${echap(S.collection.coach ?? '')}). L'adresse n'est jamais affichée dans le jeu.</p>
  </div>`;
  return `<div class="av-contact">
    <label class="av-case"><input type="checkbox" name="age15" ${c.age15 ? 'checked' : ''}> J'ai 15 ans ou plus</label>
    <label class="av-email" ${c.age15 ? '' : 'hidden'}>${QUESTIONS.email}
      <input type="email" name="email" maxlength="120" autocomplete="email" value="${echap(c.email)}" placeholder="toi@exemple.fr"></label>
    <p class="note">Signé de ton pseudo de coach (${echap(S.collection.coach ?? '')}). L'adresse sert seulement à te répondre, elle n'est jamais affichée dans le jeu.
      <button type="button" class="lien" data-creer-compte>Créer mon compte</button> : on te répondra à son adresse.</p>
  </div>`;
};

function brancherContact(f: HTMLElement) {
  const age = f.querySelector<HTMLInputElement>('[name="age15"]');
  age?.addEventListener('change', () => { f.querySelector<HTMLElement>('.av-email')!.hidden = !age.checked; });
  f.querySelector('[data-creer-compte]')?.addEventListener('click', () => { fermerFenetre(); fenetreCompte(); });
}

const lireContact = (f: HTMLElement) => {
  const compte = compteActuel();
  if (compte?.email) return { age15: contact().age15, email: compte.email };
  return {
    age15: f.querySelector<HTMLInputElement>('[name="age15"]')!.checked,
    email: f.querySelector<HTMLInputElement>('[name="email"]')!.value,
  };
};

async function envoyerEtConclure(f: HTMLElement, d: Donnees | string, merci: string, apres = () => {}) {
  const zone = f.querySelector('.av-etat')!;
  if (typeof d === 'string') { zone.innerHTML = `<p class="erreur">${echap(d)}</p>`; return; }
  const bouton = f.querySelector<HTMLButtonElement>('[data-envoyer]')!;
  bouton.disabled = true;
  zone.innerHTML = '<p class="note">Envoi…</p>';
  const r = await envoi(d);
  if (r === 'refuse') {
    bouton.disabled = false;
    // La vraie raison (28/11/2026) : envoi trop rapproché du précédent, ou refus du serveur.
    const t = await dernierEnvoi('avis').catch(() => null);
    const reste = t ? Math.ceil((t + 61_000 - Date.now()) / 1000) : 0;
    zone.innerHTML = reste > 0
      ? `<p class="erreur">Ton message précédent vient de partir : attends encore ${reste} seconde${reste > 1 ? 's' : ''}, puis réessaie.</p>`
      : `<p class="erreur">Le serveur a refusé l'envoi. Réessaie dans un instant ; si ça continue, écris-nous à ${CONTACT}.</p>`;
    return;
  }
  garderContact(String(d.email ?? ''), d.age15 === true);
  apres();
  ouvrirFenetre(`<h2>Merci !</h2><p>${merci}</p>${r === 'attente' ? '<p class="note">Pas de réseau pour l\'instant : ton message partira tout seul à ta prochaine connexion.</p>' : ''}
    <button class="principal" data-fermer>Retour au jeu</button>`, true);
}

// ---------- Donner son avis ----------

export function fenetreAvis() {
  avisInvite();
  const lutteurs = [...LUTTEURS].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  const f = ouvrirFenetre(`
    <h2>Donner mon avis</h2>
    <p class="note">2 minutes. Toutes les questions sont facultatives, sauf la note.</p>
    <form class="av-form" novalidate>
      <fieldset><legend>${QUESTIONS.note}</legend>
        <div class="av-etoiles">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="note" value="${n}"><span aria-label="${n} sur 5">★</span></label>`).join('')}</div>
      </fieldset>
      <fieldset><legend>${QUESTIONS.prefere.titre}</legend>${cases('prefere', QUESTIONS.prefere.choix)}</fieldset>
      <fieldset><legend>${QUESTIONS.difficile.titre}</legend>${cases('difficile', QUESTIONS.difficile.choix)}
        <label class="av-libre">${QUESTIONS.difficileTexte}<input name="difficileTexte" maxlength="300"></label></fieldset>
      <fieldset><legend>${QUESTIONS.lutteur}</legend>
        <select name="lutteur"><option value="">Non</option>${lutteurs.map((l) => `<option value="${l.id}">${echap(l.nom)}</option>`).join('')}</select>
        <div class="av-sens"><label class="av-case"><input type="radio" name="sens" value="fort"> Trop fort</label><label class="av-case"><input type="radio" name="sens" value="faible"> Trop faible</label></div>
      </fieldset>
      <fieldset><legend>${QUESTIONS.pratique.titre}</legend>
        <div class="av-cases">${Object.entries(QUESTIONS.pratique.choix).map(([k, v]) => `<label class="av-case"><input type="radio" name="pratique" value="${k}"> ${v}</label>`).join('')}</div>
      </fieldset>
      <label class="av-libre">${QUESTIONS.texte}<textarea name="texte" maxlength="500" rows="3"></textarea></label>
      ${blocContact()}
      <div class="av-etat" role="status"></div>
      <button class="principal" type="submit" data-envoyer>Envoyer mon avis</button>
    </form>
    <button class="lien" data-fermer>Annuler</button>`, true);
  brancherContact(f);
  // Étoiles : tout jusqu'à la note choisie s'allume.
  f.querySelectorAll<HTMLInputElement>('[name="note"]').forEach((r) => r.addEventListener('change', () => {
    f.querySelectorAll<HTMLInputElement>('[name="note"]').forEach((x) => x.parentElement!.classList.toggle('allume', Number(x.value) <= Number(r.value)));
  }));
  f.querySelector('form')!.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = (n: string) => f.querySelector<HTMLInputElement>(`[name="${n}"]:checked`)?.value ?? '';
    const coches = (n: string) => [...f.querySelectorAll<HTMLInputElement>(`[name="${n}"]:checked`)].map((x) => x.value);
    const champ = (n: string) => f.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[name="${n}"]`)!.value;
    const d = construireAvis({
      pseudo: S.collection.coach ?? '', ...lireContact(f), note: Number(val('note')),
      prefere: coches('prefere'), difficile: coches('difficile'), difficileTexte: champ('difficileTexte'),
      lutteur: champ('lutteur'), sens: val('sens') as '' | 'fort' | 'faible', pratique: val('pratique') as Pratique | '', texte: champ('texte'),
    });
    if (typeof d !== 'string') garderPratique(val('pratique')); // jointe aux statistiques anonymes
    envoyerEtConclure(f, d, 'Ton avis est bien arrivé. Il nous aide à rendre le jeu meilleur.', avisEnvoye);
  });
}

// ---------- Signaler un problème (02/12/2026 : thème, capture du jeu, capture du téléphone en option) ----------

const imageVers = (b64: string) => `data:image/jpeg;base64,${b64}`;

// Problèmes connus qui ressemblent à ce que tape le joueur (page Support, B) : JARVIS donne la solution avant l'envoi.
export const blocConnus = (texte: string, theme: string) => {
  const l = chercherProblemes(texte, theme, 2);
  return !l.length ? '' : `<div class="sp-connus"><p class="sp-connus-titre">JARVIS connaît peut-être déjà ce problème :</p>${l.map((p) => `
    <details class="sp-connu"><summary><img src="${visageJarvis(p.humeur)}" alt="" width="28" height="28"> ${echap(p.titre)}</summary><p>${echap(p.solution)}</p></details>`).join('')}</div>`;
};

// `capture` : l'écran photographié par le jeu juste avant (bouton 🐞), en base64 ; null si la capture a échoué.
// `options.theme` : thème déjà choisi (page Support) ; `options.idee` : proposer une idée (pas de capture exigée) ;
// `options.depuisSupport` : ouvert depuis la page Support (pas de capture automatique : celle du téléphone est demandée).
export function fenetreBug(description = '', capture: string | null = null, options: { theme?: string; idee?: boolean; depuisSupport?: boolean } = {}) {
  let capture2 = '';
  const idee = options.idee === true;
  const themeChoisi = idee ? 'idee' : options.theme ?? '';
  const sansCapture = idee
    ? '<p class="note">Une capture n\'est pas obligatoire, mais tu peux en ajouter une.</p>'
    : options.depuisSupport
      ? '<p class="note">Si tu peux, ajoute une capture d\'écran du problème (prise avec ton téléphone) : elle aide à le voir. Ce n\'est pas obligatoire.</p>'
      : '<p class="note">La capture automatique n\'a pas marché. Tu peux ajouter ta capture d\'écran si tu veux (facultatif).</p>';
  const f = ouvrirFenetre(`
    <h2>${idee ? 'Proposer une idée' : 'Signaler un problème'}</h2>
    <form class="av-form" novalidate>
      <label class="av-libre" ${idee ? 'hidden' : ''}>Thème
        <select name="theme"><option value="">Choisis…</option>${THEMES_SIGNALEMENT.filter((t) => idee || t.id !== 'idee').map((t) => `<option value="${t.id}" ${t.id === themeChoisi ? 'selected' : ''}>${echap(t.nom)}</option>`).join('')}</select></label>
      <label class="av-libre">${idee ? 'Ton idée pour le jeu' : 'Que s\'est-il passé ? Qu\'est-ce que tu faisais juste avant ?'}
        <textarea name="texte" maxlength="${LIMITES_SIGNALEMENT.texteMax}" rows="4" placeholder="${idee ? 'Exemple : un mode entraînement à deux sur le même téléphone.' : 'Exemple : il y a un 1 sur le bouton Modes, mais rien dans la fenêtre.'}">${echap(description)}</textarea></label>
      <div class="sg-connus-zone">${idee || options.depuisSupport ? '' : blocConnus(description, themeChoisi)}</div>
      <fieldset class="sg-sujets"><legend>Ce que tu aimerais voir s'améliorer (facultatif, jusqu'à ${SUJETS_MAX})</legend>
        <div class="av-cases">${SUJETS_AMELIORATION.map((t) => `<label class="av-case"><input type="checkbox" name="sujet" value="${t.id}"> ${echap(t.nom)}</label>`).join('')}</div></fieldset>
      <div class="sg-captures">
        ${capture ? `<figure><img src="${imageVers(capture)}" alt="Capture du jeu"><figcaption>Capture du jeu</figcaption></figure>` : sansCapture}
        <figure class="sg-capture2" hidden><img alt="Ta capture d'écran"><figcaption>Ta capture</figcaption></figure>
      </div>
      <label class="secondaire lien-bouton sg-choisir">Ajouter une capture d'écran (facultatif)<input type="file" accept="image/*" name="capture2" hidden></label>
      <p class="note">Seulement une capture d'écran du jeu (pas de photo). Le jeu joint la version, le type de téléphone, la taille de l'écran, l'écran où tu étais et ton dernier combat. Rien d'autre.</p>
      ${blocContact()}
      <div class="av-etat" role="status"></div>
      <button class="principal" type="submit" data-envoyer>Envoyer le signalement</button>
    </form>
    <button class="lien" data-fermer>Annuler</button>`, true);
  brancherContact(f);
  const etat = f.querySelector<HTMLElement>('.av-etat')!;
  // Problèmes connus : mis à jour quand le joueur change de thème ou écrit (B).
  if (!idee && !options.depuisSupport) { // depuis la page Support : les problèmes connus ont déjà été montrés
    const zone = f.querySelector<HTMLElement>('.sg-connus-zone')!;
    const majConnus = () => { zone.innerHTML = blocConnus(f.querySelector<HTMLTextAreaElement>('[name="texte"]')!.value, f.querySelector<HTMLSelectElement>('[name="theme"]')!.value); };
    let attente = 0;
    f.querySelector('[name="texte"]')!.addEventListener('input', () => { clearTimeout(attente); attente = window.setTimeout(majConnus, 400); });
    f.querySelector('[name="theme"]')!.addEventListener('change', majConnus);
  }
  // Au plus SUJETS_MAX sujets : les autres cases se grisent.
  const sujets = [...f.querySelectorAll<HTMLInputElement>('[name="sujet"]')];
  sujets.forEach((c) => c.addEventListener('change', () => {
    const n = sujets.filter((x) => x.checked).length;
    sujets.forEach((x) => { x.disabled = !x.checked && n >= SUJETS_MAX; });
  }));
  const champ = f.querySelector<HTMLInputElement>('[name="capture2"]')!;
  champ.addEventListener('change', async () => {
    const fichier = champ.files?.[0];
    champ.value = '';
    if (!fichier) return;
    etat.textContent = 'Préparation…';
    const dims = await createImageBitmap(fichier).then((i) => { const d = { l: i.width, h: i.height }; i.close(); return d; }).catch(() => null);
    if (!dims || !formatEcran(dims.l, dims.h)) { etat.textContent = 'Ce n\'est pas une capture d\'écran de téléphone : choisis une capture du jeu.'; return; }
    const img = await preparerOriginal(fichier);
    if (typeof img === 'string') { etat.textContent = img; return; }
    capture2 = versBase64(img.octets);
    const fig = f.querySelector<HTMLElement>('.sg-capture2')!;
    fig.querySelector('img')!.src = imageVers(capture2);
    fig.hidden = false;
    etat.textContent = '';
  });
  f.querySelector('form')!.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const c = lireContact(f);
    const x = contexte();
    const demande = {
      theme: f.querySelector<HTMLSelectElement>('[name="theme"]')!.value, texte: f.querySelector<HTMLTextAreaElement>('[name="texte"]')!.value,
      pseudo: S.collection.coach ?? '', age15: c.age15, email: c.email, version: VERSION, ecranJeu: x.ecranJeu, appareil: x.appareil, ecran: x.ecran,
      combat: x.combat ? JSON.stringify(x.combat) : '', capture: capture ?? '', capture2,
      sujets: [...f.querySelectorAll<HTMLInputElement>('[name="sujet"]:checked')].map((i) => i.value),
    };
    const v = validerSignalement(demande);
    if (typeof v === 'string') { etat.textContent = v; return; }
    garderContact(c.email, c.age15);
    const bouton = f.querySelector<HTMLButtonElement>('[data-envoyer]')!;
    bouton.disabled = true; etat.textContent = 'Envoi…';
    const erreur = await envoyerSignalement(demande);
    if (erreur) { etat.textContent = erreur; bouton.disabled = false; return; }
    f.querySelector('form')!.outerHTML = `<p class="av-merci">${idee ? 'Ton idée est bien arrivée. Merci !' : 'Ton signalement est bien arrivé. Merci de nous aider à corriger le jeu !'}</p>
      <p class="note">Tu peux suivre ${idee ? 'ton idée' : 'ton signalement'} dans la page Support, « Mes signalements ».</p>
      <a class="secondaire lien-bouton" href="#support" data-fermer>Aller à la page Support</a>`;
  });
}

// Fenêtre JARVIS (Corentin, 02/12/2026) : ouverte par le bouton rond, par-dessus l'écran où était le joueur.
// La photo de l'écran n'est prise que si le joueur signale un problème (signalement akbKfKrI, 05/12/2026 : la
// prendre à chaque appui bloquait l'écran 2 à 4 s sur iPhone) ; la fenêtre est fermée avant, l'écran dessous est photographié.
export async function photoPuisSignalement(description = '') {
  fermerFenetre();
  fenetreBug(description, await capturerEcran());
}

export function fenetreJarvis() {
  noterJarvisDecouvert();
  const f = ouvrirFenetre(`
    <div class="fj-tete"><img src="${visageJarvis('sourire')}" alt="JARVIS" width="56" height="56">
      <p class="sp-bulle">Oui, coach ? Que puis-je faire pour toi&nbsp;?</p></div>
    <div class="fj-choix">
      <button class="principal" data-fj="probleme">${icone('signaler')} Signaler un problème sur cet écran</button>
      <button class="secondaire" data-fj="discuter">${icone('question')} Discuter avec JARVIS</button>
      <button class="secondaire" data-fj="chat">${icone('chat')} Chat général${pastilleChat() ? ` <span class="pastille-chat">${pastilleChat() > 9 ? '9+' : pastilleChat()}</span>` : ''}</button>
      <button class="secondaire" data-fj="question">${icone('question')} J'ai une question sur le jeu</button>
      <button class="secondaire" data-fj="idee">${icone('idee')} Proposer une idée</button>
      <button class="secondaire" data-fj="mes">${icone('signalements')} Mes signalements</button>
    </div>
    <button class="lien" data-fermer>Fermer</button>`, true);
  f.querySelectorAll<HTMLButtonElement>('[data-fj]').forEach((b) => b.addEventListener('click', () => {
    const choix = b.dataset.fj;
    fermerFenetre();
    if (choix === 'probleme') void photoPuisSignalement();
    else if (choix === 'idee') fenetreBug('', null, { idee: true });
    else if (choix === 'discuter') fenetreDiscussion();
    else if (choix === 'chat') ouvrirChatGeneral();
    else ouvrirSupport(choix === 'mes' ? 'mes' : 'question');
  }));
}

// ---------- Discuter avec JARVIS (04/12/2026, choix de Corentin) ----------
// Conversation d'aide avec Claude (fonction serveur « jarvisChat ») : JARVIS pose ses questions, propose les
// solutions connues, et tient un résumé du problème. « Envoyer comme signalement » ouvre le formulaire habituel
// avec ce résumé (et la capture de l'écran). Seulement avec un compte ; la conversation n'est pas gardée.
export function fenetreDiscussion() {
  const J = REGLES.jarvisChat;
  if (!compteActuel()?.email) {
    const f = ouvrirFenetre(`
      <div class="fj-tete"><img src="${visageJarvis('serieux')}" alt="JARVIS" width="56" height="56">
        <p class="sp-bulle">Pour discuter avec moi, il te faut un compte, coach. C'est gratuit, et ta collection est gardée en ligne.</p></div>
      <div class="fj-choix">
        <button class="principal" data-creer-compte>Créer mon compte</button>
        <button class="secondaire" data-signaler>Signaler sans discuter</button>
      </div>
      <button class="lien" data-fermer>Fermer</button>`, true);
    f.querySelector('[data-creer-compte]')!.addEventListener('click', () => { fermerFenetre(); fenetreCompte(); });
    f.querySelector('[data-signaler]')!.addEventListener('click', () => void photoPuisSignalement());
    return;
  }
  const id = nouvelleConversation();
  const ecran = (location.hash.slice(1) || 'menu').replace(/[^a-z0-9-]/g, '').slice(0, 30);
  const lignes: LigneChat[] = [];
  let resume = '';
  let attente = false;
  const f = ouvrirFenetre(`
    <div class="jc">
      <div class="fj-tete"><img src="${visageJarvis('sourire')}" alt="JARVIS" width="56" height="56">
        <p class="sp-bulle">Je t'écoute, coach. Dis-moi ce qui se passe dans le jeu, je vais t'aider à y voir clair.</p></div>
      <ol class="jc-fil" aria-live="polite"></ol>
      <form class="jc-form">
        <textarea name="message" rows="2" maxlength="${J.longueurMessage}" placeholder="Exemple : mon booster ne s'ouvre pas dans la boutique." aria-label="Ton message à JARVIS"></textarea>
        <button class="principal" type="submit" data-envoyer>Envoyer</button>
      </form>
      <p class="jc-etat note" role="status"></p>
      <button class="secondaire" data-signaler disabled>Envoyer comme signalement</button>
      <p class="note">Tes messages partent chez Anthropic (Claude), qui fait parler JARVIS ; ils ne sont pas gardés. N'écris rien de personnel (nom, adresse, école, mot de passe…).</p>
    </div>
    <button class="lien" data-fermer>Fermer</button>`, true);
  const fil = f.querySelector<HTMLOListElement>('.jc-fil')!;
  const champ = f.querySelector<HTMLTextAreaElement>('[name="message"]')!;
  const bouton = f.querySelector<HTMLButtonElement>('[data-envoyer]')!;
  const etat = f.querySelector<HTMLElement>('.jc-etat')!;
  const signaler = f.querySelector<HTMLButtonElement>('[data-signaler]')!;
  const afficher = () => {
    fil.innerHTML = lignes.map((l) => `<li class="jc-${l.qui}">${echap(l.texte)}</li>`).join('') + (attente ? '<li class="jc-jarvis jc-ecrit">JARVIS écrit…</li>' : '');
    fil.lastElementChild?.scrollIntoView({ block: 'nearest' });
  };
  signaler.addEventListener('click', () => {
    void photoPuisSignalement(resume ? `Résumé de JARVIS : ${resume}` : lignes.filter((l) => l.qui === 'joueur').map((l) => l.texte).join(' / ').slice(0, 900));
  });
  f.querySelector('form')!.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const texte = champ.value.trim();
    if (!texte || attente) return;
    lignes.push({ qui: 'joueur', texte });
    champ.value = '';
    attente = true; bouton.disabled = true; etat.textContent = '';
    afficher();
    const r = await discuterAvecJarvis(id, lignes, ecran, VERSION);
    attente = false; bouton.disabled = false;
    if (typeof r === 'string') {
      lignes.pop(); // le message n'a pas été lu : on le rend au joueur
      champ.value = texte;
      etat.textContent = r;
      afficher();
      return;
    }
    lignes.push({ qui: 'jarvis', texte: r.reponse });
    if (r.resume) resume = r.resume;
    signaler.disabled = !resume && lignes.length < 2;
    signaler.classList.toggle('principal', r.pret);
    signaler.classList.toggle('secondaire', !r.pret);
    etat.textContent = r.messages <= 0
      ? 'C\'est le dernier message de cette conversation : envoie le signalement si besoin.'
      : r.messages <= 2 ? `Encore ${r.messages} message${r.messages > 1 ? 's' : ''} dans cette conversation.` : '';
    if (r.messages <= 0) { champ.disabled = true; bouton.disabled = true; }
    afficher();
  });
  champ.focus();
}

// Bouton JARVIS sur chaque écran (ex-bouton 🐞, 02/12/2026) : photographie l'écran affiché, puis ouvre JARVIS.
// Sur l'accueil, il se déplace en le faisant glisser (place gardée) ; ailleurs, il se place tout seul.
let glisse = false;
export function installerBoutonBug() {
  if (document.querySelector('.bouton-bug')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'bouton-bug';
  b.setAttribute('aria-label', 'JARVIS : aide, questions et signaler un problème');
  b.innerHTML = `<img src="${visageJarvis('sourire')}" alt="" draggable="false">`;
  b.hidden = boutonBugMasque();
  let depart: { x: number; y: number; gx: number; gy: number; id: number } | null = null;
  let vientDeGlisser = false;
  b.addEventListener('pointerdown', (ev) => {
    if (!estAccueil(location.hash)) return;
    const r = b.getBoundingClientRect();
    depart = { x: ev.clientX, y: ev.clientY, gx: r.left, gy: r.top, id: ev.pointerId };
    b.setPointerCapture?.(ev.pointerId); // le doigt reste « attrapé » même s'il quitte vite le rond
  });
  b.addEventListener('pointermove', (ev) => {
    if (!depart || ev.pointerId !== depart.id) return;
    const dx = ev.clientX - depart.x, dy = ev.clientY - depart.y;
    if (!glisse && !estGlisser(dx, dy)) return;
    if (!glisse) { glisse = true; b.classList.add('glisse'); }
    const x = Math.min(Math.max(depart.gx + dx, 0), innerWidth - TAILLE_BOUTON), y = Math.min(Math.max(depart.gy + dy, 0), innerHeight - TAILLE_BOUTON);
    Object.assign(b.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' });
  });
  const lacher = () => {
    if (glisse) {
      const r = b.getBoundingClientRect();
      const p = collerAuBord({ x: r.left, y: r.top }, innerWidth, innerHeight);
      garderPlace(p, innerWidth, innerHeight);
      Object.assign(b.style, { left: `${p.x}px`, top: `${p.y}px` });
      b.classList.remove('glisse');
      vientDeGlisser = true; // le « click » qui suit le lâcher n'ouvre pas JARVIS
      setTimeout(() => { vientDeGlisser = false; }, 0);
    }
    glisse = false; depart = null;
  };
  b.addEventListener('pointerup', lacher);
  b.addEventListener('pointercancel', lacher);
  b.addEventListener('click', () => {
    if (vientDeGlisser) return;
    fenetreJarvis(); // tout de suite : la photo de l'écran attend un éventuel signalement
  });
  document.body.append(b);
  surveillerPlace(b);
  demarrerPastilleChat(); // nouveaux messages du chat général : pastille sur ce badge rond (04/12/2026)
}

// Place du bouton 🐞 (Corentin, 02/12/2026) : à chaque changement d'écran, il se pose dans la première place
// libre (sans bouton, texte ni image dessous) parmi quelques emplacements au bord de l'écran.
const OBSTACLES = 'button, a, input, select, textarea, label, [role="button"], [data-action], img, svg, canvas, h1, h2, h3, p, li, span, b, strong, small, .carte, [class*="tuile"], [class*="rond"], [class*="badge"]';
function placerBouton(b: HTMLElement) {
  if (b.hidden || glisse) return;
  // Accueil : la place choisie par le joueur, s'il a déjà déplacé le bouton.
  const gardee = estAccueil(location.hash) ? placeGardee(innerWidth, innerHeight) : null;
  if (gardee) { Object.assign(b.style, { left: `${gardee.x}px`, top: `${gardee.y}px`, right: 'auto', bottom: 'auto' }); return; }
  const L = innerWidth, H = innerHeight, t = 34;
  const bas = Math.max(0, H - 104 - t - 8);
  // Préférence : l'ancienne place (bas gauche), le bas droit, puis les bords en remontant (tous les 4 %).
  // Audit visuel du 04/12/2026 : hors accueil, plus de place sur les bords (il se posait sur les textes) : coin
  // bas droit, juste au-dessus des onglets, ou bas gauche s'il y a un bouton dessous ; la page garde une marge en bas.
  const cands: Rect[] = estAccueil(location.hash) ? [{ x: 8, y: bas, w: t, h: t }, { x: L - t - 8, y: bas, w: t, h: t }]
    : [{ x: L - t - 8, y: bas, w: t, h: t }, { x: 8, y: bas, w: t, h: t }];
  if (estAccueil(location.hash)) for (let p = 0.84; p >= 0.12; p -= 0.04) {
    const y = Math.round(H * p);
    if (y + t < bas) cands.push({ x: 4, y, w: t, h: t }, { x: L - t - 4, y, w: t, h: t });
  }
  const obstacles: Rect[] = [];
  for (const e of document.querySelectorAll<HTMLElement>(OBSTACLES)) {
    if (e === b || b.contains(e)) continue;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > H || r.right < 0 || r.left > L) continue;
    if (r.width * r.height > L * H * 0.4) continue; // fonds et grands conteneurs : pas des obstacles
    obstacles.push({ x: r.left, y: r.top, w: r.width, h: r.height });
  }
  const c = cands[choisirPlace(cands, obstacles)];
  Object.assign(b.style, { left: `${c.x}px`, top: `${c.y}px`, right: 'auto', bottom: 'auto' });
}
function surveillerPlace(b: HTMLElement) {
  let attente = 0;
  const plus_tard = () => { clearTimeout(attente); attente = window.setTimeout(() => placerBouton(b), 300); };
  addEventListener('hashchange', plus_tard);
  addEventListener('resize', plus_tard);
  new MutationObserver((l) => { if (l.some((m) => m.target !== b && !b.contains(m.target as Node))) plus_tard(); })
    .observe(document.body, { childList: true, subtree: true });
  plus_tard();
}
export function afficherBoutonBug(oui: boolean) {
  masquerBoutonBug(!oui);
  const b = document.querySelector<HTMLElement>('.bouton-bug');
  if (b) { b.hidden = !oui; if (oui) placerBouton(b); }
}

// ---------- Invitation dans le menu (une fois, après le 5e combat) ----------

export const bandeauAvis = () => !inviterAvis() ? '' : `
  <section class="bloc av-invitation" aria-label="Donner ton avis">
    <p><b>Ton avis compte !</b> Tu as joué plusieurs combats : 2 minutes pour nous dire ce que tu en penses ?</p>
    <div class="sv-boutons"><button class="principal" data-avis-oui>Donner mon avis</button><button class="secondaire" data-avis-non>Plus tard</button></div>
  </section>`;

export function brancherAvis() {
  app.querySelector('[data-avis-oui]')?.addEventListener('click', () => { app.querySelector('.av-invitation')?.remove(); fenetreAvis(); });
  app.querySelector('[data-avis-non]')?.addEventListener('click', () => { avisInvite(); app.querySelector('.av-invitation')?.remove(); });
  app.querySelector('[data-donner-avis]')?.addEventListener('click', () => fenetreAvis());
  app.querySelector('[data-signaler]')?.addEventListener('click', async () => fenetreBug('', await capturerEcran()));
}

// ---------- Démarrage : envois en attente, page qui plante ----------

let erreurMontree = false;

export function demarrerAvis() {
  viderFile(deposer).catch(() => {});
  const surErreur = (message: string) => {
    if (erreurMontree) return;
    erreurMontree = true;
    const f = ouvrirFenetre(`<h2>Oups, un problème</h2>
      <p>Le jeu a rencontré une erreur. Tu peux nous envoyer un rapport pour qu'on la corrige, puis recharger le jeu (ta collection est gardée).</p>
      <button class="principal" data-rapport>Envoyer un rapport</button>
      <button class="secondaire" data-recharger>Recharger le jeu</button>
      <button class="lien" data-fermer>Continuer quand même</button>`, true);
    f.querySelector('[data-rapport]')!.addEventListener('click', async () => { fermerFenetre(); fenetreBug(`Erreur du jeu : ${message.slice(0, 300)}\n\nCe que je faisais : `, await capturerEcran()); });
    f.querySelector('[data-recharger]')!.addEventListener('click', () => location.reload());
  };
  window.addEventListener('error', (ev) => {
    const message = String(ev.error?.message ?? ev.message);
    if (ev.error && !erreurExterieure(message, ev.filename ?? '')) surErreur(message);
  });
}

