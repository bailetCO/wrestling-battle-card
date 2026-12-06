import { noterClan } from '../stats-joueur';
// Écrans des clans (étape C1, 29/11/2026) : section « Clan » de Social (créer, chercher, demander,
// rejoindre par lien), section « Mon clan » de Mon Club une fois membre (inviter), et écran du clan (#clan) avec ses onglets Chat, Clan et Interclub
// (Chat : étape C2, Interclub : étape C3). La logique et le réseau : ../clan.ts.

import { boutonReacChat, brancherReacChat, htmlReactionChat, zoneReacChat } from '../reactions';
import { sansReactionsPassees } from '../../../functions/src/reactions-regles';
import { annoncerPole } from './annonces-d1-pole';
import { lireFichesPole, type FicheLue } from '../entrainement-pole-en-ligne';
import { classerPole, plafondDe, queteFermeePour, texteQuetePole, texteRecompensePole } from '../entrainement-pole';
import { MEDAILLES_PLAFOND, PALIERS_PUISSANCE, coffreClan, palierPuissance, puissanceClan } from '../../../functions/src/puissance-clan';
import { ENTRAINEMENT_POLE, STAGE_POLE, niveauCarte, trouverLutteur, type DefLutteur } from '../../moteur';
import { NOM_RARETE } from '../carte';
import {
  actionClan, chercherClans, conditionClan, lienClan, lireDemandes, lireLienClan, lireMonClan, maDemande, monUid, oublierLienClan,
  profilClan, type ClanLu,
} from '../clan';
import { MAX_MEMBRES, TAILLE_MESSAGE, nbMembres, peutGerer, peutSupprimer, roleAffiche, verifierMessage, verifierNom, type Membre, type MessageClan } from '../../../functions/src/clans-regles';
import { ageChat, chatMasque, declarerAgeChat, lireMessages, masquerChat } from '../clan';
import { accord } from '../stats';
import { ouvrirEchange } from './club';
import { nbExemplaires, sauver } from '../collection';
import { carteDemandable, piecesDuDon } from '../dons-pole';
import { verifierPortefeuille } from './portefeuille';
import { fenetreChoixCarte, type OngletChoix } from './choix-carte-pole';
import { nouveauCode } from '../enligne';
import { ID_PERSONNAGE, defDepuisFiche } from '../personnage';
import { S, app, echap, enTete } from './commun';
import { icone } from './icones';
import { vitrine } from './vitrine';
import { brancherInterclub, chargerPhotosMembres, corpsInterclub, vignetteMembre } from './interclub';
import { corpsInfosClan } from './clan-infos';
import { partagerSysteme } from '../recaler';

// Le portrait d'un membre : l'illustration de la commune d'origine de son lutteur, avec son nom.
function lutteurDe(m: Membre): DefLutteur | null {
  const d = defDepuisFiche(m.perso, ID_PERSONNAGE, Number((m.perso as { gr?: unknown } | null)?.gr) || 1);
  if (!d) return null;
  const s = trouverLutteur(String((m.perso as { s: string }).s));
  return { ...d, id: s.id, nom: d.nom };
}

const MESSAGE_CONDITION = {
  compte: '<p>Pour entrer dans un pôle, connecte-toi à ton compte : ton pôle te suivra sur tous tes appareils.</p><a class="principal lien-bouton" href="#profil">Me connecter</a>',
  personnage: '<p>Pour entrer dans un pôle, crée d\'abord ton lutteur : c\'est lui qui te représente auprès des autres membres.</p><a class="principal lien-bouton" href="#personnage">Créer mon lutteur</a>',
};

// ---------- Section « Clan » de Social ----------

export const blocClanSocial = () => '<section class="bloc clan-social" data-clan-social><h2>Pôle Espoir</h2><p class="note">Chargement…</p></section>';

export async function remplirClanSocial(racine: ParentNode, message = '') {
  const bloc = racine.querySelector<HTMLElement>('[data-clan-social]');
  if (!bloc) return;
  const cond = conditionClan(S.collection);
  if (cond) { bloc.innerHTML = `<h2>Pôle Espoir</h2>${MESSAGE_CONDITION[cond]}`; return; }
  let mien: ClanLu | null = null;
  try { mien = await lireMonClan(); } catch { bloc.innerHTML = '<h2>Pôle Espoir</h2><p class="note">Pas de connexion : réessaie plus tard.</p>'; return; }
  if (!racine.contains(bloc)) return;
  // Déjà dans un clan : la section disparaît de Social, le clan s'ouvre depuis Mon Club (Corentin, 30/11/2026).
  if (mien && !S.collection.stats?.clan) { noterClan(S.collection); sauver(S.collection); } // badge « Clan » (0.93.0)
  if (mien) { bloc.remove(); return; }
  oublierCodeClan(); // sans clan : le code d'un ancien clan ne sert plus
  const lien = lireLienClan();
  bloc.innerHTML = `<h2>Pôle Espoir</h2>
    ${message}
    <p>Comme dans la vraie lutte, un Pôle Espoir regroupe les lutteurs de plusieurs clubs (jusqu'à ${MAX_MEMBRES} coachs) et sélectionne les meilleurs pour représenter la région au Championnat par équipe. On y discute et on échange aussi ses cartes.</p>
    ${lien ? `<div class="bloc-lien-clan"><p>Tu as reçu une invitation dans un pôle.</p><button class="principal" data-rejoindre-code="${lien}">Rejoindre ce pôle</button></div>` : ''}
    <div data-invitations-pole></div>
    <form class="form-clan" data-chercher-clan>
      <label for="cherche-clan">Rejoindre un pôle : cherche son nom</label>
      <div class="ligne-form"><input id="cherche-clan" maxlength="20" autocomplete="off" placeholder="Nom du pôle"><button class="secondaire" type="submit">Chercher</button></div>
    </form>
    <div class="resultats-clans" aria-live="polite"></div>
    <form class="form-clan" data-creer-clan>
      <label for="nom-clan">Ou crée le tien (tu en seras le Coach)</label>
      <div class="ligne-form"><input id="nom-clan" maxlength="20" autocomplete="off" placeholder="Nom du pôle"><button class="principal" type="submit">Créer</button></div>
    </form>
    <p class="erreur etat-clan" role="alert"></p>`;
  const etat = bloc.querySelector<HTMLElement>('.etat-clan')!;
  const occupe = async (f: () => Promise<void>) => {
    bloc.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try { await f(); } catch (e) { etat.textContent = (e as Error).message; bloc.querySelectorAll('button').forEach((b) => { b.disabled = false; }); }
  };
  bloc.querySelector('[data-rejoindre-code]')?.addEventListener('click', (ev) => occupe(async () => {
    await actionClan('rejoindre', { code: (ev.currentTarget as HTMLElement).dataset.rejoindreCode, profil: profilClan(S.collection) });
    oublierLienClan();
    location.hash = '#clan';
  }));
  // Invitations reçues d'un membre de pôle (depuis la liste des inscrits d'un tournoi, 03/12/2026).
  void (async () => {
    const zone = bloc.querySelector<HTMLElement>('[data-invitations-pole]');
    let invitations: { id: string; nom: string; de: string }[] = [];
    try { invitations = ((await actionClan('mesInvitations')).invitations ?? []) as typeof invitations; } catch { return; }
    if (!zone || !invitations.length) return;
    zone.innerHTML = `<div class="bloc-lien-clan"><p>Invitation${invitations.length > 1 ? 's' : ''} dans un pôle :</p><ul class="liste-clans">${invitations.map((x) => `<li><span><b>${echap(x.nom)}</b> <small>de ${echap(x.de)}</small></span><span><button class="principal petit-bouton" data-accepter-inv="${echap(x.id)}">Accepter</button> <button class="secondaire petit-bouton" data-refuser-inv="${echap(x.id)}">Refuser</button></span></li>`).join('')}</ul></div>`;
    zone.querySelectorAll<HTMLButtonElement>('[data-accepter-inv]').forEach((b) => b.addEventListener('click', () => occupe(async () => {
      await actionClan('accepterInvitation', { id: b.dataset.accepterInv, profil: profilClan(S.collection) });
      location.hash = '#clan';
    })));
    zone.querySelectorAll<HTMLButtonElement>('[data-refuser-inv]').forEach((b) => b.addEventListener('click', () => occupe(async () => {
      await actionClan('refuserInvitation', { id: b.dataset.refuserInv });
      await remplirClanSocial(racine);
    })));
  })();
  bloc.querySelector('[data-creer-clan]')!.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const nom = bloc.querySelector<HTMLInputElement>('#nom-clan')!.value;
    const pb = verifierNom(nom);
    if (pb) { etat.textContent = pb; return; }
    void occupe(async () => {
      await actionClan('creer', { nom, profil: profilClan(S.collection) });
      location.hash = '#clan';
    });
  });
  bloc.querySelector('[data-chercher-clan]')!.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const zone = bloc.querySelector<HTMLElement>('.resultats-clans')!;
    zone.innerHTML = '<p class="note">Recherche…</p>';
    void (async () => {
      try {
        const clans = await chercherClans(bloc.querySelector<HTMLInputElement>('#cherche-clan')!.value);
        const demandes = await Promise.all(clans.map((c) => maDemande(c.id).catch(() => false)));
        zone.innerHTML = clans.length ? `<ul class="liste-clans">${clans.map((c, i) => `<li>
          <span><strong>${echap(c.nom)}</strong><small>${nbMembres(c)}/${MAX_MEMBRES} membres</small></span>
          ${demandes[i] ? `<button class="secondaire petit-bouton" data-annuler-demande="${c.id}">Demande envoyée (annuler)</button>`
            : nbMembres(c) >= MAX_MEMBRES ? '<button class="secondaire petit-bouton" disabled>Complet</button>'
            : `<button class="principal petit-bouton" data-demander="${c.id}">Demander à entrer</button>`}
          </li>`).join('')}</ul>` : '<p class="note">Aucun pôle trouvé (tape au moins 2 lettres du début du nom).</p>';
        zone.querySelectorAll<HTMLButtonElement>('[data-demander]').forEach((b) => b.addEventListener('click', () => occupe(async () => {
          await actionClan('demander', { id: b.dataset.demander, profil: profilClan(S.collection) });
          await remplirClanSocial(racine, '<p class="succes">Demande envoyée : le Coach ou un adjoint du pôle va te répondre.</p>');
        })));
        zone.querySelectorAll<HTMLButtonElement>('[data-annuler-demande]').forEach((b) => b.addEventListener('click', () => occupe(async () => {
          await actionClan('annulerDemande', { id: b.dataset.annulerDemande });
          await remplirClanSocial(racine, '<p class="succes">Demande annulée.</p>');
        })));
      } catch (e) { zone.innerHTML = `<p class="erreur">${echap((e as Error).message)}</p>`; }
    })();
  });
}

// ---------- Section « Mon clan » de Mon Club (30/11/2026) ----------
// Une fois un clan rejoint ou créé, on y accède depuis Mon Club, au-dessus du niveau du club.

export const blocClanClub = () => '<section class="bloc clan-social" data-clan-club hidden></section>';

export async function remplirClanClub(racine: ParentNode) {
  const bloc = racine.querySelector<HTMLElement>('[data-clan-club]');
  if (!bloc) return;
  if (conditionClan(S.collection)) { bloc.remove(); return; }
  let mien: ClanLu | null = null;
  try { mien = await lireMonClan(); } catch { bloc.remove(); return; }
  if (!racine.contains(bloc)) return;
  if (!mien) { bloc.remove(); return; }
  bloc.innerHTML = `<h2>Mon Pôle Espoir <small>${nbMembres(mien)}/${MAX_MEMBRES}</small></h2>
    <p>Tu fais partie du pôle <strong>${echap(mien.nom)}</strong>.</p>
    <p>Puissance du pôle : <b>${puissanceClan(mien.membres).toLocaleString('fr-FR')}</b>${palierPuissance(puissanceClan(mien.membres)) ? ` · palier ${palierPuissance(puissanceClan(mien.membres))}` : ''}</p>
    ${jaugePaliers(puissanceClan(mien.membres))}
    <div class="deck-boutons"><a class="principal lien-bouton" href="#clan">Accéder à mon pôle</a><button class="secondaire" data-inviter-clan>Inviter dans mon pôle</button></div>
    <p class="note etat-clan" role="status"></p>`;
  bloc.hidden = false;
  brancherInviterClan(bloc);
}

// Le code d'invitation de mon clan (audit S1, 30/11/2026) : il n'est plus dans les données du clan
// (lisibles par tous), le serveur le donne aux seuls membres. Demandé dès l'affichage (le partage doit
// suivre l'appui sans attendre le réseau), gardé en mémoire ; oublié quand il change.
let codeEnCache: Promise<string> | null = null;
export function oublierCodeClan() { codeEnCache = null; }
function codeClan(): Promise<string> {
  codeEnCache ??= actionClan('monCode').then((r) => String((r as { code?: unknown }).code ?? '')).catch((e) => { codeEnCache = null; throw e; });
  return codeEnCache;
}

function brancherInviterClan(racine: ParentNode) {
  const boutons = racine.querySelectorAll<HTMLButtonElement>('[data-inviter-clan]');
  const affiche = racine.querySelector<HTMLElement>('[data-code-clan]');
  if (!boutons.length && !affiche) return;
  let code = '';
  codeClan().then((c) => { code = c; if (affiche) affiche.textContent = c; })
    .catch(() => { if (affiche) affiche.textContent = '—'; boutons.forEach((b) => { b.disabled = true; }); });
  boutons.forEach((b) => b.addEventListener('click', async () => {
    if (!code) return;
    const lien = lienClan(code);
    const texte = 'Rejoins mon pôle dans Wrestling Battle Card !';
    const etat = racine.querySelector('.etat-clan');
    if ('share' in navigator) {
      try { await partagerSysteme({ title: 'Wrestling Battle Card', text: texte, url: lien }); return; } catch { /* fermé : on copie */ }
    }
    try { await navigator.clipboard.writeText(`${texte} ${lien}`); if (etat) etat.textContent = 'Lien copié : colle-le dans un message.'; } catch { if (etat) etat.textContent = `Ton lien : ${lien}`; }
  }));
}

// ---------- Écran du clan (#clan) ----------

type Onglet = 'chat' | 'clan' | 'interclub' | 'infos';
let onglet: Onglet = 'clan';
// Ouvre le pôle sur l'onglet Championnat (bouton « En ligne » du tournoi par équipe, 04/12/2026).
export function ouvrirChampionnat() { onglet = 'interclub'; }
const ONGLETS: { id: Onglet; nom: string }[] = [{ id: 'chat', nom: 'Chat' }, { id: 'clan', nom: 'Pôle Espoir' }, { id: 'interclub', nom: 'Championnat' }, { id: 'infos', nom: 'Infos' }];
const ORDRE_ROLE = { coach: 0, adjoint: 1, membre: 2 };

export async function ecranClan(message = '') {
  S.partie = null;
  const cond = conditionClan(S.collection);
  let retour = '#social'; // membre d'un clan : retour vers Mon Club, d'où il s'ouvre (30/11/2026)
  const cadre = (corps: string, sous = '') => {
    app.innerHTML = `<main class="sous-menu ecran-clan">${enTete('Pôle Espoir', sous, retour)}${message}${corps}</main>`;
  };
  if (cond) return cadre(vitrine({
    titre: 'Pôle Espoir',
    phrase: cond === 'compte' ? 'Pour entrer dans un pôle, connecte-toi à ton compte : ton pôle te suivra sur tous tes appareils.' : 'Pour entrer dans un pôle, crée d\'abord ton lutteur : c\'est lui qui te représente auprès des autres membres.',
    apercu: [['chat', 'Le chat du pôle'], ['combat-amis', 'Interclub'], ['classement', 'Classement des pôles']],
    bouton: cond === 'compte' ? { href: '#profil', texte: 'Me connecter' } : { href: '#personnage', texte: 'Créer mon lutteur' },
  }));
  cadre('<p class="note marge">Chargement du pôle…</p>');
  let c: ClanLu | null; let uid: string;
  try { [c, uid] = await Promise.all([lireMonClan(), monUid()]); } catch { return cadre('<p class="note marge">Pas de connexion : réessaie plus tard.</p>'); }
  if (c) retour = '#club';
  if (location.hash !== '#clan') return;
  if (!c) {
    cadre(`<section class="bloc marge">${blocClanSocial()}</section>`);
    return remplirClanSocial(app);
  }
  const clan = c;
  const gere = peutGerer(clan, uid);
  const coach = clan.membres[uid]?.role === 'coach';
  const maintenant = Date.now();
  const membres = Object.entries(clan.membres).sort(([, a], [, b]) => ORDRE_ROLE[a.role] - ORDRE_ROLE[b.role] || a.depuis - b.depuis);
  const demandes = gere ? await lireDemandes(clan.id).catch(() => []) : [];
  if (location.hash !== '#clan') return;
  const lignes = membres.map(([u, m]) => {
    const l = lutteurDe(m);
    const actions = u === uid ? '' : [
      coach && m.role !== 'coach' ? `<button class="lien" data-promouvoir="${u}" data-adjoint="${m.role === 'adjoint' ? '0' : '1'}">${m.role === 'adjoint' ? 'Retirer adjoint' : 'Nommer adjoint'}</button>` : '',
      (coach && m.role !== 'coach') || (gere && m.role === 'membre') ? `<button class="lien danger" data-exclure="${u}">Exclure</button>` : '',
    ].join('');
    return `<li class="membre-clan">
      ${l ? vignetteMembre(u, l, niveauCarte(l, Number((m.perso as { gr?: unknown } | null)?.gr) || 1)) : '<span class="vignette"></span>'}
      <span class="mc-infos"><strong>${echap(m.pseudo)}${u === uid ? ' (toi)' : ''}</strong><small class="role-${m.role}">${roleAffiche(m, maintenant)}</small>
        <small>${l ? `${echap(l.origine)} · ${NOM_RARETE[niveauCarte(l, Number((m.perso as { gr?: unknown } | null)?.gr) || 1)]}` : ''}</small></span>
      ${actions ? `<span class="mc-actions">${actions}</span>` : ''}
    </li>`;
  }).join('');
  const corpsClan = `
    ${gere && demandes.length ? `<section class="bloc marge"><h2>Demandes <small>${demandes.length}</small></h2><ul class="liste-clans">${demandes.map((d) => `<li>
      <span><strong>${echap(d.pseudo)}</strong><small>veut entrer dans le pôle</small></span>
      <span class="mc-actions"><button class="principal petit-bouton" data-accepter-dem="${d.uid}">Accepter</button><button class="secondaire petit-bouton" data-refuser-dem="${d.uid}">Refuser</button></span>
    </li>`).join('')}</ul></section>` : ''}
    <section class="bloc marge entrainement-pole" data-entrainement-pole><p class="note">Chargement de l'entraînement…</p></section>
    ${blocPuissance(clan)}
    <section class="bloc marge">
      <h2>Membres <small>${nbMembres(clan)}/${MAX_MEMBRES}</small></h2>
      <p class="note">Coach : le créateur · Coach adjoint : nommé par le Coach · Élève : membre depuis plus d'un jour · Stagiaire : nouveau.</p>
      <ul class="membres-clan">${lignes}</ul>
    </section>
    <section class="bloc marge">
      <h2>Lien d'invitation</h2>
      <p class="note">Celui qui ouvre ce lien entre directement dans le pôle (avec un compte et son lutteur créé).</p>
      <p class="code-grand" data-code-clan>…</p>
      <div class="deck-boutons"><button class="principal" data-inviter-clan>Inviter dans mon pôle</button>${gere ? '<button class="secondaire" data-changer-code>Changer le lien</button>' : ''}</div>
      <p class="note etat-clan" role="status"></p>
    </section>
    <div class="deck-boutons marge"><button class="lien danger" data-quitter-clan>Quitter le pôle</button></div>`;
  cadre(`
    <p class="nom-clan marge"><strong>${echap(clan.nom)}</strong> · ${roleAffiche(clan.membres[uid], maintenant)}</p>
    <nav class="onglets-classement onglets-clan marge" role="tablist">${ONGLETS.map((o) => `<button class="${onglet === o.id ? 'actif' : ''}" role="tab" aria-selected="${onglet === o.id}" data-onglet-clan="${o.id}">${o.nom}</button>`).join('')}</nav>
    ${onglet === 'clan' ? corpsClan
      : onglet === 'chat' ? '<section class="bloc marge chat-clan" data-chat><p class="note">Chargement du chat…</p></section>'
      : onglet === 'infos' ? corpsInfosClan()
      : corpsInterclub(clan, uid)}`, `${nbMembres(clan)} membre${nbMembres(clan) > 1 ? 's' : ''}`);
  app.querySelectorAll<HTMLButtonElement>('[data-onglet-clan]').forEach((b) => b.addEventListener('click', () => { onglet = b.dataset.ongletClan as Onglet; void ecranClan(); }));
  if (onglet === 'chat') demarrerChat(clan, uid);
  if (onglet === 'interclub') brancherInterclub(clan, uid, (m) => void ecranClan(m));
  brancherInviterClan(app);
  chargerPhotosMembres(app);
  if (onglet === 'clan') { void remplirEntrainementPole(clan.id, uid); annoncerPole(true); }
  const agir = (b: HTMLButtonElement, action: string, donnees: Record<string, unknown>, apres = '') => {
    b.disabled = true;
    actionClan(action, donnees).then(() => ecranClan(apres)).catch((e) => ecranClan(`<p class="alerte marge">${echap((e as Error).message)}</p>`));
  };
  // Deux appuis pour ce qui ne se défait pas (exclure, quitter).
  const confirmer = (b: HTMLButtonElement, texte: string) => { if (b.dataset.confirme) return true; b.dataset.confirme = '1'; b.textContent = texte; return false; };
  app.querySelectorAll<HTMLButtonElement>('[data-accepter-dem]').forEach((b) => b.addEventListener('click', () => agir(b, 'accepter', { id: clan.id, uid: b.dataset.accepterDem }, '<p class="succes marge">Nouveau membre accepté !</p>')));
  app.querySelectorAll<HTMLButtonElement>('[data-refuser-dem]').forEach((b) => b.addEventListener('click', () => agir(b, 'refuser', { id: clan.id, uid: b.dataset.refuserDem })));
  app.querySelectorAll<HTMLButtonElement>('[data-promouvoir]').forEach((b) => b.addEventListener('click', () => agir(b, 'promouvoir', { uid: b.dataset.promouvoir, adjoint: b.dataset.adjoint === '1' })));
  app.querySelectorAll<HTMLButtonElement>('[data-exclure]').forEach((b) => b.addEventListener('click', () => { if (confirmer(b, 'Exclure ? Touche encore')) agir(b, 'exclure', { uid: b.dataset.exclure }); }));
  app.querySelector<HTMLButtonElement>('[data-changer-code]')?.addEventListener('click', (ev) => { oublierCodeClan(); agir(ev.currentTarget as HTMLButtonElement, 'changerCode', {}, '<p class="succes marge">Nouveau lien : l\'ancien ne marche plus.</p>'); });
  app.querySelector<HTMLButtonElement>('[data-quitter-clan]')?.addEventListener('click', (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    if (!confirmer(b, coach ? 'Quitter ? Le rôle de Coach passera à un autre membre. Touche encore' : 'Quitter le pôle ? Touche encore')) return;
    b.disabled = true;
    actionClan('quitter').then(() => { oublierCodeClan(); location.hash = '#social'; }).catch((e) => ecranClan(`<p class="alerte marge">${echap((e as Error).message)}</p>`));
  });
  // Pseudo ou lutteur changés depuis l'entrée dans le clan : la fiche du membre est mise à jour.
  const p = profilClan(S.collection);
  const moi = clan.membres[uid];
  if (moi && p.perso && (moi.pseudo !== p.pseudo || JSON.stringify(moi.perso) !== JSON.stringify(p.perso) || (moi.medailles ?? 0) !== p.medailles)) void actionClan('profil', { profil: p }).catch(() => undefined); // médailles : puissance du clan (1er/12/2026)
}

// Entraînement du jour et Stage de la semaine (étape 6, 04/12/2026) : la quête, ma progression, le classement
// (5 premiers et moi), le temps restant et les récompenses. Règles : src/page/entrainement-pole.ts.
async function remplirEntrainementPole(clan: string, uid: string) {
  const zone = app.querySelector<HTMLElement>('[data-entrainement-pole]');
  if (!zone) return;
  const f = await lireFichesPole(clan).catch(() => null);
  if (!document.body.contains(zone)) return;
  if (!f) { zone.innerHTML = '<p class="note">Entraînement indisponible sans connexion.</p>'; return; }
  const reste = (fin: number) => { const m = Math.max(0, Math.round((fin - Date.now()) / 60000)); const j = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
    return j ? `${j} j ${h} h` : h ? `${h} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
  const carte = (x: FicheLue, journee: boolean) => {
    const cfg = journee ? ENTRAINEMENT_POLE : STAGE_POLE;
    const lignes = classerPole(x.points, x.q.but);
    const mien = x.points[uid]?.p ?? 0;
    const max = plafondDe(x.q, journee);
    const pct = Math.min(100, Math.round((mien / x.q.but) * 100));
    const top = lignes.slice(0, 5);
    const moi = lignes.find((l) => l.uid === uid);
    if (moi && moi.place > 5) top.push(moi);
    return `<article class="ep-quete ${journee ? 'ep-jour' : 'ep-semaine'}">
      <h3>${journee ? 'Entraînement du jour' : echap(x.q.nom ?? 'Stage de la semaine')} <small>⏱ ${reste(x.q.fin)}</small></h3>
      <p class="ep-texte">${echap(texteQuetePole(x.q))}</p>
      ${(() => { const f = queteFermeePour(S.collection, x.q.quete); return f ? `<p class="note ep-fermee">${icone('cadenas')} ${echap(f)}</p>` : ''; })()}
      <div class="ep-jauge ${mien >= x.q.but ? 'fini' : ''}" role="meter" aria-label="Ma progression" aria-valuemin="0" aria-valuemax="${x.q.but}" aria-valuenow="${mien}"><i style="width:${pct}%"></i><b>${mien}/${x.q.but}${mien > x.q.but ? ` (bonus, max ${max})` : ''}</b></div>
      ${top.length ? `<ol class="ep-classement">${top.map((l) => `<li class="${l.uid === uid ? 'moi' : ''} ${l.fini ? 'fini' : ''}"><span>${l.place <= 3 && l.fini ? ['🥇', '🥈', '🥉'][l.place - 1] : `${l.place}.`}</span><strong>${echap(l.pseudo)}</strong><small>${l.p}</small></li>`).join('')}</ol>`
        : '<p class="note">Personne n\'a encore commencé : sois le premier !</p>'}
      <p class="note">Quête finie : ${texteRecompensePole(cfg.tous)}. Podium : 🥇 ${texteRecompensePole(cfg.podium[1])} · 🥈 ${texteRecompensePole(cfg.podium[2])} · 🥉 ${texteRecompensePole(cfg.podium[3])}. On peut continuer jusqu'à ${max} pour monter au classement.</p>
    </article>`;
  };
  zone.innerHTML = `<h2>Entraînement du pôle</h2>${carte(f.jour, true)}${carte(f.semaine, false)}`;
}

// Jauge de puissance découpée par palier (1er/12/2026, demande de Corentin) : une part égale par palier
// (sinon les premiers paliers seraient écrasés à gauche), remplie selon l'avancée dans ce palier ;
// sous chaque part : le seuil et le bonus en guerre qu'il débloque.
export function jaugePaliers(p: number): string {
  let avant = 0;
  const parts = PALIERS_PUISSANCE.map((x) => {
    const rempli = Math.max(0, Math.min(1, (p - avant) / (x.puissance - avant)));
    avant = x.puissance;
    const atteint = p >= x.puissance;
    return `<div class="jp-part${atteint ? ' atteint' : ''}"><div class="jp-barre"><i style="width:${Math.round(rempli * 100)}%"></i></div>
      <small>${x.puissance >= 1000 ? `${x.puissance / 1000} k` : x.puissance}<br>+${x.bonusGuerre} %</small></div>`;
  }).join('');
  return `<div class="jauge-paliers" role="meter" aria-label="Puissance du pôle" aria-valuemin="0" aria-valuemax="${PALIERS_PUISSANCE[PALIERS_PUISSANCE.length - 1].puissance}" aria-valuenow="${p}">${parts}</div>`;
}

// Puissance du clan (1er/12/2026, choix de Corentin) : somme des médailles de club des membres (chacune
// plafonnée à celles du niveau 50) ; paliers : coffre chaque semaine et bonus en guerre de clan.
function blocPuissance(clan: { membres: Record<string, { medailles?: number }> }): string {
  const p = puissanceClan(clan.membres);
  const n = palierPuissance(p);
  const suivant = PALIERS_PUISSANCE[n];
  const max = PALIERS_PUISSANCE[PALIERS_PUISSANCE.length - 1].puissance;
  const coffre = coffreClan(p);
  const texteCoffre = (x: (typeof PALIERS_PUISSANCE)[number]) => [`${x.pieces} pièces`, x.rares ? `${x.rares} booster rare` : '', x.epiques ? `${x.epiques} booster épique` : ''].filter(Boolean).join(' + ');
  return `<section class="bloc marge clan-puissance">
    <h2>Puissance du pôle <small>${p.toLocaleString('fr-FR')} / ${max.toLocaleString('fr-FR')}</small></h2>
    ${jaugePaliers(p)}
    <p>${n ? `<b>Palier ${n}</b> : coffre de ${texteCoffre(coffre!)} pour chaque membre chaque semaine, et <b>+${coffre!.bonusGuerre} %</b> pour vos lutteurs en Championnat par équipe.` : 'Aucun palier atteint pour l\'instant.'}</p>
    ${suivant ? `<p class="note">Palier ${n + 1} à ${suivant.puissance.toLocaleString('fr-FR')} : coffre de ${texteCoffre(suivant)}, +${suivant.bonusGuerre} % en Championnat par équipe.</p>` : ''}
    <p class="note">La puissance additionne les médailles de club de chaque membre (jusqu'au niveau 50 de son club, ${MEDAILLES_PLAFOND.toLocaleString('fr-FR')} médailles au plus). Le coffre arrive avec les récompenses du Championnat par équipe, le dimanche midi.</p>
  </section>`;
}

// ---------- Onglet Chat (étape C2, 29/11/2026) ----------
// Réservé aux 15 ans et plus (déclaré une fois sur ce téléphone), masquable. Messages relus toutes les
// 5 secondes tant que l'onglet est ouvert ; le champ de saisie n'est jamais effacé par la relecture.

let minuteurChat = 0;

function demarrerChat(clan: ClanLu, uid: string) {
  clearInterval(minuteurChat);
  const zone = app.querySelector<HTMLElement>('[data-chat]');
  if (!zone) return;
  // L'accord des statistiques dit déjà « 15 ans ou plus » : inutile de redemander.
  if (ageChat() === null && accord().age15) declarerAgeChat(true);
  const age = ageChat();
  if (age === null) {
    zone.innerHTML = `<h2>Chat du pôle</h2><p>Le chat est réservé aux joueurs de <strong>15 ans ou plus</strong>. As-tu 15 ans ou plus ?</p>
      <div class="deck-boutons"><button class="principal" data-age="oui">Oui, j'ai 15 ans ou plus</button><button class="secondaire" data-age="non">Non</button></div>`;
    zone.querySelectorAll<HTMLButtonElement>('[data-age]').forEach((b) => b.addEventListener('click', () => { declarerAgeChat(b.dataset.age === 'oui'); demarrerChat(clan, uid); }));
    return;
  }
  if (age === 'non') { zone.innerHTML = '<h2>Chat du pôle</h2><p>Le chat est réservé aux joueurs de 15 ans ou plus. Tu profites de tout le reste du pôle : membres, Championnat par équipe.</p>'; return; }
  if (chatMasque()) {
    zone.innerHTML = '<h2>Chat du pôle</h2><p class="note">Tu as masqué le chat.</p><button class="secondaire" data-afficher-chat>Afficher le chat</button>';
    zone.querySelector('[data-afficher-chat]')!.addEventListener('click', () => { masquerChat(false); demarrerChat(clan, uid); });
    return;
  }
  zone.innerHTML = `<h2>Chat du pôle</h2>
    <p class="note">Sois respectueux. Les liens, réseaux sociaux et numéros de téléphone ne sont pas permis. Touche « Signaler » sous un message qui pose problème.</p>
    <ol class="messages-clan" aria-live="polite"></ol>
    <form class="form-chat" data-form-chat>
      <label class="visuellement-cache" for="message-clan">Ton message</label>
      <textarea id="message-clan" maxlength="${TAILLE_MESSAGE}" rows="2" placeholder="Écris à ton pôle…"></textarea>
      <button class="principal" type="submit">Envoyer</button>${boutonReacChat()}
    </form>${zoneReacChat(S.collection)}
    <p class="erreur etat-chat" role="alert"></p>
    <div class="deck-boutons choix-pole"><button class="principal" data-choisir="demande">🃏 Demander une carte</button><button class="secondaire" data-choisir="echange">🔄 Échanger un double</button></div>
    <button class="lien" data-masquer-chat>Masquer le chat</button>`;
  const liste = zone.querySelector<HTMLElement>('.messages-clan')!;
  const etat = zone.querySelector<HTMLElement>('.etat-chat')!;
  const heure = (q: number) => new Date(q).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  let dernier = '';
  const relire = async () => {
    if (location.hash !== '#clan' || onglet !== 'chat' || !document.body.contains(liste)) { clearInterval(minuteurChat); return; }
    if (document.hidden) return;
    let msgs;
    try { msgs = sansReactionsPassees(await lireMessages(clan.id), Date.now()); } catch { etat.textContent = 'Pas de connexion au chat : nouvel essai dans quelques secondes.'; return; }
    const cle = msgs.map((m) => `${m.id}:${m.recus ?? ''}`).join(',');
    if (cle === dernier) return;
    dernier = cle;
    const enBas = liste.scrollHeight - liste.scrollTop - liste.clientHeight < 40;
    liste.innerHTML = msgs.length ? msgs.map((m) => {
      const moi = m.uid === uid;
      const carte = m.type === 'transfert' && m.carte ? (() => { try { return trouverLutteur(m.carte); } catch { return null; } })() : null;
      if (m.type === 'demande') return messageDemande(m, moi);
      return `<li class="message-clan ${moi ? 'moi' : ''} ${m.type === 'transfert' ? 'transfert' : ''}">
        <span class="mc-tete"><strong>${echap(m.pseudo)}</strong><small>${heure(m.quand)}</small></span>
        ${m.type === 'transfert'
          ? `<p>propose un double : <strong>${echap(carte?.nom ?? m.carte ?? '')}</strong>${carte ? ` (${NOM_RARETE[carte.rarete].toLowerCase()})` : ''}.</p>${moi ? `<button class="secondaire petit-bouton" data-salle="${echap(m.code ?? '')}">Retourner dans la salle</button>` : `<button class="principal petit-bouton" data-salle="${echap(m.code ?? '')}">Je prends : ouvrir le transfert</button>`}`
          : m.reaction ? htmlReactionChat(m.reaction) : `<p>${echap(m.texte)}</p>`}
        <span class="mc-liens">${moi ? '' : `<button class="lien" data-signaler="${m.id}">Signaler</button>`}${peutSupprimer(clan, uid, m) ? `<button class="lien danger" data-supprimer-msg="${m.id}">Supprimer</button>` : ''}</span>
      </li>`;
    }).join('') : '<li class="note">Aucun message pour l\'instant : lance la discussion !</li>';
    if (enBas || !liste.dataset.vu) { liste.scrollTop = liste.scrollHeight; liste.dataset.vu = '1'; }
    liste.querySelectorAll<HTMLButtonElement>('[data-salle]').forEach((b) => b.addEventListener('click', () => { clearInterval(minuteurChat); ouvrirEchange(b.dataset.salle!); }));
    liste.querySelectorAll<HTMLButtonElement>('[data-donner]').forEach((b) => b.addEventListener('click', () => {
      const carte = b.dataset.carte!;
      if (nbExemplaires(S.collection, carte) < 2) { etat.textContent = 'Tu n\'as plus de double de cette carte.'; return; }
      if (!b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Donner ton double ? Touche encore'; return; }
      b.disabled = true;
      actionClan('donnerCarte', { message: b.dataset.donner })
        .then((r) => {
          S.collection.exemplaires[carte] = nbExemplaires(S.collection, carte) - 1;
          sauver(S.collection);
          etat.innerHTML = `<span class="ok">Merci pour ton don ! JARVIS t'offre ${Number(r.pieces) || 0} pièces.</span>`;
          void verifierPortefeuille(true);
          dernier = ''; return relire();
        })
        .catch((e) => { etat.textContent = (e as Error).message; b.disabled = false; b.textContent = 'Donner'; });
    }));
    liste.querySelectorAll<HTMLButtonElement>('[data-signaler]').forEach((b) => b.addEventListener('click', () => {
      if (!b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Signaler ? Touche encore'; return; }
      b.disabled = true;
      actionClan('signaler', { message: b.dataset.signaler }).then(() => { b.textContent = 'Signalé, merci'; }).catch((e) => { etat.textContent = (e as Error).message; });
    }));
    liste.querySelectorAll<HTMLButtonElement>('[data-supprimer-msg]').forEach((b) => b.addEventListener('click', () => {
      if (!b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Supprimer ? Touche encore'; return; }
      b.disabled = true;
      actionClan('supprimerMessage', { message: b.dataset.supprimerMsg }).then(() => { dernier = ''; return relire(); }).catch((e) => { etat.textContent = (e as Error).message; });
    }));
  };
  brancherReacChat(zone, (reaction) => actionClan('message', { type: 'reaction', reaction, age15: true })
    .then(() => { etat.textContent = ''; dernier = ''; return relire(); })
    .catch((e) => { etat.textContent = (e as Error).message; }));
  zone.querySelector('[data-form-chat]')!.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const champ = zone.querySelector<HTMLTextAreaElement>('#message-clan')!;
    const v = verifierMessage(champ.value);
    if (typeof v === 'string') { etat.textContent = v; return; }
    const bouton = zone.querySelector<HTMLButtonElement>('[data-form-chat] button')!;
    bouton.disabled = true;
    actionClan('message', { texte: v.texte, age15: true })
      .then(() => { champ.value = ''; etat.textContent = ''; dernier = ''; return relire(); })
      .catch((e) => { etat.textContent = (e as Error).message; })
      .finally(() => { bouton.disabled = false; });
  });
  // Demander une carte ou proposer un double : fenêtre « Choisir ta carte » (choix-carte-pole.ts).
  const actions = {
    demander: (carte: string) => actionClan('demanderCarte', { carte, age15: true })
      .then(() => { etat.innerHTML = '<span class="ok">Demande envoyée au pôle !</span>'; dernier = ''; return relire(); }),
    // Le message part avec le code d'une salle de transfert, que j'ouvre aussitôt.
    proposer: (carte: string) => { const code = nouveauCode(); return actionClan('message', { type: 'transfert', carte, code, age15: true }).then(() => { clearInterval(minuteurChat); ouvrirEchange(code); }); },
  };
  zone.querySelectorAll<HTMLButtonElement>('[data-choisir]').forEach((b) => b.addEventListener('click', () => fenetreChoixCarte(b.dataset.choisir as OngletChoix, actions)));
  zone.querySelector('[data-masquer-chat]')!.addEventListener('click', () => { masquerChat(true); demarrerChat(clan, uid); });
  void relire();
  minuteurChat = window.setInterval(() => void relire(), 5000);
}

// ---------- Demandes de cartes (étape 5, 04/12/2026) ----------
// Une demande dans le chat : la carte, la jauge des exemplaires reçus, et « Donner » pour les autres membres
// qui en ont un double.
function messageDemande(m: MessageClan & { id: string }, moi: boolean): string {
  const l = carteDemandable(m.carte);
  const voulu = m.voulu ?? 1, recus = Math.min(m.recus ?? 0, voulu);
  const fini = recus >= voulu || Date.now() >= (m.fin ?? 0);
  const doubles = l ? nbExemplaires(S.collection, l.id) - 1 : 0;
  const action = moi || fini || !l ? ''
    : doubles > 0
      ? `<button class="principal petit-bouton" data-donner="${echap(m.id)}" data-carte="${echap(l.id)}">Donner (+${piecesDuDon(l.rarete)} pièces)</button>`
      : '<p class="note">Tu n\'as pas de double de cette carte.</p>';
  const heureMsg = new Date(m.quand).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `<li class="message-clan demande-carte ${moi ? 'moi' : ''}">
    <span class="mc-tete"><strong>${echap(m.pseudo)}</strong><small>${heureMsg}</small></span>
    <p>demande une carte : <strong>${echap(l?.nom ?? m.carte ?? '')}</strong>${l ? ` (${NOM_RARETE[l.rarete].toLowerCase()})` : ''}.</p>
    <div class="jauge-don" role="img" aria-label="${recus} sur ${voulu} reçues"><span style="width:${Math.round((recus / voulu) * 100)}%"></span></div>
    <p class="note">${recus} / ${voulu} reçue${recus > 1 ? 's' : ''}${fini ? (recus >= voulu ? ' · complète 🎉' : ' · terminée') : ''}${m.donneurs?.length ? ` · merci ${m.donneurs.map(echap).join(', ')}` : ''}</p>
    ${action}
  </li>`;
}
