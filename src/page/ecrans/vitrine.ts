// Vitrine des écrans verrouillés (audit visuel du 04/12/2026, choix de Corentin) : un même modèle pour Mon Club
// fermé, Saison verrouillée, Pôle sans compte et Récompenses vides. Un grand cadenas peint (ou une autre icône),
// le titre, une phrase « ce qui t'attend », 3 vignettes peintes de ce qu'on y trouvera, une jauge or quand
// l'objectif est chiffré, et le bouton jaune qui y mène. Rien que des icônes déjà dessinées (public/ui/icones).

import { icone } from './icones';

export interface Vitrine {
  titre: string;
  phrase: string; // déjà sûre (peut contenir <b>)
  apercu: [string, string][]; // [icône, légende] : 3 vignettes
  jauge?: { valeur: number; max: number; texte: string };
  bouton: { href: string; texte: string; attribut?: string };
  embleme?: string; // icône du haut (cadenas par défaut)
  note?: string; // ligne en plus, sous le bouton (déjà sûre)
}

export function vitrine(v: Vitrine): string {
  const j = v.jauge;
  const pct = j ? Math.max(0, Math.min(100, (j.valeur / Math.max(1, j.max)) * 100)) : 0;
  return `<section class="bloc vitrine">
    <div class="vitrine-embleme">${icone(v.embleme ?? 'cadenas', 'vitrine-cadenas')}</div>
    <h2>${v.titre}</h2>
    <p class="vitrine-phrase">${v.phrase}</p>
    <ul class="vitrine-apercu">${v.apercu.map(([ic, l]) => `<li>${icone(ic, 'vitrine-ico')}<span>${l}</span></li>`).join('')}</ul>
    ${j ? `<div class="vitrine-jauge"><div class="jauge-club" role="meter" aria-valuemin="0" aria-valuemax="${j.max}" aria-valuenow="${j.valeur}"><i style="width:${pct}%"></i></div><b>${j.texte}</b></div>` : ''}
    <a class="principal lien-bouton" href="${v.bouton.href}"${v.bouton.attribut ? ` ${v.bouton.attribut}` : ''}>${v.bouton.texte}</a>
    ${v.note ? `<p class="note">${v.note}</p>` : ''}
  </section>`;
}
