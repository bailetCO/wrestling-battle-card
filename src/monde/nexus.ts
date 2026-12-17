// Le Nexus WBC (Corentin, 16-17/12/2026) : la Place ronde du monde Online. Le socle d'apparition au centre, le tapis
// holographique devant, l'anneau des stands et des petits bâtiments, la porte du Hall au sud, le panneau indicateur.
// Chiffres et textes : REGLES.hall.online.nexus ; règles : src/moteur/nexus.ts ; dessin : src/monde/nexus3d.ts.
import { REGLES } from '../moteur/config';
import type { ActionMonde, Choix, Lieu } from '../moteur/monde';
import { contourNexus, placesNexus } from '../moteur/nexus';
import { maison } from './ile-principale';

export function construireNexus(): Lieu {
  const N = REGLES.hall.online.nexus, P = N.decor.plan;
  const choixDe = (id: string): Choix[] => {
    if (id === N.sortie.id) return [{ nom: N.sortie.bouton, action: 'hall' }];
    const b = N.batiments.find((x) => x.id === id);
    if (b) return b.choix.map((c) => (c.ecran ? { nom: c.nom, ecran: c.ecran } : { nom: c.nom, action: c.action as ActionMonde, ...(c.arg ? { arg: c.arg } : {}) }));
    return [{ nom: N.textes.voir, action: 'nexus', arg: id }]; // un stand : sa fiche (src/page/ecrans/nexus-fiche.ts)
  };
  return {
    id: N.lieu, nom: N.nom, decor: 'nexus',
    limite: null, // à ciel ouvert ; on en sort par la porte du Hall
    // Le bord : un cercle au sommet des gradins (un quai : on s'arrête au bord). Les étages : hauteurNexus.
    terrain: { contour: contourNexus(), reliefs: [], quai: 0.4 },
    depart: { x: N.arrivee.x, z: N.arrivee.z }, // sur le socle du centre
    objets: [
      ...placesNexus().map((e) => maison(e.id, e.nom, null, e.x, e.z, e.l, e.p, e.h, e.cote, { choix: choixDe(e.id) })),
      // Le panneau indicateur : un poteau, des flèches vers chaque lieu ; il dit où tout se trouve.
      maison(P.id, P.nom, null, P.x, P.z, 0.6, 0.6, P.h, 'sud', { objet: true, dialogue: { qui: P.nom, texte: P.texte } }),
    ],
  };
}
