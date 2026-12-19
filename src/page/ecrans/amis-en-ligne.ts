// Amis en ligne (Corentin, 04/12/2026) : dans Social › Mes amis, à côté du pseudo d'un ami mutuel (chacun dans la
// liste de l'autre), des icônes : ⚔️ combat amical et 🔄 échange de doubles quand il est libre en ligne (🟢),
// 💬 message privé (avec un compte). L'ami reçoit une petite fenêtre « Accepter / Refuser » (jamais pendant un
// combat) et entre dans la salle sans code à taper. Règles : functions/src/amis-regles.ts ; données :
// src/page/amis-en-ligne.ts.

import { boutonReacChat, brancherReacChat, htmlReactionChat, zoneReacChat } from '../reactions';
import { REGLES } from '../../moteur';
import { S, app, echap } from './commun';
import { icone } from './icones';
import { acces, connecter } from './amis';
import { ouvrirEchange } from './club';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { ouvrirFicheJoueur } from './fiche-joueur';
import { nouveauCode } from '../enligne';
import { nouveauCodeTapis } from '../tapis-fil';
import { ouvrirSalleTapisLibre } from './tapis-libre-ligne';
import { sauver } from '../collection';
import { sessionActuelle } from '../firebase';
import { ageChat } from '../clan';
import { joueurLibre } from '../invitations-classe';
import { fonctionVisible } from '../menu';
import { pseudoAffichable } from '../../../functions/src/clans-regles';
import { TAILLE_MESSAGE } from '../../../functions/src/chat-general-regles';
import { actionsAmi, appelsAMontrer, cleAppel, type Appel, type AmiVu } from '../../../functions/src/amis-regles';
import {
  appeler, ecouterAppels, effacerAppel, envoyerMessagePrive, envoyerReactionPrivee, lireAmisVus, lireConversation, lireDerniers, lireMutuels, luJusqua, noterLiens, noterLuPrive,
  retirerLien, signalerMessagePrive,
} from '../amis-en-ligne';

// ---------- Les icônes à côté du pseudo ----------

let minuteurListe = 0;
export const zoneActionsAmi = (idCoach: string) => `<span class="ami-actions" data-ami-actions="${echap(idCoach)}"></span>`;

// Remplit (puis relit toutes les 30 secondes) les icônes de la liste « Mes amis » affichée.
export function brancherAmisEnLigne() {
  clearInterval(minuteurListe);
  const remplir = async () => {
    const zones = [...app.querySelectorAll<HTMLElement>('[data-ami-actions]')];
    if (!zones.length) { clearInterval(minuteurListe); return; }
    if (document.hidden || acces() === 'ailleurs') return;
    let vus: Record<string, AmiVu> = {};
    try { vus = await lireAmisVus(S.collection); } catch { return; }
    // Uids appris : gardés dans ma liste (messages privés même quand l'ami est hors ligne).
    let change = false;
    for (const [id, v] of Object.entries(vus)) { const a = S.collection.amis[id]; if (a && a.uid !== v.uid) { a.uid = v.uid; change = true; } }
    if (change) sauver(S.collection);
    const uids = Object.values(S.collection.amis).map((a) => a.uid).filter((u): u is string => !!u);
    await noterLiens(Object.values(vus).map((v) => v.uid)).catch(() => undefined);
    const mutuels = await lireMutuels(uids).catch(() => new Set<string>());
    const s = sessionActuelle();
    const derniers = s?.compte ? await lireDerniers().catch(() => ({} as Record<string, { de: string; quand: number }>)) : {};
    const maintenant = Date.now();
    for (const z of zones) {
      if (!z.isConnected) continue;
      const id = z.dataset.amiActions!;
      const a = S.collection.amis[id];
      if (!a) continue;
      const vu = vus[id] ?? null;
      const act = actionsAmi(!!a.uid && mutuels.has(a.uid), vu, maintenant, !!s?.compte);
      const d = a.uid ? derniers[a.uid] : undefined;
      const nonLu = !!d && d.de !== s?.uid && d.quand > luJusqua(a.uid!);
      const nom = echap(pseudoAffichable(a.pseudo));
      const ligne = z.closest('li');
      ligne?.querySelector('.ami-statut')?.remove();
      // Refonte 2 (06/12/2026) : pastille d'état et boutons en volume (maquette Social.dc.html) : « Défier » orange,
      // « Transfert » bleu, profil et message en petits boutons ronds ; mêmes conditions qu'avant (actionsAmi).
      if (act.etat !== 'hors-ligne') ligne?.querySelector('.ami-info b')?.insertAdjacentHTML('afterbegin', `<span class="ami-statut ${act.etat === 'occupe' ? 'occupe' : 'libre'}" title="${act.etat === 'occupe' ? 'En combat' : 'En ligne'}" aria-label="${act.etat === 'occupe' ? 'en combat' : 'en ligne'}"></span> `);
      z.innerHTML = [
        act.combat ? `<button class="icone-ami ia-defier" data-ami-combat="${echap(id)}" title="Combat amical" aria-label="Défier ${nom} en combat amical">${icone('combat', 'ia-ico')}Défier</button>` : '',
        act.echange ? `<button class="icone-ami ia-transfert" data-ami-echange="${echap(id)}" title="Échange de doubles" aria-label="Proposer un échange de doubles à ${nom}">${icone('collection', 'ia-ico')}Transfert</button>` : '',
        act.message ? `<button class="icone-ami ia-rond" data-ami-profil="${echap(id)}" title="Voir le profil" aria-label="Voir le profil de ${nom}">${icone('stats', 'ia-ico')}</button>` : '',
        act.message ? `<button class="icone-ami ia-rond${nonLu ? ' non-lu' : ''}" data-ami-message="${echap(id)}" title="Message privé" aria-label="${nonLu ? 'Nouveau message de' : 'Écrire à'} ${nom}">${icone('chat', 'ia-ico')}</button>` : '',
      ].join('');
    }
  };
  app.querySelector('.amis-liste')?.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('.icone-ami');
    if (!b) return;
    if (b.dataset.amiCombat) choisirDefi(b.dataset.amiCombat, b);
    else if (b.dataset.amiEchange) void inviter(b.dataset.amiEchange, 'echange', b);
    else if (b.dataset.amiMessage) ouvrirConversation(b.dataset.amiMessage);
    else if (b.dataset.amiProfil) ouvrirProfilAmi(b.dataset.amiProfil);
  });
  void remplir();
  minuteurListe = window.setInterval(() => void remplir(), REGLES.amisEnLigne.rafraichirS * 1000);
}

// « Défier » (Tapis Libre à deux, étape 3, Corentin, 19/12/2026 : les deux côte à côte) : sur le tapis avec son lutteur, ou aux cartes.
function choisirDefi(idCoach: string, b: HTMLButtonElement) {
  const a = S.collection.amis[idCoach];
  if (!a?.uid) return;
  const T = REGLES.primeTime.tapis.defi;
  const f = ouvrirFenetre(`<div class="defi-choix">
    <h2>${echap(T.titre.replace('{nom}', pseudoAffichable(a.pseudo) || 'ton ami'))}</h2>
    <button class="principal" data-defi="tapis">${echap(T.tapis)}<small>${echap(T.tapisDetail)}</small></button>
    <button class="secondaire" data-defi="cartes">${echap(T.cartes)}<small>${echap(T.cartesDetail)}</small></button>
  </div>`, true);
  f.querySelectorAll<HTMLButtonElement>('[data-defi]').forEach((x) => x.addEventListener('click', () => {
    fermerFenetre();
    void inviter(idCoach, x.dataset.defi === 'tapis' ? 'tapis' : 'combat', b);
  }));
}

async function inviter(idCoach: string, type: 'combat' | 'tapis' | 'echange', b: HTMLButtonElement) {
  const a = S.collection.amis[idCoach];
  if (!a?.uid) return;
  b.disabled = true;
  const code = type === 'tapis' ? nouveauCodeTapis() : nouveauCode();
  const ok = await appeler(a.uid, type === 'tapis' ? 'combat' : type, S.collection.coach ?? '', code).catch(() => false);
  if (!ok) {
    b.disabled = false; b.textContent = '⚠️';
    // Le code de 5 lettres du tapis n'est accepté par le serveur qu'après la publication du soir (règles de la base).
    b.title = type === 'tapis' ? REGLES.primeTime.tapis.defi.pasEncore : 'Invitation impossible : vous devez être amis tous les deux.';
    return;
  }
  clearInterval(minuteurListe);
  if (type === 'tapis') ouvrirSalleTapisLibre(code, 'hote');
  else if (type === 'combat') { S.adversaireInconnu = false; void connecter(code, 'hote', 'collection'); }
  else ouvrirEchange(code);
}

// ---------- La fenêtre d'invitation chez l'ami ----------

const vus = new Set<string>();
let derniers: { tous: Record<string, unknown> | null; maintenant: number; recue: number } | null = null;
let arreter: (() => void) | null = null;

const libre = () => joueurLibre({
  activees: true,
  accesEnLigne: acces() !== 'ailleurs' && fonctionVisible(S.collection, 'amis'),
  enCombat: !!S.partie,
  enSalle: S.mode === 'ligne' || !!S.duel || !!S.echange || !!S.tapisLigne || !!document.querySelector('.tll'),
  enRecherche: !!document.querySelector('.recherche'),
  tuto: S.tuto || !S.collection.tutorielFini,
  dialogue: !!document.querySelector('.scene-dialogue'),
  recompense: !!document.querySelector('.revelation'),
  fenetre: !!document.querySelector('.voile, .voile-jarvis, .voile-dernier, .annonce-evt'),
  chargement: !!document.getElementById('chargement'),
});

// Branché une fois au démarrage : écoute en direct mes appels, vérifie toutes les 2 secondes si je suis libre.
export function surveillerAppelsAmis() {
  const verifier = () => {
    const voulu = acces() !== 'ailleurs' && !!S.collection.coach;
    if (voulu && !arreter) arreter = ecouterAppels((tous, maintenant) => { derniers = { tous, maintenant, recue: Date.now() }; afficher(); });
    if (!voulu && arreter) { arreter(); arreter = null; derniers = null; }
    afficher();
  };
  window.setTimeout(verifier, 6000);
  window.setInterval(verifier, 2000);
}

function afficher() {
  const el = document.querySelector<HTMLElement>('.appel-ami');
  const d = derniers;
  // Occupé : rien, sauf le refus de l'ami que j'attends dans la salle (jamais pendant un combat).
  const ok = libre();
  const l = d ? appelsAMontrer(d.tous, d.maintenant + (Date.now() - d.recue), vus).filter((x) => ok || (x.appel.type === 'refus' && !S.partie)) : [];
  if (!l.length) { el?.remove(); return; }
  const { de, appel } = l[0];
  const cle = cleAppel(de, appel);
  if (el?.dataset.cle === cle) return;
  el?.remove();
  montrer(de, appel, cle);
}

function montrer(de: string, appel: Appel, cle: string) {
  const nom = `<b>${echap(pseudoAffichable(appel.pseudo) || 'Ton ami')}</b>`;
  const surTapis = appel.type === 'combat' && appel.code?.length === 5; // un défi sur le tapis (Tapis Libre à deux)
  const texte = surTapis ? `🤼 ${nom} te défie sur le tapis !`
    : appel.type === 'combat' ? `⚔️ ${nom} te défie en combat amical !`
    : appel.type === 'echange' ? `🔄 ${nom} te propose un échange de doubles !`
    : appel.type === 'message' ? `💬 ${nom} t'a écrit un message.`
    : `${nom} ne peut pas maintenant.`;
  const el = document.createElement('div');
  el.className = 'invit-classe appel-ami';
  el.dataset.cle = cle;
  el.setAttribute('role', 'alert');
  el.innerHTML = `<p>${texte}</p>
    ${appel.type === 'refus' ? '' : `<button class="principal" data-appel-oui>${appel.type === 'message' ? 'Lire' : 'Accepter'}</button>`}
    <button class="invit-fermer" data-appel-non aria-label="${appel.type === 'combat' || appel.type === 'echange' ? 'Refuser' : 'Fermer'}">✕</button>`;
  document.body.appendChild(el);
  const fini = () => { vus.add(cle); el.remove(); void effacerAppel(de); };
  if (appel.type === 'refus') window.setTimeout(fini, 4000);
  el.querySelector('[data-appel-non]')!.addEventListener('click', () => {
    fini();
    if (appel.type === 'combat' || appel.type === 'echange') void appeler(de, 'refus', S.collection.coach ?? '').catch(() => undefined);
  });
  el.querySelector('[data-appel-oui]')?.addEventListener('click', () => {
    fini();
    if (surTapis) ouvrirSalleTapisLibre(appel.code!, 'invite');
    else if (appel.type === 'combat') { S.adversaireInconnu = false; void connecter(appel.code!, 'invite'); }
    else if (appel.type === 'echange') ouvrirEchange(appel.code!);
    else {
      const id = Object.entries(S.collection.amis).find(([, a]) => a.uid === de)?.[0];
      if (id) ouvrirConversation(id); else location.hash = '#social';
    }
  });
}

// ---------- Conversation privée ----------

let minuteurConv = 0;
export function ouvrirConversation(idCoach: string) {
  const a = S.collection.amis[idCoach];
  if (!a?.uid) return;
  const uid = a.uid;
  const nom = echap(pseudoAffichable(a.pseudo));
  const moi = sessionActuelle()?.uid ?? '';
  const f = ouvrirFenetre(`<div class="conv-prive">
    <h2>💬 ${nom}</h2>
    <ol class="messages-clan conv-messages" aria-live="polite"><li class="note">Chargement…</li></ol>
    <form class="form-chat" data-conv-form>
      <label class="visuellement-cache" for="message-prive">Ton message</label>
      <textarea id="message-prive" maxlength="${TAILLE_MESSAGE}" rows="2" placeholder="Écris à ${nom}…"></textarea>
      <button class="principal" type="submit">Envoyer</button>${boutonReacChat()}
    </form>${zoneReacChat(S.collection)}
    <p class="note">Reste respectueux : pas de liens, numéros ni e-mails. Un message gênant ? Touche « Signaler ».</p>
    <p class="erreur etat-conv" role="alert"></p>
    <div class="fin-boutons"><button class="lien danger" data-conv-bloquer>Bloquer et retirer de mes amis</button><button class="secondaire" data-fermer>Fermer</button></div>
  </div>`, true);
  const liste = f.querySelector<HTMLElement>('.conv-messages')!;
  const etat = f.querySelector<HTMLElement>('.etat-conv')!;
  let cle = '';
  const relire = async () => {
    if (!liste.isConnected) { clearInterval(minuteurConv); return; }
    const l = await lireConversation(uid).catch(() => null);
    if (!l) { etat.textContent = 'Pas de connexion : nouvel essai dans quelques secondes.'; return; }
    etat.textContent = '';
    const k = l.map((m) => m.id).join(',');
    if (k === cle) return;
    cle = k;
    liste.innerHTML = l.length ? l.map((m) => `<li class="message-clan ${m.de === moi ? 'moi' : ''}">
        <span class="mc-tete"><strong>${m.de === moi ? 'Moi' : nom}</strong><small>${new Date(m.quand).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></span>
        ${m.reaction ? htmlReactionChat(m.reaction) : `<p>${echap(m.texte)}</p>`}${m.de === moi ? '' : `<span class="mc-liens"><button class="lien" data-conv-signaler="${echap(m.id)}">Signaler</button></span>`}</li>`).join('')
      : `<li class="note">Pas encore de message : dis bonjour à ${nom} !</li>`;
    liste.scrollTop = liste.scrollHeight;
    if (l.length) noterLuPrive(uid, l[l.length - 1].quand);
  };
  brancherReacChat(f, async (reaction) => {
    try { await envoyerReactionPrivee(uid, reaction); await relire(); } catch (e) { etat.textContent = (e as Error).message; }
  });
  f.querySelector<HTMLFormElement>('[data-conv-form]')!.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const champ = f.querySelector('textarea')!;
    const texte = champ.value.trim();
    if (!texte) return;
    const b = f.querySelector<HTMLButtonElement>('[data-conv-form] button')!;
    b.disabled = true;
    try {
      await envoyerMessagePrive(uid, texte, ageChat() === 'oui');
      champ.value = '';
      void appeler(uid, 'message', S.collection.coach ?? '').catch(() => undefined);
      await relire();
    } catch (e) { etat.textContent = (e as Error).message; }
    b.disabled = false;
  });
  liste.addEventListener('click', async (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-conv-signaler]');
    if (!b) return;
    if (!b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Signaler ? Touche encore'; return; }
    b.disabled = true;
    try { await signalerMessagePrive(uid, b.dataset.convSignaler!); b.textContent = 'Signalé à JARVIS'; } catch (e) { etat.textContent = (e as Error).message; }
  });
  const bloquer = f.querySelector<HTMLButtonElement>('[data-conv-bloquer]')!;
  bloquer.addEventListener('click', async () => {
    if (!bloquer.dataset.confirme) { bloquer.dataset.confirme = '1'; bloquer.textContent = 'Bloquer ? Touche encore'; return; }
    delete S.collection.amis[idCoach];
    sauver(S.collection);
    await retirerLien(uid).catch(() => undefined);
    fermerFenetre();
    if (location.hash === '#social') dispatchEvent(new HashChangeEvent('hashchange'));
  });
  clearInterval(minuteurConv);
  void relire();
  minuteurConv = window.setInterval(() => void relire(), 5000);
}

// « Voir le profil » d'un ami mutuel (Corentin, 04/12/2026) : sa fiche (fiche-joueur.ts) et vos combats.
export function ouvrirProfilAmi(idCoach: string) {
  const a = S.collection.amis[idCoach];
  if (!a?.uid) return;
  const nom = echap(pseudoAffichable(a.pseudo));
  const pl = (n: number, m: string) => `${n} ${m}${n > 1 ? 's' : ''}`;
  void ouvrirFicheJoueur(a.uid, pseudoAffichable(a.pseudo), `<p class="note">Contre ${nom} : ${pl(a.victoires, 'victoire')} et ${pl(a.defaites, 'défaite')} pour toi · ${pl(a.echanges, 'transfert')} ensemble.</p>`);
}
