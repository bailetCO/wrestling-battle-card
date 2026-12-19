// La fiche de l'adversaire avant le match (Corentin, 19/12/2026, maquette https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5,
// section 2), en Prime Time : les deux cartes face à face, le badge du club et le pseudo de chacun, le mode sous le « VS »,
// l'enjeu en une phrase et « Lutter ▸ » avec son compte à rebours. Elle remplace l'écran de chargement d'avant le combat :
// le combat est déjà prêt dessous, il apparaît quand la fiche s'efface (au bout de 3 s, ou tout de suite avec « Lutter »).
// Les règles (quand la montrer, quelle phrase) : src/moteur/avant-match.ts ; les textes : REGLES.primeTime.avantMatch.
import '../avant-match.css';
import { REGLES, menuCouche, type DefLutteur } from '../../moteur';
import { ficheAvantMatchVoulue, codeNation, texteAvantMatch, type ContexteMatch } from '../../moteur/avant-match';
import { NOM_RARETE, faceCarte } from '../carte';
import { COULEURS_NATION } from '../portrait';
import { niveauCompte } from '../collection';
import { PAR_NATION, etapeArene } from '../arene';
import { adversaireRejeu } from '../personnage-quetes';
import { jouer } from '../son';
import { puissanceDe } from './filtres';
import { badgeTag, monBadge } from './tag-club';
import { S, echap, moiNom } from './commun';

const A = REGLES.primeTime.avantMatch;
const remplir = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

// La situation du combat solo qui commence (lue une fois que le lanceur a posé ses drapeaux : S.defiCreateur, S.ordiEnLigne…).
function contexteSolo(): ContexteMatch {
  const ctx = S.areneCtx, e = S.partie?.etat;
  if (S.ordiEnLigne) return { type: 'classe' };
  if (S.defiCreateur) return { type: 'defiCreateur' };
  if (S.defiJour) return { type: 'defiJour' };
  if (S.interclubEnCours) return { type: 'interclub' };
  if (ctx?.type === 'boss') return { type: 'revanche', nation: ctx.nation, chance: REGLES.arene.chanceCarteBoss };
  if (ctx?.type === 'perso') return { type: 'perso', nation: ctx.nation || adversaireRejeu(S.collection)?.nation || '' };
  if (ctx?.type === 'progression') {
    const etape = etapeArene(S.collection);
    if (etape.nation) return { type: 'carriere', nation: etape.nation.id, rang: etape.rang + 1, total: PAR_NATION };
  }
  if (e?.rapide) return { type: 'entrainement' };
  return { type: 'combat' };
}

const rarete = (d: DefLutteur) => NOM_RARETE[d.niveau ?? d.rarete];

function cote(def: DefLutteur, badge: string, pseudo: string, info: string, camp: 'moi' | 'lui'): string {
  const niveau = def.niveau ?? def.rarete;
  return `
    <div class="am-cote am-${camp}">
      <div class="am-carte">${faceCarte(def, niveau, { mini: true, puissance: puissanceDe(def, niveau) })}</div>
      <b class="am-pseudo">${badge}<span>${echap(pseudo)}</span></b>
      <span class="am-info">${echap(info)}</span>
    </div>`;
}

// Couche la fiche quand le téléphone est tenu debout (comme les écrans Prime Time : coucherEcran, menu-principal.ts).
function coucher(el: HTMLElement): () => void {
  const orienter = () => {
    const L = document.documentElement.clientWidth, H = window.innerHeight;
    const couche = menuCouche(L, H);
    el.classList.toggle('am-couche', couche);
    el.style.width = couche ? `${H}px` : '';
    el.style.height = couche ? `${L}px` : '';
    el.style.transform = couche ? `translateX(${L}px) rotate(90deg)` : '';
  };
  orienter();
  window.addEventListener('resize', orienter);
  return () => window.removeEventListener('resize', orienter);
}

/**
 * Montre la fiche avant un combat de cartes, si ce combat en a une (combat solo ou en ligne, hors tutoriel, essai,
 * combat auto et monde ouvert). Rend faux sinon : l'appelant garde alors son écran de chargement.
 */
export function montrerAvantMatch(auto = false): boolean {
  const ligne = S.mode === 'ligne';
  const monde = !ligne && !!S.partie?.etat.monde;
  if (!ficheAvantMatchVoulue({ tuto: S.tuto, essai: !ligne && !!S.essaiSolo, auto, monde })) return false;
  if (ligne ? !S.vueLigne?.etat : !S.partie) return false;
  document.querySelector('.am-fiche')?.remove();
  const el = document.createElement('div');
  el.className = 'am-fiche';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Avant le match');
  document.body.append(el);
  const defaire = coucher(el);
  let minuteur = 0, fini = false;
  const fermer = () => {
    if (fini) return;
    fini = true;
    clearInterval(minuteur);
    defaire();
    window.removeEventListener('hashchange', fermer);
    el.classList.add('am-fin');
    setTimeout(() => el.remove(), 200);
  };
  window.addEventListener('hashchange', fermer);
  // Rempli juste après : le lanceur du combat pose ses drapeaux (défi, classé…) aussitôt après `lancer`.
  queueMicrotask(() => {
    if (fini) return;
    const e = ligne ? S.vueLigne?.etat : S.partie?.etat;
    if (!e) return fermer();
    const moi = e.joueurs[S.HUMAIN].def, lui = e.joueurs[S.ORDI].def;
    const { mode, enjeu } = texteAvantMatch(ligne ? { type: S.adversaireInconnu ? 'classe' : 'amis' } : contexteSolo());
    const code = codeNation(lui.nation);
    const couleurs = COULEURS_NATION[lui.nation];
    const badgeLui = ligne ? '' : code ? badgeTag(code, [couleurs.fond, couleurs.liseré]) : '';
    const pseudoLui = ligne ? S.vueLigne?.amiCoach || A.ami : lui.nom;
    const infoMoi = `${remplir(A.infos.niveau, { n: niveauCompte(S.collection) })} · ${rarete(moi)}`;
    const infoLui = ligne || !lui.style ? rarete(lui) : `${rarete(lui)} · ${remplir(A.infos.style, { style: lui.style })}`;
    el.innerHTML = `
      <div class="am-face">
        ${cote(moi, monBadge(), moiNom(), infoMoi, 'moi')}
        <div class="am-milieu"><span class="am-vs">${A.vs}</span><span class="am-mode">${echap(mode)}</span></div>
        ${cote(lui, badgeLui, pseudoLui, infoLui, 'lui')}
      </div>
      <div class="am-bas">
        <p class="am-enjeu"><small>${A.titreEnjeu}</small><b>${echap(enjeu)}</b></p>
        <button type="button" class="am-lutter" data-lutter>${A.lutter} <small data-reste>${Math.ceil(A.dureeMs / 1000)}</small></button>
      </div>`;
    const reste = el.querySelector<HTMLElement>('[data-reste]')!;
    const fin = Date.now() + A.dureeMs;
    minuteur = window.setInterval(() => {
      const s = Math.ceil((fin - Date.now()) / 1000);
      if (s <= 0) return fermer();
      reste.textContent = String(s);
    }, 200);
    el.querySelector('[data-lutter]')!.addEventListener('click', () => { jouer('clic'); fermer(); });
  });
  return true;
}
