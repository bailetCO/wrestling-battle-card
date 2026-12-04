// Onglet « Infos » de l'écran du clan (30/11/2026) : tout le fonctionnement des clans en un endroit.
// Les chiffres viennent des règles (functions/src/clans-regles.ts) : le texte suit s'ils changent.

import { DONS_POLE, ENTRAINEMENT_POLE, PRIX_ECHANGE_CHAMPION, STAGE_POLE } from '../../moteur';
import { texteQuetePole, texteRecompensePole } from '../entrainement-pole';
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
      <h2>Le Pôle Espoir</h2>
      <p>Comme dans la vraie lutte, le Pôle Espoir réunit les lutteurs de plusieurs clubs et envoie les meilleurs représenter la région au Championnat par équipe.</p>
      <ul>
        <li>Jusqu'à <b>${MAX_MEMBRES} membres</b>. Il faut un compte et avoir créé son lutteur. Un seul pôle à la fois.</li>
        <li>On entre par une <b>demande</b> acceptée, ou directement avec le <b>lien d'invitation</b> du pôle.</li>
        <li><b>Coach</b> : le créateur du pôle. <b>Coach adjoint</b> : nommé par le Coach. Ils acceptent les demandes, changent le lien, excluent, et choisissent les lutteurs de l'équipe du Championnat. <b>Élève</b> : membre depuis plus d'un jour. <b>Stagiaire</b> : nouveau membre.</li>
        <li>Si le Coach part, le rôle passe au plus ancien adjoint, sinon au plus ancien membre.</li>
      </ul>
    </section>
    <section class="bloc marge infos-clan">
      <h2>Le chat</h2>
      <ul>
        <li>Réservé aux <b>15 ans et plus</b>. Messages de ${TAILLE_MESSAGE} caractères au plus ; les ${MAX_MESSAGES} derniers sont gardés.</li>
        <li>Interdits : gros mots, liens, réseaux sociaux et numéros de téléphone. Tout membre peut <b>signaler</b> un message ; l'auteur, le Coach et les adjoints peuvent le supprimer.</li>
        <li>« Proposer un double » : un autre membre touche « Je prends » et vous faites le transfert ensemble.</li>
        <li>« Demander une carte » : une demande par jour (lundi, mardi, jeudi, vendredi : commune ou rare ; mercredi : jusqu'à épique ; week-end : jusqu'à légendaire ; jamais un Champion du Monde). Ceux qui te donnent un double reçoivent de 5 à 50 pièces de JARVIS (${DONS_POLE.donsParJour} dons par jour au plus).</li>
        <li>Un Champion du Monde ne s'échange que contre un autre Champion du Monde : ${PRIX_ECHANGE_CHAMPION} pièces pour chacun.</li>
      </ul>
    </section>
    <section class="bloc marge infos-clan">
      <h2>Entraînement du jour et Stage de la semaine</h2>
      <p><b>Entraînement du jour</b> (jusqu'à minuit) : une quête pour tout le pôle.</p>
      <ul>${[1, 2, 3, 4, 5, 6, 0].map((j) => `<li>${['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][j]} : ${texteQuetePole({ id: '', fin: 0, ...ENTRAINEMENT_POLE.jours[j] }).toLowerCase()}</li>`).join('')}</ul>
      <p><b>Stage de la semaine</b> (du lundi au dimanche minuit), un thème par semaine, chacun son tour : ${STAGE_POLE.themes.map((t) => `<b>${t.nom}</b> (${texteQuetePole({ id: '', fin: 0, quete: t.quete, but: t.but, nation: '' }).toLowerCase()})`).join(', ')}.</p>
      <p>On peut continuer après le but (jusqu'à ${ENTRAINEMENT_POLE.plafond} fois) pour monter au classement : le plus de points gagne, à égalité le premier arrivé. Pour tous ceux qui ont fini : ${texteRecompensePole(ENTRAINEMENT_POLE.tous)} (jour), ${texteRecompensePole(STAGE_POLE.tous)} (stage). Podium du jour : ${[1, 2, 3].map((p) => texteRecompensePole(ENTRAINEMENT_POLE.podium[p])).join(' · ')}. Podium du stage : ${[1, 2, 3].map((p) => texteRecompensePole(STAGE_POLE.podium[p])).join(' · ')}. JARVIS annonce le podium dans le chat juste après minuit.</p>
    </section>
    <section class="bloc marge infos-clan">
      <h2>Le Championnat par équipe</h2>
      <p>Chaque semaine (heure de Paris) :</p>
      <ol>
        <li><b>Préparation, lundi et mardi (jusqu'à minuit)</b> : chaque membre inscrit son lutteur à l'équipe du Championnat (${MAX_INTERCLUB} places). Quand c'est plein, les suivants sont volontaires et le Coach ou un adjoint choisit. On peut se désinscrire jusqu'à mardi minuit.</li>
        <li><b>Combats, de mercredi à dimanche midi</b> : l'équipe du Championnat est verrouillée. Seuls ses ${MAX_INTERCLUB} membres jouent, <b>une rencontre chacun</b> : ${DUELS_GUERRE} lutteurs de l'équipe du Championnat choisis dans l'ordre voulu, ${DUELS_GUERRE} duels toujours joués, sans buffs ni combat auto.</li>
        <li><b>Résultats, dimanche midi</b> : classement des pôles et récompenses. Lundi, l'équipe du Championnat repart de zéro : chacun réinscrit son lutteur.</li>
      </ol>
      <p><b>Adversaire</b> : en priorité ${DUELS_GUERRE} lutteurs de l'équipe du Championnat d'un <b>autre pôle</b> (joués par l'ordinateur fort) ; s'il n'y en a pas, une équipe de l'ordinateur (normal), qui reçoit pour cette rencontre seulement un bonus selon le niveau moyen de tes 5 lutteurs (affiché en haut de la rencontre). <b>La dernière semaine du mois</b>, tout le monde affronte <b>l'équipe des créateurs</b> (cartes Champion du Monde, ordinateur fort).</p>
      <p><b>Points</b> : chaque duel gagné = 1 point ; rencontre gagnée (${VICTOIRES_GUERRE} duels ou plus) = ${BONUS_VICTOIRE} points de plus. Une rencontre commencée doit être finie avant dimanche midi ; abandonner compte les duels restants comme perdus.</p>
    </section>
    <section class="bloc marge infos-clan">
      <h2>Les récompenses</h2>
      <p><b>Chaque semaine</b> (dimanche midi), pour chaque membre qui a joué sa rencontre : ${R.pieces} pièces et un booster rare ; un booster épique de plus si le pôle est dans les ${R.top} premiers, et encore un pour le 1er.</p>
      <p><b>Chaque mois</b> (dernier dimanche du mois, midi), pour chaque membre qui a joué au moins une rencontre dans le mois :</p>
      <ul>
        <li>1er : ${quoi(M(1))}</li>
        <li>2e : ${quoi(M(2))}</li>
        <li>3e : ${quoi(M(3))}</li>
        <li>4e à ${TOP_MOIS}e : ${quoi(M(4))}</li>
      </ul>
      <p>Les récompenses arrivent à la prochaine visite de l'accueil, dans la boîte à récompenses. Une semaine compte dans le mois de son dimanche.</p>
    </section>
    <section class="bloc marge infos-clan">
      <h2>Le classement des pôles</h2>
      <p>Dans <a href="#classement">Classement</a>, onglet « Pôles Espoir » : les ${TAILLE_CLASSEMENT} premiers pôles de la semaine (en direct), de la semaine dernière et du mois, et la place de ton pôle.</p>
    </section>`;
}
