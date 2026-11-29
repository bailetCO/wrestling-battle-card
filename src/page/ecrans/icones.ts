// Icônes d'interface de la refonte visuelle v1 (29/11/2026) : public/ui/icones/<nom>.webp.
// Elles remplacent les emojis d'interface (cadenas, cadeau, éclair, coupe, cloche, pièce, médaille).
const IMAGES = import.meta.env?.BASE_URL ?? './';
export const icone = (nom: string, classe = 'icone') => `<img class="${classe}" src="${IMAGES}ui/icones/${nom}.webp" alt="" aria-hidden="true" decoding="async">`;
