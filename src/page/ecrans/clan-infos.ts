// Onglet « Infos » de l'écran du clan (30/11/2026) : tout le fonctionnement des clans en un endroit.
// Les chiffres viennent des règles (functions/src/clans-regles.ts) : le texte suit s'ils changent.

import {
  DUELS_GUERRE, MAX_INTERCLUB, MAX_MEMBRES, MAX_MESSAGES, RECOMPENSES_GUERRE, RECOMPENSES_MOIS, RECOMPENSE_TOP_MOIS, TAILLE_CLASSEMENT,
  TAILLE_MESSAGE, TOP_MOIS, VICTOIRES_GUERRE, BONUS_VICTOIRE,
} from '../../../functions/src/clans-regles';

const quoi = (x: { champions: number; legendaires: number; epiques: number; pieces: number }) => [
  x.champions ? `${x.champions} carte${x.champions > 1 ? 's' : ''} Champion du Monde` : '', x.legendaires ? `${x.legendaires} carte légendaire` : '',
  `${x.epiques} booster${x.epiques > 1 ? 's' : ''} épique${x.epiques > 1 ? 's' : ''}`, `${x.pieces} pièces`].filter(Boolean).join(', ');

export function corpsInfosClan(): string {
  const R = RECOMPENSES_GUERRE;
  const M = (p: number) => RECOMPENSES_MOIS[p] ?? RECOMPENSE_TOP_MOIS;
  return `
    <section class="bloc marge infos-clan">
      <h2>Le clan</h2>
      <ul>
        <li>Jusqu'à <b>${MAX_MEMBRES} membres</b>. Il faut un compte et avoir créé son lutteur. Un seul clan à la fois.</li>
        <li>On entre par une <b>demande</b> acceptée, ou directement avec le <b>lien d'invitation</b> du clan.</li>
        <li><b>Coach</b> : le créateur du clan. <b>Coach adjoint</b> : nommé par le Coach. Ils acceptent les demandes, changent le lien, excluent, et choisissent les lutteurs de l'Interclub. <b>Élève</b> : membre depuis plus d'un jour. <b>Stagiaire</b> : nouveau membre.</li>
        <li>Si le Coach part, le rôle passe au plus ancien adjoint, sinon au plus ancien membre.</li>
      </ul>
    </section>
    <section class="bloc marge infos-clan">
      <h2>Le chat</h2>
      <ul>
        <li>Réservé aux <b>15 ans et plus</b>. Messages de ${TAILLE_MESSAGE} caractères au plus ; les ${MAX_MESSAGES} derniers sont gardés.</li>
        <li>Interdits : gros mots, liens, réseaux sociaux et numéros de téléphone. Tout membre peut <b>signaler</b> un message ; l'auteur, le Coach et les adjoints peuvent le supprimer.</li>
        <li>« Proposer un double » : un autre membre touche « Je prends » et vous faites le transfert ensemble.</li>
      </ul>
    </section>
    <section class="bloc marge infos-clan">
      <h2>L'Interclub et la guerre de clan</h2>
      <p>Chaque semaine (heure de Paris) :</p>
      <ol>
        <li><b>Préparation, lundi et mardi (jusqu'à minuit)</b> : chaque membre inscrit son lutteur à l'Interclub (${MAX_INTERCLUB} places). Quand c'est plein, les suivants sont volontaires et le Coach ou un adjoint choisit. On peut se désinscrire jusqu'à mardi minuit.</li>
        <li><b>Combats, de mercredi à dimanche midi</b> : l'Interclub est verrouillé. Seuls ses ${MAX_INTERCLUB} membres jouent, <b>une guerre chacun</b> : ${DUELS_GUERRE} lutteurs de l'Interclub choisis dans l'ordre voulu, ${DUELS_GUERRE} duels toujours joués, sans buffs ni combat auto.</li>
        <li><b>Résultats, dimanche midi</b> : classement des clans et récompenses. Lundi, l'Interclub repart de zéro : chacun réinscrit son lutteur.</li>
      </ol>
      <p><b>Adversaire</b> : en priorité ${DUELS_GUERRE} lutteurs de l'Interclub d'un <b>autre clan</b> (joués par l'ordinateur fort) ; s'il n'y en a pas, une équipe de l'ordinateur (normal), qui reçoit pour cette guerre seulement un bonus selon le niveau moyen de tes 5 lutteurs (affiché en haut de la guerre). <b>La dernière semaine du mois</b>, tout le monde affronte <b>l'équipe des créateurs</b> (cartes Champion du Monde, ordinateur fort).</p>
      <p><b>Points</b> : chaque duel gagné = 1 point ; guerre gagnée (${VICTOIRES_GUERRE} duels ou plus) = ${BONUS_VICTOIRE} points de plus. Une guerre commencée doit être finie avant dimanche midi ; abandonner compte les duels restants comme perdus.</p>
    </section>
    <section class="bloc marge infos-clan">
      <h2>Les récompenses</h2>
      <p><b>Chaque semaine</b> (dimanche midi), pour chaque membre qui a joué sa guerre : ${R.pieces} pièces et un booster rare ; un booster épique de plus si le clan est dans les ${R.top} premiers, et encore un pour le 1er.</p>
      <p><b>Chaque mois</b> (dernier dimanche du mois, midi), pour chaque membre qui a joué au moins une guerre dans le mois :</p>
      <ul>
        <li>1er : ${quoi(M(1))}</li>
        <li>2e : ${quoi(M(2))}</li>
        <li>3e : ${quoi(M(3))}</li>
        <li>4e à ${TOP_MOIS}e : ${quoi(M(4))}</li>
      </ul>
      <p>Les récompenses arrivent à la prochaine visite de l'accueil, dans la boîte à récompenses. Une semaine compte dans le mois de son dimanche.</p>
    </section>
    <section class="bloc marge infos-clan">
      <h2>Le classement des clans</h2>
      <p>Dans <a href="#classement">Classement</a>, onglet « Clans » : les ${TAILLE_CLASSEMENT} premiers clans de la semaine (en direct), de la semaine dernière et du mois, et la place de ton clan.</p>
    </section>`;
}
