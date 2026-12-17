// Le Nexus WBC (Corentin, 16/12/2026) : la place carrée du monde Online, ses stands et la porte du Hall.
// Chiffres et textes : REGLES.hall.online.nexus ; règles : src/moteur/nexus.ts ; dessin : src/monde/nexus3d.ts.
import { REGLES } from '../moteur/config';
import type { Lieu } from '../moteur/monde';
import { maison } from './ile-principale';

export function construireNexus(): Lieu {
  const N = REGLES.hall.online.nexus, T = N.stand, S = N.sortie, P = N.decor.plan;
  return {
    id: N.lieu, nom: N.nom, decor: 'nexus',
    limite: null, // une place à ciel ouvert (le disque plat d'une île) ; on en sort par la porte du Hall
    depart: { x: N.arrivee.x, z: N.arrivee.z },
    objets: [
      ...N.stands.map((s) => maison(s.id, s.nom, null, s.x, s.z, T.l, T.p, T.h, 'sud', { choix: [{ nom: N.textes.voir, action: 'nexus', arg: s.id }] })),
      maison(S.id, S.nom, null, S.x, S.z, S.l, S.p, S.h, 'nord', { choix: [{ nom: S.bouton, action: 'hall' }] }),
      // Le panneau indicateur : un poteau, des flèches vers chaque stand ; il dit où tout se trouve.
      maison(P.id, P.nom, null, P.x, P.z, 0.6, 0.6, P.h, 'sud', { objet: true, dialogue: { qui: P.nom, texte: P.texte } }),
    ],
  };
}
