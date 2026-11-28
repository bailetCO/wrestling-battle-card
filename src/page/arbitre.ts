// L'arbitre lève le bras du vainqueur (28/11/2026) : le même dessin pour tous, seule la couleur des
// maillots change (rouge : le joueur, bleu : l'adversaire). Le vainqueur est toujours à gauche.

const COULEUR = { rouge: '#d63a3a', bleu: '#2f6fc0' } as const;

export function dessinArbitre(gagnant: 'rouge' | 'bleu'): string {
  const g = COULEUR[gagnant], p = COULEUR[gagnant === 'rouge' ? 'bleu' : 'rouge'];
  const peau = '#e9b98a', trait = '#120a06';
  const lutteur = (x: number, couleur: string, tete: number) => `
    <g stroke="${trait}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <rect x="${x - 14}" y="168" width="11" height="66" rx="5" fill="${peau}"/>
      <rect x="${x + 3}" y="168" width="11" height="66" rx="5" fill="${peau}"/>
      <path d="M${x - 22} 96 Q${x} 84 ${x + 22} 96 L${x + 17} 174 L${x - 17} 174 Z" fill="${couleur}"/>
      <circle cx="${x}" cy="${tete}" r="17" fill="${peau}"/>
    </g>`;
  return `
<svg class="arbitre-svg" viewBox="0 0 300 250" role="img" aria-label="L'arbitre lève le bras du vainqueur">
  <defs><pattern id="rayures" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="#111"/><rect x="5" width="5" height="10" fill="#fff"/></pattern></defs>
  <ellipse cx="150" cy="238" rx="140" ry="9" fill="rgba(0,0,0,.25)"/>
  ${lutteur(78, g, 70)}
  <g stroke="${trait}" stroke-width="4" stroke-linecap="round"><line x1="58" y1="100" x2="46" y2="160" stroke="${peau}" stroke-width="10"/></g>
  ${lutteur(224, p, 80)}
  <g stroke="${peau}" stroke-width="10" stroke-linecap="round"><line x1="204" y1="102" x2="198" y2="162"/><line x1="244" y1="102" x2="250" y2="162"/></g>
  <g stroke="${trait}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <rect x="135" y="160" width="13" height="74" rx="4" fill="#1b1b1b"/>
    <rect x="152" y="160" width="13" height="74" rx="4" fill="#1b1b1b"/>
    <rect x="128" y="84" width="44" height="82" rx="10" fill="url(#rayures)"/>
    <circle cx="150" cy="64" r="16" fill="${peau}"/>
    <line x1="170" y1="92" x2="182" y2="148" stroke="${peau}" stroke-width="10"/>
  </g>
  <g class="bras-vainqueur"><line x1="98" y1="100" x2="118" y2="34" stroke="${peau}" stroke-width="10" stroke-linecap="round"/></g>
  <g class="bras-arbitre"><line x1="130" y1="92" x2="121" y2="34" stroke="${peau}" stroke-width="10" stroke-linecap="round"/><circle cx="120" cy="32" r="8" fill="${peau}" stroke="${trait}" stroke-width="3"/></g>
</svg>`;
}

// Début de période (28/11/2026) : l'arbitre, entre les deux lutteurs en garde, siffle le départ
// (rouge à gauche : le joueur ; bleu à droite : l'adversaire).
export function dessinLancement(periode: number): string {
  const peau = '#e9b98a', trait = '#120a06';
  const lutteur = (x: number, couleur: string, sens: number) => `
    <g stroke="${trait}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M${x - 16} 236 L${x - 6 * sens} 176 M${x + 16} 236 L${x + 4 * sens} 176" stroke="${peau}" stroke-width="11"/>
      <path d="M${x - 20} 110 Q${x} 98 ${x + 20} 110 L${x + 15} 180 L${x - 15} 180 Z" fill="${couleur}"/>
      <line x1="${x + 6 * sens}" y1="118" x2="${x + 40 * sens}" y2="148" stroke="${peau}" stroke-width="10"/>
      <circle cx="${x + 12 * sens}" cy="94" r="17" fill="${peau}"/>
    </g>`;
  return `
<svg class="arbitre-svg lancement" viewBox="0 0 300 250" role="img" aria-label="L'arbitre lance la période ${periode}">
  <defs><pattern id="rayures-l" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="#111"/><rect x="5" width="5" height="10" fill="#fff"/></pattern></defs>
  <ellipse cx="150" cy="240" rx="140" ry="8" fill="rgba(0,0,0,.25)"/>
  ${lutteur(62, COULEUR.rouge, 1)}
  ${lutteur(238, COULEUR.bleu, -1)}
  <g stroke="${trait}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <rect x="137" y="150" width="12" height="84" rx="4" fill="#1b1b1b"/>
    <rect x="152" y="150" width="12" height="84" rx="4" fill="#1b1b1b"/>
    <rect x="128" y="76" width="44" height="80" rx="10" fill="url(#rayures-l)"/>
    <circle cx="150" cy="56" r="16" fill="${peau}"/>
    <line x1="168" y1="86" x2="188" y2="40" stroke="${peau}" stroke-width="10"/>
    <line x1="132" y1="86" x2="118" y2="136" stroke="${peau}" stroke-width="10"/>
    <rect x="156" y="58" width="12" height="7" rx="3" fill="#ffd76a"/>
  </g>
  <g class="sifflet" fill="none" stroke="#ffd76a" stroke-width="4" stroke-linecap="round">
    <path d="M176 50 q8 -6 16 0"/><path d="M180 40 q10 -8 20 0"/>
  </g>
</svg>`;
}
