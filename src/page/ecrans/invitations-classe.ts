// Invitations au combat classé (03/12/2026, demande de Corentin) : quand un joueur lance la recherche d'un
// combat classé, les autres joueurs libres en ligne voient en haut de l'écran une petite fenêtre
// « ⚔️ Pseudo (division) cherche un adversaire classé ! Combattre ». Le premier qui touche « Combattre »
// rejoint sa salle (Firebase n'accepte qu'une inscription) ; les suivants restent sur leur page avec le
// message « Un autre lutteur a été plus rapide ». Jamais pendant un dialogue, une récompense, une fenêtre,
// un combat, une salle, une recherche ou le tutoriel. Réglage « Invitations au combat classé » dans Profil.

import { S, echap } from './commun';
import { acces, connecter } from './amis';
import { ecouterInvitations, prendreInvitation } from '../firebase';
import { cleInvitation, invitationsActivees, invitationsAMontrer, joueurLibre, type Invitation } from '../invitations-classe';
import { fonctionVisible } from '../menu';
import { nomDivision } from '../classement';
import { REGLES } from '../../moteur';
import { idCombatJoueur, noterLancement } from '../combats-classes';
import { afficherChargement } from '../chargement';

const ecartees = new Set<string>(); // fermées par le joueur, ou prises par un autre
let derniere: { toutes: Record<string, unknown> | null; maintenant: number; recue: number; moi: string } | null = null;
let arreter: (() => void) | null = null;
let enPrise = false;

export const etatJoueurActuel = () => joueurLibre({
  activees: invitationsActivees(),
  accesEnLigne: acces() !== 'ailleurs' && fonctionVisible(S.collection, 'amis'),
  enCombat: !!S.partie,
  enSalle: S.mode === 'ligne' || !!S.duel,
  enRecherche: !!document.querySelector('.recherche'),
  tuto: S.tuto || !S.collection.tutorielFini,
  dialogue: !!document.querySelector('.scene-dialogue'),
  recompense: !!document.querySelector('.revelation'),
  fenetre: !!document.querySelector('.voile, .voile-jarvis, .voile-dernier, .annonce-evt'),
  chargement: !!document.getElementById('chargement'),
});

// Branché une fois au démarrage du jeu : écoute en direct (seulement si le réglage est activé) et
// vérifie toutes les 2 secondes que le joueur est toujours libre.
export function surveillerInvitations() {
  const verifier = () => {
    const voulu = invitationsActivees() && acces() !== 'ailleurs';
    if (voulu && !arreter) arreter = ecouterInvitations((toutes, maintenant, moi) => { derniere = { toutes, maintenant, recue: Date.now(), moi }; afficher(); });
    if (!voulu && arreter) { arreter(); arreter = null; derniere = null; }
    afficher();
  };
  window.setTimeout(verifier, 5000); // après l'écran de chargement du jeu
  window.setInterval(verifier, 2000);
}

function afficher() {
  if (enPrise) return;
  const el = document.querySelector<HTMLElement>('.invit-classe:not(.invit-perdue)');
  const d = derniere;
  const l = d && etatJoueurActuel() ? invitationsAMontrer(d.toutes, d.moi, d.maintenant + (Date.now() - d.recue), ecartees) : [];
  if (!l.length) { el?.remove(); return; }
  const { hote, inv } = l[0];
  const cle = cleInvitation(hote, inv);
  if (el?.dataset.cle === cle) return;
  el?.remove();
  montrer(hote, inv, cle);
}

function montrer(hote: string, inv: Invitation, cle: string) {
  const div = REGLES.classement.divisions[inv.d];
  const el = document.createElement('div');
  el.className = 'invit-classe';
  el.dataset.cle = cle;
  el.setAttribute('role', 'alert');
  el.innerHTML = `<p>⚔️ <b>${echap(inv.pseudo)}</b> (${echap(nomDivision(div?.id ?? null))}) cherche un adversaire classé !</p>
    <button class="principal" data-invit-combattre>Combattre</button>
    <button class="invit-fermer" data-invit-fermer aria-label="Ignorer cette invitation">✕</button>`;
  document.body.appendChild(el);
  el.querySelector('[data-invit-fermer]')!.addEventListener('click', () => { ecartees.add(cle); el.remove(); });
  el.querySelector('[data-invit-combattre]')!.addEventListener('click', () => void accepter(hote, inv, cle, el));
}

async function accepter(hote: string, inv: Invitation, cle: string, el: HTMLElement) {
  if (enPrise) return;
  enPrise = true;
  ecartees.add(cle);
  el.remove();
  const ch = afficherChargement({ texte: 'Connexion au combat classé…', barreMs: null });
  const ok = await prendreInvitation(hote, inv.code).catch(() => false);
  ch.fermer();
  enPrise = false;
  if (!ok) return perdue();
  // Gagné : je rejoins la salle de l'hôte, comme un adversaire trouvé par la recherche.
  S.adversaireInconnu = true;
  S.idClasse = idCombatJoueur(inv.code);
  noterLancement(S.idClasse, 'joueur');
  return connecter(inv.code, 'invite');
}

// Un autre joueur a cliqué avant : on reste sur la page où l'on était, avec un petit message.
function perdue() {
  const el = document.createElement('div');
  el.className = 'invit-classe invit-perdue';
  el.setAttribute('role', 'status');
  el.innerHTML = '<p>Un autre lutteur a été plus rapide.</p>';
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), 3500);
}
