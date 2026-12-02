// Capture de l'écran du jeu pour un signalement (02/12/2026, demande de Corentin) : le jeu photographie
// lui-même ce qui est affiché (rien d'autre ne peut être envoyé), fenêtres comprises. La bibliothèque
// html-to-image n'est chargée qu'au moment de la capture. Le bouton 🐞 n'est pas photographié.

import { LIMITES_SIGNALEMENT } from '../../functions/src/signalements-regles';

const enBase64 = (url: string) => url.slice(url.indexOf(',') + 1);

// La capture en jpeg (base64, sans l'en-tête « data: »), sous la taille permise ; null si elle échoue.
export async function capturerEcran(): Promise<string | null> {
  const bouton = document.querySelector<HTMLElement>('.bouton-bug');
  if (bouton) bouton.style.visibility = 'hidden';
  try {
    const { toJpeg } = await import('html-to-image');
    const cible = document.body;
    // Les fenêtres ouvertes sont photographiées aussi (le problème peut y être) ; seul le bouton 🐞 est retiré.
    const filtre = (n: HTMLElement) => !(n instanceof HTMLElement && n.classList?.contains('bouton-bug'));
    for (const [ratio, q] of [[Math.min(2, devicePixelRatio || 1), 0.8], [1, 0.75], [1, 0.55]] as [number, number][]) {
      const url = await toJpeg(cible, {
        quality: q, pixelRatio: ratio, width: innerWidth, height: innerHeight, filter: filtre, cacheBust: false,
        backgroundColor: getComputedStyle(document.body).backgroundColor || '#0b1430',
        style: { transform: `translateY(${-scrollY}px)` }, // ce qui est à l'écran, pas le haut de la page
      });
      const b64 = enBase64(url);
      if (Math.floor((b64.length * 3) / 4) <= LIMITES_SIGNALEMENT.capture) return b64;
    }
    return null;
  } catch {
    return null;
  } finally {
    if (bouton) bouton.style.visibility = '';
  }
}
