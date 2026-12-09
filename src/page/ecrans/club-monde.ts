// Mon Club sur l'écran du monde (étape C de la refonte ; QCM de Corentin du 10/12/2026 : « un mélange des deux »).
// - Le mur des places : le blason et le niveau en haut, toutes les places du club en grille (un lutteur, une place
//   libre « + », ou une place fermée avec le niveau qui l'ouvre). On touche une place pour agir.
// - Le chemin du club (bouton « Paliers ») : les paliers de bas en haut, ceux franchis en vert, le club en or.
// Ici : seulement le dessin. Les gestes sont branchés dans monde.ts (fenetreClub), les règles restent celles du jeu
// (src/page/collection.ts : niveauClub, placesClub, recruter, libererPlace ; chiffres : REGLES.club).
import { REGLES, trouverLutteur } from '../../moteur';
import { MEDAILLES_PLAFOND, medaillesPourNiveau, medaillesPuissance } from '../../../functions/src/puissance-clan';
import { NOM_RARETE } from '../carte';
import { medaillesNiveauSuivant, niveauClub, niveauDeLaPlaceClub, placesClub } from '../collection';
import { niveauDe } from './accueil';
import { S, echap, vignette } from './commun';
import { puissanceDe } from './filtres';

const K = REGLES.club;
const fr = (n: number) => n.toLocaleString('fr-FR');

/** Les paliers du club, tirés de REGLES.club (les mêmes que sur l'ancienne page). `de`…`a` : les niveaux du palier. */
export interface PalierClub { de: number; a: number; titre: string; detail: string }
export function paliersDuClub(): PalierClub[] {
  const med = (n: number) => `${fr(medaillesPourNiveau(n))} médailles`, dernier = niveauDeLaPlaceClub(K.placesMax - 1);
  return [
    { de: K.niveauTournoiEquipe, a: K.niveauTournoiEquipe, titre: 'Tournoi par équipe', detail: `${med(K.niveauTournoiEquipe)} : le tournoi par équipe s’ouvre` },
    { de: K.niveauBooster, a: K.niveauMax, titre: `${K.boostersRaresParNiveau} booster rare par niveau`, detail: `du niveau ${K.niveauBooster} au niveau ${K.niveauMax}` },
    { de: K.niveauSaison, a: K.niveauSaison, titre: 'Saison sportive', detail: `${med(K.niveauSaison)} : la saison s’ouvre, ${K.niveauMax * K.placesParNiveau} places` },
    { de: K.placesEnPlus.depuis, a: dernier, titre: `Jusqu’à ${K.placesMax} places`, detail: `1 place tous les ${K.placesEnPlus.tousLes} niveaux, jusqu’au niveau ${dernier}` },
    { de: K.niveauPlafond, a: K.niveauPlafond, titre: 'Niveau maximum', detail: `${med(K.niveauPlafond)} : la puissance de ton pôle` },
  ];
}

const haut = (titre: string, mode: string) => `
  <div class="mp-haut"><h2>${echap(titre)}</h2>${mode}
    <button type="button" class="mp-aide-bouton" data-cm-aide aria-label="Explications">?</button>
    <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>`;
const AIDE = `<h3>Mon Club</h3><p class="note">Ton club monte de niveau avec tes médailles. Chaque niveau ouvre une place, puis une place tous les ${K.placesEnPlus.tousLes} niveaux, jusqu’à ${K.placesMax} lutteurs.</p>
  <p class="note">Un lutteur recruté reste utilisable partout : c’est seulement sa place dans le club. Touche une place libre pour recruter, un lutteur pour voir sa fiche, le changer ou libérer sa place.</p>`;
const volet = (ouvert: boolean) => (ouvert ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-cm-aide aria-label="Fermer les explications">✕</button>${AIDE}</div>` : '');

/** Le mur des places. `choisi` : le lutteur touché (ses boutons s'affichent en bas). */
export function dessinClub(choisi: string | null, aideOuverte: boolean): string {
  const c = S.collection, niv = niveauClub(c), places = placesClub(c), suivant = medaillesNiveauSuivant(c), debut = medaillesPourNiveau(niv);
  const avance = suivant === null ? 100 : Math.max(0, Math.min(100, ((c.medailles - debut) / (suivant - debut)) * 100));
  const cases = Array.from({ length: Math.max(K.placesMax, c.club.length) }, (_, i) => {
    const id = c.club[i];
    if (id) {
      const l = trouverLutteur(id);
      return `<button type="button" class="cm-place${id === choisi ? ' on' : ''}" data-cm-lutteur="${id}" aria-label="${echap(l.nom)}" aria-pressed="${id === choisi}"><span class="vignette">${vignette(l, niveauDe(id))}</span></button>`;
    }
    if (i < places) return `<button type="button" class="cm-place cm-libre" data-cm-recruter aria-label="Place libre : recruter un lutteur"><b>+</b></button>`;
    return `<span class="cm-place cm-fermee" aria-label="Place fermée : niveau ${niveauDeLaPlaceClub(i)}">Niv.<br>${niveauDeLaPlaceClub(i)}</span>`;
  }).join('');
  const l = choisi && c.club.includes(choisi) ? trouverLutteur(choisi) : null;
  const n = c.aOuvrir.length;
  return `${haut('Mon Club', '')}
    <div class="cm-entete"><span class="cm-blason" aria-hidden="true"><b>${niv}</b></span>
      <div><p><b>Niveau ${niv}</b> / ${K.niveauPlafond} · Club de ${echap(c.coach ?? '')}</p>
        <p class="cm-suite">${suivant === null ? 'Niveau maximum' : `Niveau ${niv + 1} : encore ${fr(suivant - c.medailles)} médaille${suivant - c.medailles > 1 ? 's' : ''}`}</p>
        <div class="fi-barre${suivant === null ? ' pleine' : ''}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(avance)}"><i style="width:${avance}%"></i></div></div></div>
    <p class="mp-consigne">Mes lutteurs · ${c.club.length} / ${places} place${places > 1 ? 's' : ''} · touche une place</p>
    <div class="cm-mur">${cases}</div>
    <div class="cm-bas">
      ${l ? `<div class="cm-choisi"><p><b>${echap(l.nom)}</b>${NOM_RARETE[niveauDe(l.id)]} · puissance ${puissanceDe(l, niveauDe(l.id)) ?? '?'}</p>
        <button type="button" data-cm-fiche="${l.id}">Fiche</button><button type="button" class="fi-or" data-cm-changer="${l.id}">Changer</button><button type="button" data-cm-liberer="${l.id}">Libérer</button></div>` : ''}
      <div class="cm-deux"><button type="button" data-cm-paliers>Paliers du club</button>
        ${n ? `<button type="button" class="cm-vert" data-cm-recompenses>${n} récompense${n > 1 ? 's' : ''}</button>` : `<span class="mp-pastille">Puissance du pôle<b>${fr(medaillesPuissance(c.medailles))} / ${fr(MEDAILLES_PLAFOND)}</b></span>`}</div>
    </div>${volet(aideOuverte)}`;
}

/** Le chemin du club : les paliers de bas en haut ; le club est posé entre le dernier palier franchi et le suivant. */
export function dessinChemin(aideOuverte: boolean): string {
  const c = S.collection, niv = niveauClub(c), places = placesClub(c), suivant = medaillesNiveauSuivant(c);
  type Etape = { n: number; titre: string; detail: string; etat: 'fait' | 'ici' | 'avenir' };
  const etapes: Etape[] = paliersDuClub().map((p) => ({ n: p.de, titre: p.titre, detail: p.detail, etat: niv >= p.a ? 'fait' as const : 'avenir' as const }));
  const rang = etapes.filter((e) => e.n <= niv).length;
  etapes.splice(rang, 0, { n: niv, titre: 'Ton club est ici', detail: `${places} place${places > 1 ? 's' : ''} · ${fr(c.medailles)} médailles`, etat: 'ici' });
  const H = 76, haute = etapes.length * H, X = [112, 278];
  // Du bas (le premier palier) vers le haut : une étape à gauche, la suivante à droite, reliées par un chemin en pointillés.
  const pt = (i: number) => ({ x: X[i % 2], y: haute - H / 2 - i * H });
  const trace = (jusqu: number) => etapes.slice(0, jusqu + 1).map((_, i) => `${i ? 'L' : 'M'}${pt(i).x} ${pt(i).y}`).join(' ');
  const lignes = etapes.map((e, i) => `<div class="cm-etape cm-${e.etat}${i % 2 ? ' cm-droite' : ''}" style="top:${pt(i).y - H / 2}px;height:${H}px"><span class="cm-pt">${e.n}</span><p><b>${echap(e.titre)}</b>${echap(e.detail)}</p></div>`).join('');
  return `${haut('Paliers du club', '')}
    <p class="mp-consigne">${suivant === null ? 'Ton club est au niveau maximum' : `Niveau ${niv + 1} dans ${fr(suivant - c.medailles)} médaille${suivant - c.medailles > 1 ? 's' : ''}`}</p>
    <div class="cm-chemin" style="height:${haute}px"><svg viewBox="0 0 390 ${haute}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${trace(etapes.length - 1)}" class="cm-route"/><path d="${trace(rang)}" class="cm-route cm-faite"/></svg>${lignes}</div>
    <div class="cm-bas"><div class="cm-deux"><button type="button" data-cm-mur>Mes lutteurs</button>
      <span class="mp-pastille">Puissance du pôle<b>${fr(medaillesPuissance(c.medailles))} / ${fr(MEDAILLES_PLAFOND)}</b></span></div></div>${volet(aideOuverte)}`;
}
