// Questions de JARVIS à l'administrateur (03/12/2026, demande de Corentin) : quand /signalement a besoin de sa
// validation ou d'une précision, une fenêtre prioritaire s'ouvre dans son jeu (comme « Quoi de neuf », par-dessus
// le reste) avec les choix possibles et « Autre » à écrire. Pour la quitter sans répondre, il faut appuyer deux
// fois sur « Retour » ou « Suivant ». Les questions restent dans le tableau de bord, où l'on peut répondre plus
// tard. Quand la modification est en ligne, la même fenêtre prévient Corentin et propose de recharger le jeu.

import { S, echap } from './commun';
import { adminConnu } from '../admin';
import { lireQuestions, marquerVue, repondreQuestion } from '../questions-jarvis';
import { AUTRE, LIMITES_QUESTION, aMontrer, prochainPassage, texteAttente, texteReponse, validerReponse, type QuestionJarvis } from '../../../functions/src/questions-jarvis-regles';
import { REGLES } from '../../moteur';
import { visageJarvis } from '../support';

const SURVEILLANCE_MS = 5 * 60 * 1000;
const dejaMontrees = new Set<string>(); // une fois par ouverture du jeu (elles restent dans le tableau de bord)

// À l'ouverture du jeu puis toutes les 5 minutes : questions en attente et modifications en ligne pas encore vues.
// Jamais pendant un combat : la fenêtre attend la vérification suivante.
export function surveillerQuestionsJarvis() {
  const verifier = async () => {
    if (!adminConnu() || document.querySelector('.voile-jarvis')) return;
    if (S.partie || S.mode === 'ligne') return;
    const l = aMontrer(await lireQuestions().catch(() => [])).filter((q) => !dejaMontrees.has(q.id));
    if (!l.length || S.partie || document.querySelector('.voile-jarvis')) return;
    l.forEach((q) => dejaMontrees.add(q.id));
    fenetreQuestionsJarvis(l);
  };
  window.setTimeout(() => void verifier(), 4000); // après l'écran de chargement
  window.setInterval(() => void verifier(), SURVEILLANCE_MS);
}

// Le formulaire de réponse (fenêtre et tableau de bord) : les choix, « Autre » et sa case, « Envoyer ».
export function formulaireReponse(q: QuestionJarvis): string {
  const coche = (i: number) => (q.reponseChoix === i ? 'checked' : '');
  return `<form class="qj-form">
    <div class="qj-choix">${q.choix.map((c, i) => `<label class="qj-option"><input type="radio" name="qj-${q.id}" value="${i}" ${coche(i)}><span><b>${String.fromCharCode(65 + i)}.</b> ${echap(c)}</span></label>`).join('')}
      <label class="qj-option"><input type="radio" name="qj-${q.id}" value="${AUTRE}" ${coche(AUTRE)}><span><b>Autre</b> (j'écris ma réponse)</span></label></div>
    <textarea name="qj-texte" rows="3" maxlength="${LIMITES_QUESTION.reponseMax}" placeholder="Ta réponse ou une précision (facultatif, sauf pour « Autre »)">${echap(q.reponseTexte)}</textarea>
    <button class="principal" type="submit">${q.reponseChoix === null ? 'Envoyer ma réponse' : 'Changer ma réponse'}</button>
    <p class="note qj-msg" role="status"></p></form>`;
}

// Branche le formulaire : envoie la réponse, puis `fini` (la question est à jour).
export function brancherReponse(racine: HTMLElement, q: QuestionJarvis, fini: (q: QuestionJarvis) => void) {
  const form = racine.querySelector<HTMLFormElement>('.qj-form')!;
  const msg = form.querySelector<HTMLElement>('.qj-msg')!;
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const coche = form.querySelector<HTMLInputElement>('input[type=radio]:checked');
    const texte = form.querySelector<HTMLTextAreaElement>('[name="qj-texte"]')!.value;
    const v = validerReponse(coche ? Number(coche.value) : NaN, texte, q.choix.length);
    if (typeof v === 'string') { msg.textContent = v; return; }
    const bouton = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
    bouton.disabled = true; msg.textContent = 'Envoi…';
    if (!(await repondreQuestion(q.id, v.choix, v.texte))) { bouton.disabled = false; msg.textContent = 'Ça n\'a pas marché (JARVIS l\'a peut-être déjà prise). Recharge le tableau de bord.'; return; }
    fini({ ...q, statut: 'repondu', reponseChoix: v.choix, reponseTexte: v.texte });
  });
}

// Fenêtre prioritaire, une question (ou une modification en ligne) à la fois.
export function fenetreQuestionsJarvis(liste: QuestionJarvis[]) {
  if (!liste.length) return;
  document.querySelector('.voile-jarvis')?.remove();
  const voile = document.createElement('div');
  voile.className = 'voile-jarvis';
  document.body.appendChild(voile);
  let i = 0;
  const fermer = () => voile.remove();
  const aller = (j: number) => { if (j < 0 || j >= liste.length) fermer(); else { i = j; afficher(); } };
  const afficher = () => {
    const q = liste[i];
    const fait = q.statut === 'fait';
    voile.innerHTML = `<div class="fenetre qj-fenetre" role="dialog" aria-modal="true" aria-label="Question de JARVIS">
      <p class="qj-haut"><img src="${visageJarvis(fait ? 'fier' : 'reflechit')}" alt="JARVIS" width="56" height="56"><span><small>${fait ? 'JARVIS · modification en ligne' : 'JARVIS a besoin de toi'}${liste.length > 1 ? ` · ${i + 1} / ${liste.length}` : ''}</small><b>${echap(q.titre)}</b></span></p>
      ${fait
        ? `<p class="qj-question">✅ ${echap(q.resultat)}</p><p class="note">Version ${echap(q.version)}. Recharge le jeu pour la voir.</p>
           <button class="principal" data-recharger>Recharger le jeu</button>`
        : `<p class="qj-question">${echap(q.question)}</p>${formulaireReponse(q)}`}
      <div class="qj-nav"><button class="secondaire" data-nav="-1">Retour</button><button class="secondaire" data-nav="1">${i === liste.length - 1 ? 'Fermer' : 'Suivant'}</button></div>
      ${fait ? '' : '<p class="note">Sans réponse, la question reste dans ton tableau de bord (Questions de JARVIS).</p>'}
    </div>`;
    if (fait) {
      voile.querySelector('[data-recharger]')!.addEventListener('click', async () => { await marquerVue(q.id); location.reload(); });
    } else {
      brancherReponse(voile, q, (r) => {
        liste[i] = r;
        voile.querySelector('.qj-msg')!.textContent = '✓ Réponse envoyée : JARVIS s\'en occupe au prochain passage.';
        window.setTimeout(() => aller(i + 1), 1200);
      });
    }
    // Quitter sans avoir répondu : deux appuis sur « Retour » ou « Suivant » (le bouton change de couleur au 1er).
    voile.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach((b) => b.addEventListener('click', () => {
      const sens = Number(b.dataset.nav);
      const enAttente = liste[i].statut === 'attente';
      if (enAttente && !b.dataset.confirme) {
        voile.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach((x) => { delete x.dataset.confirme; });
        b.dataset.confirme = '1';
        b.textContent = 'Sans répondre ? Appuie encore';
        return;
      }
      if (fait) void marquerVue(q.id);
      aller(i + sens);
    }));
  };
  afficher();
}

// ---------- Tableau de bord : bloc « Questions de JARVIS » ----------

const ETATS: Record<QuestionJarvis['statut'], string> = { attente: '❓ À répondre', repondu: '✓ Répondu', 'en-cours': '⚙️ JARVIS s\'en occupe', fait: '✅ En ligne' };

// Compte à rebours jusqu'au prochain passage automatique de /signalement (03/12/2026, demande de Corentin).
function minuterie(): string {
  return '<p class="qj-prochain" role="timer">⏱️ Prochain passage de JARVIS (/signalement) : <b class="qj-dans"></b></p>';
}
function brancherMinuterie(zone: HTMLElement) {
  const P = REGLES.jarvisPassage;
  const maj = () => {
    const el = zone.querySelector<HTMLElement>('.qj-dans');
    if (!el) return false;
    const t = prochainPassage(Date.now(), P.minute, P.intervalleMin);
    const heure = new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
    el.textContent = `${texteAttente(t - Date.now())} (à ${heure})`;
    return true;
  };
  maj();
  const id = window.setInterval(() => { if (!zone.isConnected || !maj()) window.clearInterval(id); }, 15_000);
}

export function remplirQuestionsJarvis(zone: HTMLElement) {
  zone.innerHTML = '<section class="bloc tb-bloc"><h2>Questions de JARVIS</h2><p class="note">Chargement…</p></section>';
  void lireQuestions().then((l) => {
    if (!zone.isConnected) return;
    const attente = l.filter((q) => q.statut === 'attente').length;
    zone.innerHTML = `<section class="bloc tb-bloc"><details${attente ? ' open' : ''}><summary><h2>Questions de JARVIS <small>${attente ? `${attente} à répondre` : l.length}</small></h2>${minuterie()}</summary>
      ${l.length ? `<p class="note">Posées par /signalement quand il traite un de tes signalements. Tu peux changer ta réponse tant que JARVIS ne l'a pas prise.</p><ul class="tb-photos">${l.map((q, k) => `<li class="tb-photo qj-ligne" data-k="${k}">
        <p><b>${echap(q.titre)}</b> · <i>${ETATS[q.statut]}</i></p>
        ${q.question ? `<p>${echap(q.question)}</p>` : ''}
        ${q.statut === 'attente' || q.statut === 'repondu' ? formulaireReponse(q) : ''}
        ${q.statut === 'en-cours' ? `<p class="note">Ta réponse : ${echap(texteReponse(q))}${q.resultat ? `<br>${echap(q.resultat)}` : ''}</p>` : ''}
        ${q.statut === 'fait' ? `<p class="note">${q.reponseChoix !== null ? `Ta réponse : ${echap(texteReponse(q))}<br>` : ''}✅ ${echap(q.resultat)} (version ${echap(q.version)})</p>` : ''}
      </li>`).join('')}</ul>` : '<p class="note">Aucune question pour l\'instant.</p>'}</details></section>`;
    brancherMinuterie(zone);
    zone.querySelectorAll<HTMLElement>('.qj-ligne').forEach((li) => {
      const q = l[Number(li.dataset.k)];
      if (li.querySelector('.qj-form')) brancherReponse(li, q, () => remplirQuestionsJarvis(zone));
    });
  }).catch(() => {
    if (!zone.isConnected) return;
    zone.innerHTML = `<section class="bloc tb-bloc"><h2>Questions de JARVIS</h2>${minuterie()}<p class="note">Lecture impossible pour le moment (règles Firebase pas encore en ligne ?).</p></section>`;
    brancherMinuterie(zone);
  });
}
