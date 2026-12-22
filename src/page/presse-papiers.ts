// Copier un texte dans le presse-papiers (sorti du tableau de bord le 22/12/2026 pour le diagnostic de la Pause, lot F2.1d).
// D'abord l'accès moderne (https et localhost) ; s'il est refusé ou absent (le serveur de développement ouvert en http sur
// l'iPhone, d'anciens Safari), une zone de texte sélectionnée et la commande « copier ». À appeler tout de suite dans le
// geste de l'utilisateur (le clic), avec le texte déjà prêt : Safari refuse une copie faite après une attente.

export async function copierTexte(t: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* repli ci-dessous */ }
  const z = document.createElement('textarea');
  z.value = t; z.setAttribute('readonly', ''); z.style.position = 'fixed'; z.style.opacity = '0';
  document.body.appendChild(z); z.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  z.remove();
  return ok;
}
