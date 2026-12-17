// Le passeport de coach (Corentin, 10/12/2026 ; règles : src/moteur/hall.ts). Six cases, une par aventure du Hall
// d'accueil : le tampon est posé au premier embarquement, avec sa date. Un bloc à part, montré dans le Sac (bouton
// « Sac » de la barre du bas) et dans le hall (bouton « Passeport », guichet ouvert).
// Les tampons sont dessinés en code en attendant leurs images (voir docs/monde-ouvert/decisions-suite.md).
import { AVENTURES, REGLES, casesPasseport, dateTampon, nbTampons, type EtatHall } from '../../moteur';
import { echap } from './commun';
import { tamponNexus } from '../../moteur/nexus';
import { picto } from './hall-pictos';

/** La page du passeport : son titre, le nom du coach, le compte des tampons, puis les six cases. `pose` : le tampon
 * de cette aventure vient d'être posé (il arrive avec son animation). `champions` : les aventures dont le joueur est le
 * champion (Saint-Barth : la mission 20, src/moteur/traces.ts) ; leur tampon porte l'étoile « Champion ». */
export function htmlPasseport(hall: EtatHall | undefined, coach: string | null | undefined, pose: string | null = null, champions: readonly string[] = []): string {
  const n = nbTampons(hall);
  return `<section class="hp-passeport" data-passeport aria-label="Passeport de coach : ${n} tampon${n > 1 ? 's' : ''} sur ${AVENTURES.length}">
    <h5>Passeport de coach<small>${echap(coach || 'Coach')} · ${n} / ${AVENTURES.length}</small></h5>
    <div class="hp-tampons">${casesPasseport(hall).map(({ aventure: a, jour }) => `<div class="hp-tp${jour ? ' fait' : ''}${pose === a.id ? ' pose' : ''}${champions.includes(a.id) ? ' champion' : ''}" data-tampon="${a.id}" style="--g:${a.couleur};--g2:${a.fonce}"><span>${picto(a.picto)}${champions.includes(a.id) ? '<i class="hp-champion" aria-label="Champion">★</i>' : ''}</span>${jour ? `${echap(a.code)} · ${echap(dateTampon(jour))}` : echap(a.court)}${champions.includes(a.id) ? '<b class="hp-champion-mot">Champion</b>' : ''}</div>`).join('')}</div>
    ${htmlTamponNexus(hall, pose)}
  </section>`;
}

/** Le tampon « Online » du Nexus WBC (17/12/2026), à part des six guichets : seulement une fois parti vers le Nexus. */
function htmlTamponNexus(hall: EtatHall | undefined, pose: string | null): string {
  const jour = tamponNexus(hall), T = REGLES.hall.online.nexus.tampon;
  if (!jour) return '';
  return `<div class="hp-nexus${pose === T.id ? ' pose' : ''}" data-tampon="${T.id}"><span>${echap(T.court)}</span>${echap(T.code)} · ${echap(dateTampon(jour))}</div>`;
}

/** Le bloc « Passeport de coach » de la fenêtre du Sac. */
export function htmlPasseportSac(hall: EtatHall | undefined, coach: string | null | undefined, champions: readonly string[] = []): string {
  return `
    <h3 class="sac-titre">Passeport de coach</h3>
    <div class="hp-sac">${htmlPasseport(hall, coach, null, champions)}
      <p class="note sac-note">Un tampon par aventure du Hall WBC, posé à ton premier embarquement. Pour retourner au hall : la piste de l’Île principale, ou Menus.</p>
    </div>`;
}

/** Le carnet de voyage WATW que Cocoach confie au champion de Saint-Barth (Corentin, 13/12/2026 ; REGLES.traces.carnet) :
 * une page par destination du tour du monde ; une page remplie montre son anecdote, les autres attendent, grisées. */
export function htmlCarnetWatw(pages: readonly { id: string; nom: string; anecdote?: string; remplie: boolean }[] | null): string {
  if (!pages) return '';
  const K = REGLES.traces.carnet, n = pages.filter((p) => p.remplie).length;
  return `
    <h3 class="sac-titre">${echap(K.titre)} <small>${n} / ${pages.length}</small></h3>
    <section class="cw-carnet" data-carnet-watw aria-label="${echap(K.titre)} : ${n} page${n > 1 ? 's' : ''} sur ${pages.length}">
      <p class="cw-sous">${echap(K.sousTitre)}</p>
      <ol class="cw-pages">${pages.map((p) => `<li class="cw-page${p.remplie ? ' remplie' : ''}" data-page="${echap(p.id)}"><b>${echap(p.nom)}</b>${p.remplie && p.anecdote ? `<p>${echap(p.anecdote)}</p>` : ''}</li>`).join('')}</ol>
    </section>`;
}
