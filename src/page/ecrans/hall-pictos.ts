// Les pictogrammes du Hall d'accueil (Corentin, 10/12/2026), dessinés en code en attendant leurs images : un par
// aventure (ni drapeau ni logo : une île, une ceinture nouée, un soleil sur le sable, un portique, un gant dans
// l'octogone, un casque de lutte), et les petits signes de l'écran (cadenas, avion, passeport, flèche).
// Servent au hall (src/page/ecrans/hall.ts) et au passeport du Sac (src/page/ecrans/sac-passeport.ts).

const DESSINS: Record<string, string> = {
  ile: '<path d="M1.5 21q10.5-8 21 0z" fill="currentColor"/><path d="M12 17q-1.2-5 1-9.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M13 7.5q-5-3.5-9-.5 5-.6 9 .5zM13 7.5q5-3.5 9-.5-5-.6-9 .5zM13 7.5q-3-5-7.5-4.5 5 1.4 7.5 4.5zM13 7.5q3-5 7.5-4.5-5 1.4-7.5 4.5z" fill="currentColor"/>',
  ceinture: '<rect x="1.5" y="8.5" width="21" height="5.5" rx="1.8" fill="currentColor"/><path d="M10.2 14l-3.4 8h3.6l1.600-5 1.600 5h3.600l-3.400-8z" fill="currentColor"/><rect x="9.5" y="7.5" width="5" height="7.5" rx="1.2" fill="currentColor" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>',
  soleil: '<circle cx="12" cy="8.5" r="4.3" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 1v1.600M4.500 8.500h1.600M17.900 8.500h1.600M6.700 3.200l1.100 1.100M17.300 3.200l-1.100 1.100"/></g><path d="M1 22q5.500-8 11-3.500 5.500-5.500 11 3.500z" fill="currentColor"/>',
  portique: '<path d="M1.5 4q10.5 3 21 0v3.200q-10.500 3-21 0z" fill="currentColor"/><rect x="4" y="11.2" width="16" height="2.4" fill="currentColor"/><rect x="6" y="7" width="2.8" height="15.5" fill="currentColor"/><rect x="15.2" y="7" width="2.8" height="15.5" fill="currentColor"/>',
  octogone: '<path d="M8 2.200h8l5.800 5.800v8l-5.800 5.800H8L2.200 16V8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><rect x="8.3" y="8" width="8.4" height="7.6" rx="3" fill="currentColor"/><rect x="6.6" y="11.2" width="3.6" height="4.8" rx="1.8" fill="currentColor"/><rect x="9.5" y="15" width="6" height="2.4" rx="1" fill="currentColor"/>',
  casque: '<path d="M5 12.500a7 7 0 0114 0" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="2" y="10.5" width="5.6" height="8.5" rx="2.8" fill="currentColor"/><rect x="16.4" y="10.5" width="5.6" height="8.5" rx="2.8" fill="currentColor"/><path d="M5 18.500q7 5.500 14 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  cadenas: '<rect x="4.5" y="10.5" width="15" height="11" rx="2.5" fill="currentColor"/><path d="M8 10.500V7.500a4 4 0 018 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  avion: '<path d="M2 14.500l19-3.500q2-.2 1.500 1.200-.5 1.300-2.500 1.800l-5 1.300-3.500 5.200h-2.200l1.700-4.300-4.500 1-1.500 2H3.300l.7-3z" fill="currentColor"/><path d="M9 12.500L6.500 6h2.300l5 5.400z" fill="currentColor"/>',
  passeport: '<rect x="5" y="2.5" width="14" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="10" r="3.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.500 17h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  fleche: '<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  joueurs: '<circle cx="8.5" cy="8" r="3.6" fill="currentColor"/><path d="M1.500 20.500q0-7 7-7t7 7z" fill="currentColor"/><circle cx="17" cy="9" r="2.8" fill="currentColor" opacity=".7"/><path d="M16 13.600q6.500-.6 6.500 6.900h-5.300q-.1-4-1.200-6.900z" fill="currentColor" opacity=".7"/>',
  menus: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
  annonces: '<rect x="5" y="4" width="14" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8.500 10h7M8.500 14h7M8.500 18h4" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/><rect x="9" y="2" width="6" height="4" rx="1" fill="currentColor"/>',
};

/** Le contenu d'un pictogramme (à mettre dans un <svg viewBox="0 0 24 24">) ; inconnu : l'île. */
export const dessinPicto = (id: string): string => DESSINS[id] ?? DESSINS.ile;
/** Un pictogramme prêt à poser dans la page. */
export const picto = (id: string, classe = ''): string => `<svg${classe ? ` class="${classe}"` : ''} viewBox="0 0 24 24" aria-hidden="true">${dessinPicto(id)}</svg>`;
