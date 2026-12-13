// Le combat au chrono à deux, en ligne (Corentin, 11/12/2026) : la salle, vue d'un téléphone. Le dialogue est dans
// src/moteur/tapis-ligne.ts, le fil dans ../tapis-fil.ts, l'écran du tapis dans combat-tapis.ts (on lui donne un meneur).
// Cartes de base pour les deux, aucune récompense, rien d'enregistré (réponses de Corentin, QCM du 11/12/2026).

import {
  HoteTapis, InviteTapis, LUTTEURS, REGLES, creerCombatChrono, creerHasard, encoderMessage, lireMessageHote, lireMessageInvite, trouverLutteur,
  type EtatChrono, type Joueur, type Point,
} from '../../moteur';
import { modeleDe } from '../../moteur/modeles-monde';
import { possede } from '../collection';
import { lutteurParDefaut } from '../equipe-monde';
import type { Role } from '../enligne';
import { coachDe } from '../mon-equipe';
import { filLocal, filRelais, filRobot, type FilTapis } from '../tapis-fil';
import { versionApercu } from '../canal';
import { acces, ecranAmis, relaisPerso } from './amis';
import { arreterTapis, ouvrirTapis, type MeneurTapis } from './combat-tapis';
import { S, app, echap, moiNom, nouvelleGraine } from './commun';
import { majAffichageMonde } from './monde';
import { modeleJoueurAuDepart } from './skins';

const L = REGLES.combatChrono.ligne;
const DE_BASE = new Set(LUTTEURS.map((l) => l.id));
const maintenant = () => performance.now() / 1000;

/** La carte de base que je joue : mon lutteur du monde, sinon mon coach, sinon une carte de base que j'ai. */
export function maCarteDeBase(): string {
  const c = S.collection;
  const voulues = [lutteurParDefaut(c), coachDe(c), ...LUTTEURS.map((l) => l.id).filter((id) => possede(c, id))];
  return voulues.find((id): id is string => !!id && DE_BASE.has(id)) ?? LUTTEURS[0].id;
}

interface Resultat { gagne: boolean; abandon: boolean; coupure: boolean; scores: [number, number]; periodes: [number, number]; adversaire: string }

/** Ouvre (hôte) ou rejoint (invité) la salle chrono de ce code. */
export function ouvrirSalleTapis(code: string, role: Role) {
  const a = acces();
  if (a === 'ailleurs') return ecranAmis();
  const perso = relaisPerso();
  const fil: FilTapis = (versionApercu ? filRobot() : null) ?? (a === 'local' ? filLocal(code, role) : perso ? filRelais(code, role, [perso]) : filRelais(code, role));
  S.tapisLigne = true; // le monde ouvert s'efface, comme pour un combat
  if (location.hash) history.replaceState(null, '', location.pathname);
  const carte = maCarteDeBase(), def = trouverLutteur(carte);
  const vide = creerCombatChrono(def, def); // ce qu'on montre tant que l'autre n'est pas là
  const moi: Joueur = role === 'hote' ? 0 : 1, adv: Joueur = role === 'hote' ? 1 : 0;
  const hote = role === 'hote' ? new HoteTapis(carte, creerHasard(nouvelleGraine()), (c) => DE_BASE.has(c), moiNom()) : null;
  const invite = role === 'invite' ? new InviteTapis(carte, moiNom()) : null;
  fil.surMessage((texte) => {
    if (hote) { const m = lireMessageInvite(texte); if (m) hote.recevoir(m, maintenant()); }
    if (invite) { const m = lireMessageHote(texte); if (m) invite.recevoir(m, maintenant()); }
  });
  const nomAdverse = () => (hote ? hote.nomInvite : invite!.noms[0]) || 'Ton ami';
  const touches: string[] = [];
  let annonce: string | null = null, refusVu: string | null = null, ferme = false;
  // L'invité : les lutteurs glissent vers la place reçue, au lieu de sauter dix fois par seconde.
  let lisse: [Point, Point] | null = null, imageA = maintenant();
  const etatInvite = (): EtatChrono => {
    const e = invite!.etat(maintenant());
    return e ? (lisse ? { ...e, pos: lisse } : e) : vide;
  };
  const fermer = () => { if (ferme) return; ferme = true; setTimeout(() => fil.fermer(), 500); }; // le temps que le dernier message parte
  const resultat = (): Resultat => {
    const e = hote ? hote.etat ?? vide : etatInvite(), j = e.combat.joueurs;
    const abandon = (hote ? hote.abandon : invite!.abandon) !== null;
    const coupure = !!invite && invite.phase !== 'fin';
    const v = hote ? hote.vainqueur() : invite!.vainqueur();
    return { gagne: !coupure && v === moi, abandon, coupure, scores: [j[moi].score, j[adv].score], periodes: [j[moi].periodesGagnees, j[adv].periodesGagnees], adversaire: nomAdverse() };
  };
  const meneur: MeneurTapis = {
    moi,
    nomAdverse,
    vue: L.vue,
    modeles: (ranges) => {
      const mien = modeleJoueurAuDepart(ranges), sien = modeleDe(REGLES.malik.perso, ranges);
      return moi === 0 ? [mien, sien] : [sien, mien];
    },
    etat: () => (hote ? hote.etat ?? vide : etatInvite()),
    avancer: (_dt, v) => {
      const t = maintenant();
      if (hote) {
        hote.avancer(t, { vitesse: v, touches: touches.splice(0) });
        if (hote.refusLocal) { annonce = hote.refusLocal; hote.refusLocal = null; }
        const m = hote.message(t);
        if (m) fil.envoyer(encoderMessage(m));
        return;
      }
      const m = invite!.message(t, v);
      if (m) fil.envoyer(encoderMessage(m));
      if (invite!.refus !== refusVu) { refusVu = invite!.refus; annonce = refusVu; }
      const e = invite!.etat(t), dt = Math.min(0.25, t - imageA);
      imageA = t;
      if (!e) return;
      const k = Math.min(1, dt * L.lissage);
      lisse = e.pos.map((p, j) => {
        const d = lisse?.[j];
        return !d || Math.hypot(p.x - d.x, p.z - d.z) > L.saut ? p : { x: d.x + (p.x - d.x) * k, z: d.z + (p.z - d.z) * k };
      }) as [Point, Point];
    },
    toucher: (cle) => { if (hote) touches.push(cle); else invite!.jouer(cle); return null; },
    attente: () => {
      if (hote) return hote.phase === 'attente' ? `Salle ${code.toUpperCase()} · en attente de ton ami…` : hote.phase === 'depart' ? `${Math.ceil(hote.dans(maintenant())) || 1}` : null;
      if (invite!.phase === 'attente') return fil.connecte() ? `Recherche de la salle ${code.toUpperCase()}…` : 'Connexion…';
      return invite!.phase === 'depart' ? `${Math.ceil(invite!.dans) || 1}` : null;
    },
    annonce: () => {
      // L'autre ne répond plus : on le dit tant que ça dure (le combat reprend tout seul si le lien revient).
      const t = maintenant(), muet = hote ? hote.phase === 'combat' && hote.silence(t) > L.alerteS : invite!.phase !== 'fin' && invite!.silence(t) > L.alerteS;
      if (muet) return `${nomAdverse()} ne répond plus… on attend`;
      const x = annonce; annonce = null; return x;
    },
    fini: () => (hote ? hote.phase === 'fin' : invite!.phase === 'fin' || invite!.hotePerdu(maintenant())),
    terminer: () => { const r = resultat(); arreterTapis(); ecranFinTapis(r); },
    texteQuitter: 'Quitter le combat ? Ton ami gagne.',
    quitter: () => {
      const t = maintenant();
      if (hote) { hote.quitter(); const m = hote.message(t, true); if (m) for (let i = 0; i < 3; i++) fil.envoyer(encoderMessage(m)); }
      else { invite!.quitter(); const m = encoderMessage(invite!.message(t, { x: 0, z: 0 }, true)!); for (let i = 0; i < 3; i++) fil.envoyer(m); }
      arreterTapis();
      S.tapisLigne = false;
    },
    arreter: fermer,
  };
  ouvrirTapis(meneur, '#amis');
  majAffichageMonde();
}

function ecranFinTapis(r: Resultat) {
  const titre = r.coupure ? 'Connexion perdue' : r.gagne ? 'Victoire !' : 'Défaite';
  const phrase = r.coupure ? `${echap(r.adversaire)} ne répond plus : le combat s'arrête là.`
    : r.abandon ? (r.gagne ? `${echap(r.adversaire)} a quitté le combat.` : 'Tu as quitté le combat.')
      : `Contre ${echap(r.adversaire)}, au chrono.`;
  app.innerHTML = `
    <main class="amis">
      <header class="titre"><h1>${titre}</h1><p>${phrase}</p></header>
      <section class="bloc">
        <h2>Le résultat</h2>
        <p>Périodes gagnées : <b>${r.periodes[0]}</b> – <b>${r.periodes[1]}</b></p>
        <p>Points de la dernière période : <b>${r.scores[0]}</b> – <b>${r.scores[1]}</b></p>
        <p class="note">Combat d'essai : cartes de base, pas de récompense, rien n'est compté.</p>
        <button class="principal" data-retour>Retour aux combats entre amis</button>
      </section>
    </main>`;
  // Sortir de cet écran (le bouton, ou n'importe quelle autre page) : le monde ouvert peut revenir.
  const sortir = () => { S.tapisLigne = false; window.removeEventListener('hashchange', sortir); };
  window.addEventListener('hashchange', sortir);
  app.querySelector('[data-retour]')!.addEventListener('click', () => { sortir(); if (location.hash === '#amis') ecranAmis(); else location.hash = '#amis'; });
  window.scrollTo(0, 0);
}

// Essais automatiques de l'aperçu (outils/apercu-jeu/essai-ligne.mjs) : ouvrir « Combat entre amis » sans passer par le menu.
if (versionApercu) (window as unknown as { __amis?: () => void }).__amis = () => ecranAmis();
