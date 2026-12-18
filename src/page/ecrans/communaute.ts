// Fenêtre « Communauté » à l'ouverture du jeu (02/12/2026, demande de Corentin) : juste après « Quoi de neuf »,
// une fois par jour (et à chaque palier franchi), pour les joueurs qui ont passé la 1re étape. Nombre de
// joueurs ayant joué et en ligne ; Darius et Cocoach de plus en plus contents ; bouton pour partager le jeu.

import { REGLES } from '../../moteur';
import { INSTAGRAM_JEU, REPLIQUES_COMMUNAUTE, aMontrer, lireCommunaute, palierDe, texteCommunaute } from '../communaute';
import { jourParis } from '../phrases-chargement';
import { portraitPersonnage } from '../portrait';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';
import { icone } from './icones';
import { partagerLien } from './parrainage';
import { lireJoueursEnLigne } from '../joueurs-en-ligne';
import { ajouterAmi } from '../parrainage';
import { sauver } from '../collection';

const CLE = 'wbc-communaute-vue';
const lireVu = (): { jour: string; palier: number } | null => { try { return JSON.parse(localStorage.getItem(CLE) ?? 'null'); } catch { return null; } };
const noterVu = (v: { jour: string; palier: number }) => { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch { /* navigation privée */ } };

const bulle = (qui: 'darius' | 'cocoach', humeur: string, texte: string) =>
  `<section class="darius-bulle"><span class="db-medaillon">${portraitPersonnage(qui, humeur as never)}</span><p class="db-texte"><b>${qui === 'darius' ? 'Darius' : 'Cocoach'}</b>${echap(texte)}</p></section>`;

// Attend qu'aucune fenêtre ne soit ouverte (par exemple « Quoi de neuf ») avant d'ouvrir la sienne.
function quandLibre(f: () => void, essais = 120) {
  if (!document.querySelector('.voile, .scene-dialogue, .revelation')) { f(); return; }
  if (essais > 0) setTimeout(() => quandLibre(f, essais - 1), 500);
}

let demandee = false; // une lecture par ouverture du jeu

export async function montrerCommunaute() {
  if (demandee || (S.collection.histoire?.etape ?? 0) < 1) return; // après la 1re étape
  demandee = true;
  const c = await lireCommunaute();
  if (!c) return;
  const palier = palierDe(c.joueurs);
  const jour = jourParis(Date.now());
  const { montrer, fete } = aMontrer(jour, palier, lireVu());
  if (!montrer) return;
  quandLibre(() => {
    if (S.partie || S.mode === 'ligne' || !['', '#', '#menu', '#accueil'].includes(location.hash)) return; // pas pendant un combat
    noterVu({ jour, palier });
    const r = REPLIQUES_COMMUNAUTE[Math.min(palier, REPLIQUES_COMMUNAUTE.length - 1)];
    const seuil = REGLES.communaute.paliers[palier];
    const f = ouvrirFenetre(`
      <img class="communaute-banniere" src="${import.meta.env?.BASE_URL ?? './'}ui/evenements/communaute.webp" alt="" aria-hidden="true">
      <h2>${fete ? `🎉 On vient de passer les ${seuil.toLocaleString('fr-FR')} joueurs !` : 'La communauté Wrestling Battle Card'}</h2>
      <div class="tb-chiffres communaute-chiffres">
        <div class="tb-chiffre"><small>Joueurs ayant joué</small><b>${c.joueurs.toLocaleString('fr-FR')}</b><small>🤼 depuis le lancement</small></div>
        <div class="tb-chiffre"><small>En ligne maintenant</small><b>${Math.max(1, c.enLigne).toLocaleString('fr-FR')}</b><small>🟢 toi compris</small></div>
      </div>
      <div class="communaute-voir"><button class="secondaire" data-voir-joueurs>${icone('en-ligne')} Voir les joueurs en ligne</button></div>
      ${bulle('darius', r.darius[0], texteCommunaute(r.darius[1], c.joueurs))}
      ${bulle('cocoach', r.cocoach[0], texteCommunaute(r.cocoach[1], c.joueurs))}
      <p class="note etat-partage" role="status"></p>
      <div class="fin-boutons"><button class="principal" data-partager-jeu>Partager le jeu</button>
        <a class="secondaire lien-bouton" href="${INSTAGRAM_JEU}" target="_blank" rel="noopener">Suivre le jeu sur Instagram</a>
        <button class="lien" data-fermer>Plus tard</button></div>
      <p class="note communaute-insta">Un abonnement, un like, un partage : c'est le meilleur moyen de soutenir le créateur du jeu 🙏</p>`, true);
    f.querySelector('[data-partager-jeu]')!.addEventListener('click', async () => {
      const etat = f.querySelector<HTMLElement>('.etat-partage')!;
      const res = await partagerLien();
      etat.textContent = res === 'copie' ? 'Lien copié : colle-le dans un message !' : res === 'partage' ? 'Merci de faire grandir la communauté !' : '';
    });
    f.querySelectorAll('[data-fermer]').forEach((b) => b.addEventListener('click', () => fermerFenetre()));
    f.querySelector('[data-voir-joueurs]')!.addEventListener('click', () => void fenetreJoueursEnLigne());
  });
}

// Joueurs en ligne (02/12/2026) : pseudo, niveau, « Ajouter en ami » (ou « ✓ Ami »).
export async function fenetreJoueursEnLigne() {
  const fen = ouvrirFenetre('<div class="jl-contenu"><h2>Joueurs en ligne</h2><p class="note">Chargement…</p></div>', true);
  const l = await lireJoueursEnLigne();
  const f = fen.querySelector<HTMLElement>('.jl-contenu');
  if (!f || !f.isConnected) return;
  const ami = (id: string) => !!S.collection.amis[id];
  f.innerHTML = `<h2>Joueurs en ligne <small>${l.length}</small></h2>
    ${l.length ? `<ul class="liste-en-ligne">${l.map((j, i) => `<li><span>🟢 <b>${echap(j.pseudo)}</b> <small>niveau ${j.niveau}</small></span>${ami(j.idCoach) ? '<span class="note">✓ Ami</span>' : `<button class="secondaire" data-ami="${i}">Ajouter en ami</button>`}</li>`).join('')}</ul>`
      : '<p class="note">Personne d\'autre pour l\'instant. Reviens un peu plus tard, ou invite un ami !</p>'}
    <p class="note">Tu peux te cacher de cette liste dans le Profil.</p>
    <div class="fin-boutons"><button class="lien" data-fermer>Fermer</button></div>`;
  f.querySelectorAll<HTMLButtonElement>('[data-ami]').forEach((b) => b.addEventListener('click', () => {
    const j = l[Number(b.dataset.ami)];
    ajouterAmi(S.collection, j.idCoach, j.pseudo);
    sauver(S.collection);
    b.outerHTML = '<span class="note">✓ Ami</span>';
  }));
  f.querySelectorAll('[data-fermer]').forEach((b) => b.addEventListener('click', () => fermerFenetre()));
}
