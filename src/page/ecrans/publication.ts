// Bloc « Mise à jour du soir » du tableau de bord (01/12/2026) : versions en ligne, de test et validée ;
// dans la version de test, boutons « Valider cette version » et « Publier maintenant ». Voir ../publication.ts.

import { adresseNormale, adresseTest, versionTest } from '../canal';
import { lireEtatPublication, publierMaintenant, situation, validerVersion, type EtatPublication } from '../publication';
import { echap } from './commun';

const v = (x: { version: string; build: string } | null) => (x ? `<b>${echap(x.version || '?')}</b> <small>(${echap(x.build.slice(0, 7))})</small>` : '—');
const quand = (ms: number) => (ms ? new Date(ms).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' }) : '');

const TEXTES = {
  'a-jour': 'La version de test est déjà celle des joueurs : rien à publier.',
  validee: 'Version de test validée : elle sera publiée pour tout le monde au prochain 20 h (heure de Paris).',
  'a-valider': 'La version de test n\'est pas encore validée : sans validation, les joueurs gardent leur version à 20 h.',
  inconnue: 'Lecture des versions impossible pour le moment.',
};

export function remplirPublication(zone: HTMLElement, message = '') {
  zone.innerHTML = '<section class="bloc tb-bloc"><h2>Mise à jour du soir</h2><p class="note">Chargement…</p></section>';
  void lireEtatPublication(adresseNormale(), adresseTest()).then((e) => { if (zone.isConnected) afficher(zone, e, message); });
}

function afficher(zone: HTMLElement, e: EtatPublication, message: string) {
  const s = situation(e);
  const boutons = versionTest && e.test && s !== 'a-jour'
    ? `<div class="tb-pub-boutons">${s === 'a-valider' ? '<button class="principal" data-valider-version>Valider cette version</button>' : ''}
        <button class="${s === 'a-valider' ? 'lien' : 'principal'}" data-publier-maintenant>Publier maintenant</button></div>`
    : '';
  zone.innerHTML = `<section class="bloc tb-bloc tb-publication"><h2>Mise à jour du soir</h2>
    <p class="note">Chaque fusion met à jour la version de test (réservée à l'administrateur). Chaque soir à 20 h, la dernière version validée est publiée pour tout le monde.</p>
    <ul class="tb-versions">
      <li>Joueurs : ${v(e.enLigne)}</li>
      <li>Test : ${v(e.test)}</li>
      <li>Validée : ${v(e.valide)}${e.valideLe ? ` <small>${echap(quand(e.valideLe))}</small>` : ''}</li>
    </ul>
    <p>${TEXTES[s]}</p>
    ${versionTest ? '' : `<p class="note">Pour valider, ouvre la <a href="${adresseTest()}#tableau">version de test</a>.</p>`}
    ${boutons}
    ${message ? `<p class="tb-pub-message" role="status">${echap(message)}</p>` : ''}
  </section>`;
  const test = e.test;
  if (!test) return;
  zone.querySelector('[data-valider-version]')?.addEventListener('click', (ev) => {
    (ev.currentTarget as HTMLButtonElement).disabled = true;
    validerVersion(test).then(() => remplirPublication(zone, 'Version validée : publication au prochain 20 h.'))
      .catch((err: Error) => remplirPublication(zone, `Validation impossible : ${err.message}`));
  });
  zone.querySelector('[data-publier-maintenant]')?.addEventListener('click', (ev) => {
    if (!confirm(`Publier la version ${test.version} pour tous les joueurs maintenant ?`)) return;
    (ev.currentTarget as HTMLButtonElement).disabled = true;
    publierMaintenant(test).then(() => remplirPublication(zone, 'Publication lancée : la nouvelle version arrive chez les joueurs dans 5 à 10 minutes.'))
      .catch((err: Error) => remplirPublication(zone, `Publication impossible : ${err.message}`));
  });
}
