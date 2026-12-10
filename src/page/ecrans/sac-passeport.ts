// Le passeport de coach (Corentin, 10/12/2026 ; règles : src/moteur/hall.ts). Six cases, une par aventure du Hall
// d'accueil : le tampon est posé au premier embarquement, avec sa date. Un bloc à part, montré dans le Sac (bouton
// « Sac » de la barre du bas) et dans le hall (bouton « Passeport », guichet ouvert).
// Les tampons sont dessinés en code en attendant leurs images (voir docs/monde-ouvert/decisions-suite.md).
import { AVENTURES, casesPasseport, dateTampon, nbTampons, type EtatHall } from '../../moteur';
import { echap } from './commun';
import { picto } from './hall-pictos';

/** La page du passeport : son titre, le nom du coach, le compte des tampons, puis les six cases. `pose` : le tampon
 * de cette aventure vient d'être posé (il arrive avec son animation). */
export function htmlPasseport(hall: EtatHall | undefined, coach: string | null | undefined, pose: string | null = null): string {
  const n = nbTampons(hall);
  return `<section class="hp-passeport" data-passeport aria-label="Passeport de coach : ${n} tampon${n > 1 ? 's' : ''} sur ${AVENTURES.length}">
    <h5>Passeport de coach<small>${echap(coach || 'Coach')} · ${n} / ${AVENTURES.length}</small></h5>
    <div class="hp-tampons">${casesPasseport(hall).map(({ aventure: a, jour }) => `<div class="hp-tp${jour ? ' fait' : ''}${pose === a.id ? ' pose' : ''}" data-tampon="${a.id}" style="--g:${a.couleur};--g2:${a.fonce}"><span>${picto(a.picto)}</span>${jour ? `${echap(a.code)} · ${echap(dateTampon(jour))}` : echap(a.court)}</div>`).join('')}</div>
  </section>`;
}

/** Le bloc « Passeport de coach » de la fenêtre du Sac. */
export function htmlPasseportSac(hall: EtatHall | undefined, coach: string | null | undefined): string {
  return `
    <h3 class="sac-titre">Passeport de coach</h3>
    <div class="hp-sac">${htmlPasseport(hall, coach)}
      <p class="note sac-note">Un tampon par aventure du Hall WBC, posé à ton premier embarquement. Pour retourner au hall : la piste de l’Île principale, ou Menus.</p>
    </div>`;
}
