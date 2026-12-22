// Un bouton qui répond au toucher même quand un autre doigt est déjà posé (lot F1, 22/12/2026 ; séance iPhone de Corentin :
// « je ne peux pas appuyer sur pause tant que je bouge le joystick »).
// Safari sur iPhone ne crée pas d'événement « click » pour un second doigt pendant qu'un autre doigt est posé (le pouce
// gauche sur le joystick). Les boutons d'attaque écoutaient déjà le toucher lui-même ; la pause et les choix au sol
// attendaient un clic, d'où l'appui ignoré.
// Règles :
// - toucher (doigt ou stylet) : le bouton répond quand le doigt se lève SUR lui, après s'être posé sur lui (un doigt qui
//   glisse sur le bouton depuis ailleurs ne déclenche rien ; un toucher annulé par le système non plus) ;
// - souris, clavier, lecteur d'écran : le clic habituel, inchangé ;
// - jamais deux fois pour un même appui : le clic que Safari envoie parfois juste après un toucher est ignoré.

/** Le clic qui suit un toucher arrive dans ce délai ; au-delà, c'est un nouvel appui (souris, clavier). */
export const DELAI_CLIC_FANTOME_MS = 700;

type Pointeur = Event & { pointerId?: number; pointerType?: string };

/** Branche `faire` sur `bouton`. `horloge` : pour les tests. Rend de quoi tout débrancher. */
export function surAppui(bouton: EventTarget, faire: () => void, horloge: () => number = () => performance.now()): () => void {
  let doigt: number | null = null; // le toucher commencé sur ce bouton
  let dernierToucher = -Infinity; // quand un toucher a déclenché le bouton
  const tactile = (x: Pointeur) => x.pointerType === 'touch' || x.pointerType === 'pen';
  const pose = (x: Event) => { const p = x as Pointeur; if (tactile(p)) doigt = p.pointerId ?? null; };
  const leve = (x: Event) => {
    const p = x as Pointeur;
    if (!tactile(p) || doigt === null || p.pointerId !== doigt) return;
    doigt = null; dernierToucher = horloge(); faire();
  };
  const annule = (x: Event) => { if ((x as Pointeur).pointerId === doigt) doigt = null; };
  const clic = () => { if (horloge() - dernierToucher < DELAI_CLIC_FANTOME_MS) return; faire(); };
  const ecoutes: [string, (x: Event) => void][] = [['pointerdown', pose], ['pointerup', leve], ['pointercancel', annule], ['click', clic]];
  for (const [t, f] of ecoutes) bouton.addEventListener(t, f);
  return () => { for (const [t, f] of ecoutes) bouton.removeEventListener(t, f); };
}
