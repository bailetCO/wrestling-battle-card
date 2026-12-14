// Écran « Remets ton téléphone droit » (#tourner, index.html et style.css).
// Correction du 14/12/2026 (retour de Corentin) : la règle CSS « orientation: landscape » compare la largeur
// et la hauteur de la zone visible ; quand le clavier s'ouvre (choix du pseudo d'un nouveau joueur), cette
// zone devient plus large que haute et l'écran recouvrait le jeu alors que le téléphone était droit.
// On se fie maintenant à l'orientation réelle du téléphone, et jamais pendant une saisie au clavier.

export interface EtatOrientation {
  /** screen.orientation.type (« portrait-primary », « landscape-primary »…), s'il existe. */
  type?: string | null;
  /** Ancien window.orientation (0, 90, -90, 180), s'il existe (vieux iPhone). */
  angle?: number | null;
  /** Repli : la règle CSS « orientation: landscape » de la zone visible. */
  zonePaysage: boolean;
  /** Un champ de saisie a le doigt (clavier ouvert). */
  saisie: boolean;
}

/** Vrai quand le téléphone est réellement tourné en paysage. */
export function telephoneEnPaysage(e: EtatOrientation): boolean {
  if (e.saisie) return false; // clavier ouvert : la zone visible ment, on ne bloque jamais une saisie
  if (e.type) return e.type.startsWith('landscape');
  if (typeof e.angle === 'number') return Math.abs(e.angle) === 90;
  return e.zonePaysage;
}

function enSaisie(): boolean {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;
}

/** Pose ou retire la classe « paysage » sur <html> ; le style décide ensuite (petits écrans tactiles). */
export function surveillerOrientation(): void {
  const mq = window.matchMedia('(orientation: landscape)');
  const maj = () => {
    const w = window as unknown as { orientation?: number };
    const paysage = telephoneEnPaysage({
      type: screen.orientation?.type ?? null,
      angle: typeof w.orientation === 'number' ? w.orientation : null,
      zonePaysage: mq.matches,
      saisie: enSaisie(),
    });
    document.documentElement.classList.toggle('paysage', paysage);
  };
  screen.orientation?.addEventListener?.('change', maj);
  window.addEventListener('orientationchange', maj);
  window.addEventListener('resize', maj);
  document.addEventListener('focusin', maj);
  document.addEventListener('focusout', () => setTimeout(maj, 0));
  maj();
}
