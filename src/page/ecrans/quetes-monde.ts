// Les Quêtes du jour sur l'écran du monde (étape C ; QCM de Corentin du 10/12/2026 : « le tableau d'affiches »).
// Les 3 quêtes sont épinglées sur un tableau, visibles d'un coup d'œil ; la semaine de la récompense du jour est en
// haut ; le bonus des 3 quêtes et les boosters du jour en bas. On touche une affiche pour y aller ou la changer.
// Ici : seulement le dessin. Les gestes sont branchés dans monde.ts (fenetreQuetes) ; les règles restent celles du jeu
// (src/page/quetes.ts : quetesDuJour, changerQuete ; chiffres : REGLES.quetes, REGLES.quotidien).
import { REGLES, progresMystere, queteEnCours, queteReussie } from '../../moteur';
import { jourDe } from '../club';
import { lignesBoostersDuJour } from '../collection';
import { mystereDe } from '../mystere';
import { semaineDe } from '../pass';
import { destinationQuete, queteDe, quetesDuJour, texteRecompense } from '../quetes';
import { recompenseDisponible } from '../quotidien';
import { S, echap } from './commun';
import { NOM_DIFFICULTE } from './progression';

const barre = (fait: number, but: number) => `<span class="qm-barre"><i style="width:${Math.max(0, Math.min(100, (fait / Math.max(1, but)) * 100))}%"></i></span>`;

/** Le tableau. `choisie` : le rang de l'affiche touchée (ses boutons s'affichent en bas), `message` : un refus. */
export function dessinQuetes(choisie: number | null, aideOuverte: boolean, message = ''): string {
  const c = S.collection, jour = jourDe(), liste = quetesDuJour(c, jour), P = REGLES.quetes.prixChangement;
  // La semaine de la récompense du jour (lecture seule : elle se récupère à la Boîte aux lettres).
  const rang = c.quotidien.rang, dispo = recompenseDisponible(c, jour), jours = REGLES.quotidien.calendrier;
  const semaine = jours.map((_, k) => {
    const fait = k < rang || (k === rang && !dispo);
    return `<span class="${fait ? 'qm-fait' : k === rang ? 'qm-jour' : ''}${k === rang ? ' qm-auj' : ''}${k === jours.length - 1 ? ' qm-fin' : ''}"${k === rang ? ' aria-current="date"' : ''}>J${k + 1}${fait ? ' ✓' : k === jours.length - 1 ? ' ★' : ''}</span>`;
  }).join('');
  const affiches = liste.map((q, i) => {
    const d = queteDe(q.id);
    return `<button type="button" class="qm-affiche qm-${d.difficulte}${q.faite ? ' qm-reussie' : ''}${i === choisie ? ' on' : ''}" data-qm-affiche="${i}" aria-pressed="${i === choisie}">
      <small>${d.difficulte === 'unique' ? '★ ' : ''}${NOM_DIFFICULTE[d.difficulte]}${q.faite ? ' · réussie ✓' : ''}</small><b>${echap(d.texte(q.param))}</b>
      ${d.but > 1 ? `<span class="qm-ligne">${barre(q.progres, d.but)}${q.progres}/${d.but}</span>` : ''}
      <span class="qm-gain">${texteRecompense(d)}</span></button>`;
  }).join('');
  const bonus = c.quetes.bonus ? 'bonus reçu ✓' : c.quetes.semaineEpique === semaineDe(jour) ? '1 booster rare en bonus' : '1 booster épique en bonus';
  // La quête mystère en cours est rappelée sous le tableau.
  const m = mystereDe(c), qm = queteEnCours(m);
  const mystere = qm && m.enCours ? `<p class="qm-mystere"><b>Quête mystère : ${echap(qm.titre)}</b>${queteReussie(m) ? 'Réussie ! Va chercher ta récompense.' : `${echap(qm.objectif)} · ${progresMystere(m, jour)}/${qm.but}`}</p>` : '';
  const q = choisie !== null ? liste[choisie] : null, d = q ? queteDe(q.id) : null, ou = q && !q.faite ? destinationQuete(q.id) : null;
  const peutChanger = !!q && !!d && !q.faite && d.difficulte !== 'unique' && !c.quetes.change;
  const bas = q && d
    ? `<div class="qm-choisie">${q.faite || !peutChanger ? `<p>${q.faite ? 'Réussie : sa récompense est déjà à toi.' : d.difficulte === 'unique' ? 'Une quête unique ne se change pas.' : 'Tu as déjà changé une quête aujourd’hui.'}</p>` : ''}
        ${ou ? `<button type="button" class="qm-vert" data-qm-aller="${q.id}">${echap(ou.bouton)}</button>` : ''}
        ${peutChanger ? `<button type="button" data-qm-changer="${choisie}" ${c.dollars >= P ? '' : 'disabled'}>Changer (${P} pièces)</button>` : ''}</div>`
    : `<p class="mp-consigne">Touche une affiche : y aller, ou la changer (${P} pièces)</p>`;
  const compteurs = lignesBoostersDuJour(c).map((l) => `<span class="mp-pastille">${echap(l.nom.replace(/^Victoires en /, '').replace(/ \(.*\)$/, '').replace(/^./, (x) => x.toUpperCase()))}<b>${l.pris} / ${l.plafond}</b></span>`).join('');
  return `<div class="mp-haut"><h2>Quêtes du jour</h2>
      <button type="button" class="mp-aide-bouton" data-qm-aide aria-label="Explications">?</button>
      <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    <div class="qm-semaine" aria-label="Récompense du jour : jour ${rang + 1} sur ${jours.length}">${semaine}</div>
    <div class="qm-liege">${affiches}</div>
    <p class="qm-bonus">Les ${liste.length} quêtes réussies : <b>${bonus}</b></p>
    ${mystere}${message ? `<p class="fi-message">${echap(message)}</p>` : ''}
    ${bas}
    <div class="mp-pastilles">${compteurs}</div>
    ${aideOuverte ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-qm-aide aria-label="Fermer les explications">✕</button>
      <h3>Quêtes du jour</h3><p class="note">Trois nouvelles quêtes chaque jour à minuit. Celles qui ne sont pas finies disparaissent. Tu peux changer une quête par jour (${P} pièces), sauf une quête unique (★), qui ne revient jamais une fois réussie.</p>
      <p class="note">Les 3 quêtes réussies : 1 booster épique en bonus la première fois de la semaine, ensuite un rare.</p>
      <p class="note">En haut : ta semaine de récompenses du jour (elles se prennent à la Boîte aux lettres ; le 7e jour, un booster rare). En bas : tes boosters du jour, remis à zéro à minuit (heure de Paris).</p></div>` : ''}`;
}
