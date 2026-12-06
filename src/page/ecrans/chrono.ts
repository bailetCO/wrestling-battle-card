// Chronomètre (01/12/2026, demande de Corentin) : choix de la carte (30 s) et choix de l'action en combat
// (15 s, 20 s pour une séquence). Un seul chronomètre à la fois ; il est rattaché à une échéance
// (redessiner l'écran ne le relance pas).
// Refonte du combat (05/12/2026, maquette validée par Corentin) : pendant le combat, il se loge sous le
// « VS », entre les deux barres d'endurance (.chrono-place), avec un anneau qui se vide. Ailleurs (choix
// de la carte), il reste en haut de l'écran (.chrono-fixe). Les REGLES.chrono.urgent dernières secondes :
// le chrono grossit et devient rouge, chaque seconde « frappe » (+ petite vibration sur Android), les bords
// de l'écran rougissent et « Choisis vite ! » rebondit au milieu des 4 actions (body.chrono-urgent).

import { REGLES } from '../../moteur';

let el: HTMLElement | null = null;
let minuterie: ReturnType<typeof setInterval> | undefined;
let cleActive = '';
let duree = 1; // durée totale (ms), pour l'anneau
let derniere = -1; // dernière seconde affichée (pour la « frappe » et la vibration)

export function arreterChrono() {
  clearInterval(minuterie);
  minuterie = undefined;
  el?.remove();
  el = null;
  cleActive = '';
  derniere = -1;
  document.querySelectorAll('.chrono-place').forEach((p) => { p.innerHTML = ''; });
  document.body.classList.remove('chrono-urgent');
}

// Lance (ou garde) le chronomètre `cle` qui finit à `fin` (heure en ms) ; `auBout` est appelé une fois.
export function chrono(cle: string, fin: number, libelle: string, auBout: () => void) {
  if (cle !== cleActive) { arreterChrono(); duree = Math.max(1, fin - Date.now()); }
  else duree = Math.max(duree, fin - Date.now()); // fenêtre chronométrée : du temps en plus
  cleActive = cle;
  const maj = () => {
    const ms = Math.max(0, fin - Date.now());
    const reste = Math.ceil(ms / 1000);
    const urgent = reste <= REGLES.chrono.urgent;
    const nouvelle = reste !== derniere;
    derniere = reste;
    // Fenêtre chronométrée ouverte (Vision de jeu, pile ou face) : le chrono reste en haut, visible par-dessus.
    const place = document.querySelector('.voile-chrono') ? null : document.querySelector<HTMLElement>('main.combat .chrono-place');
    if (!place) document.querySelectorAll('.chrono-place').forEach((p) => { p.innerHTML = ''; });
    document.body.classList.toggle('chrono-urgent', urgent && reste > 0);
    if (place) {
      el?.remove();
      el = null;
      let c = place.querySelector<HTMLElement>('.chrono-vs');
      if (!c) {
        place.innerHTML = `<div class="chrono-vs" role="timer"><b></b></div><small class="chrono-vs-libelle"></small>`;
        c = place.querySelector<HTMLElement>('.chrono-vs')!;
      }
      c.style.setProperty('--p', `${Math.round((ms / duree) * 1000) / 10}%`);
      c.setAttribute('aria-label', `${libelle} : ${reste} secondes`);
      place.classList.toggle('urgent', urgent);
      place.querySelector('small')!.textContent = libelle;
      const b = c.querySelector('b')!;
      if (b.textContent !== String(reste)) {
        b.textContent = String(reste);
        // Chaque seconde « frappe » : on relance l'animation du chiffre.
        if (urgent) { b.classList.remove('frappe'); void b.offsetWidth; b.classList.add('frappe'); }
      }
    } else {
      if (!el) {
        el = document.createElement('div');
        el.className = 'chrono-fixe';
        el.setAttribute('role', 'timer');
        document.body.append(el);
      }
      el.innerHTML = `<span class="chrono-libelle">${libelle}</span><b>${reste}</b>`;
      el.classList.toggle('urgent', urgent);
    }
    // Petite vibration à chaque seconde des dernières secondes (téléphones Android ; ignoré ailleurs).
    if (urgent && nouvelle && reste > 0) try { navigator.vibrate?.(REGLES.chrono.vibration); } catch { /* pas de vibreur */ }
    if (reste <= 0) { arreterChrono(); auBout(); }
  };
  clearInterval(minuterie);
  minuterie = setInterval(maj, 100);
  maj();
}
