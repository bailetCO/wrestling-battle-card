// Chronomètre fixe à l'écran (01/12/2026, demande de Corentin) : choix de la carte (30 s) et choix de
// l'action en combat (10 s, 20 s pour une séquence). Légèrement transparent pour laisser voir dessous.
// Un seul chronomètre à la fois ; il est rattaché à une échéance (redessiner l'écran ne le relance pas).

let el: HTMLElement | null = null;
let minuterie: ReturnType<typeof setInterval> | undefined;
let cleActive = '';

export function arreterChrono() {
  clearInterval(minuterie);
  minuterie = undefined;
  el?.remove();
  el = null;
  cleActive = '';
}

// Lance (ou garde) le chronomètre `cle` qui finit à `fin` (heure en ms) ; `auBout` est appelé une fois.
export function chrono(cle: string, fin: number, libelle: string, auBout: () => void) {
  if (cle !== cleActive) arreterChrono();
  cleActive = cle;
  if (!el) {
    el = document.createElement('div');
    el.className = 'chrono-fixe';
    el.setAttribute('role', 'timer');
    document.body.append(el);
  }
  const maj = () => {
    const reste = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
    if (el) {
      el.innerHTML = `<span class="chrono-libelle">${libelle}</span><b>${reste}</b>`;
      el.classList.toggle('urgent', reste <= 5);
    }
    if (reste <= 0) { arreterChrono(); auBout(); }
  };
  clearInterval(minuterie);
  minuterie = setInterval(maj, 250);
  maj();
}
