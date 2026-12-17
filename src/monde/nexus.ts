// Le Nexus WBC (Corentin, 16-17/12/2026) : la Place ronde du monde Online. Le socle d'apparition au centre, le tapis
// holographique devant, l'anneau des stands et des petits bâtiments, la porte du Hall au sud, le panneau indicateur.
// Chiffres et textes : REGLES.hall.online.nexus ; règles : src/moteur/nexus.ts ; dessin : src/monde/nexus3d.ts.
import { REGLES } from '../moteur/config';
import type { ActionMonde, Batiment, Choix, Lieu } from '../moteur/monde';
import { contourNexus, coteVersSocle, placesNexus } from '../moteur/nexus';
import { maison, perso } from './ile-principale';

export function construireNexus(): Lieu {
  const N = REGLES.hall.online.nexus, P = N.decor.plan, Z = N.secrets, I = N.interieurs, C = N.club, D = N.darius;
  const choixDe = (id: string): Choix[] => {
    if (id === N.sortie.id) return [{ nom: N.sortie.bouton, action: 'hall' }];
    // Un bâtiment : deux boutons, « Actions rapides » et « Entrer » (src/page/ecrans/nexus-rapide.ts, salles : lieux.ts).
    if (N.batiments.some((x) => x.id === id)) return [{ nom: I.mots.rapides, action: 'nexusRapide', arg: id }, { nom: I.mots.entrer, action: 'nexusEntrer', arg: id }];
    return [{ nom: N.textes.voir, action: 'nexus', arg: id }]; // un stand : sa fiche (src/page/ecrans/nexus-fiche.ts)
  };
  return {
    id: N.lieu, nom: N.nom, decor: 'nexus',
    limite: null, // à ciel ouvert ; on en sort par la porte du Hall
    // Le bord : un cercle au sommet des gradins (un quai : on s'arrête au bord). Les étages : hauteurNexus.
    terrain: { contour: contourNexus(), reliefs: [], quai: 0.4 },
    depart: { x: N.arrivee.x, z: N.arrivee.z }, // sur le socle du centre
    objets: [
      ...placesNexus().map((e) => maison(e.id, e.nom, null, e.x, e.z, e.l, e.p, e.h, e.cote, { choix: choixDe(e.id), ...(e.genre === 'batiment' ? { interieur: I.salles[e.id].lieu } : {}) })),
      // Le club clandestin : une trappe à l'écart dans le village, qui descend sous le niveau de la place.
      maison(C.id, C.nom, null, C.x, C.z, C.l, C.p, C.h, coteVersSocle(C.x, C.z), { interieur: C.salle, verbe: I.mots.descendre,
        choix: [{ nom: I.mots.rapides, action: 'nexusRapide', arg: C.id }, { nom: I.mots.descendre, action: 'nexusEntrer', arg: C.id }] }),
      // Les lieux secrets : ils parlent quand on s'approche (le Belvédère, la Salle des archives, le terminal de JARVIS).
      maison(Z.belvedere.id, Z.belvedere.nom, null, Z.belvedere.x, Z.belvedere.z, 0.6, 0.6, 1, coteVersSocle(Z.belvedere.x, Z.belvedere.z), { objet: true, dialogue: { qui: Z.belvedere.nom, texte: Z.belvedere.texte } }),
      maison(Z.archives.id, Z.archives.nom, null, Z.archives.x, Z.archives.z, 0.6, 2.4, 2.5, coteVersSocle(Z.archives.x, Z.archives.z), { objet: true, dialogue: { qui: Z.archives.nom, texte: Z.archives.texte }, choix: Z.archives.choix.map((c) => ({ nom: c.nom, ecran: c.ecran })) }),
      maison(Z.jarvis.id, Z.jarvis.nom, null, Z.jarvis.x, Z.jarvis.z, 0.8, 0.5, 1.3, coteVersSocle(Z.jarvis.x, Z.jarvis.z), { objet: true, dialogue: { qui: 'JARVIS', texte: Z.jarvis.texte } }),
      // Darius, près du socle : il présente le Nexus et refait la visite quand on veut. Les coachs en ligne se promènent sur la place.
      perso(D.id, D.nom, D.x, D.z, coteVersSocle(D.x, D.z), D.texte, [{ nom: D.boutons.visiter, action: 'nexusVisite', arg: '0' }]),
      ...N.promeneurs.liste.map((p) => perso(p.id, p.nom, p.x, p.z, coteVersSocle(p.x, p.z), p.texte, [{ nom: p.bouton, action: 'nexusDefi', arg: p.id }])),
      // Le panneau indicateur : un poteau, des flèches vers chaque lieu ; il dit où tout se trouve.
      maison(P.id, P.nom, null, P.x, P.z, 0.6, 0.6, P.h, 'sud', { objet: true, dialogue: { qui: P.nom, texte: P.texte } }),
    ],
  };
}

// Les salles des bâtiments du Nexus (Corentin, 17/12/2026) : une salle Minuit Doré par bâtiment, dont chaque meuble
// ouvre une des actions du bâtiment (REGLES.hall.online.nexus.interieurs). Décoration : src/monde/deco.ts ; on ressort
// devant le bâtiment, dans le Nexus. Repères : centre (0, 0), le fond au nord, la sortie au sud.
export function construireSallesNexus(): Lieu[] {
  const N = REGLES.hall.online.nexus, I = N.interieurs;
  const choix = (bat: string, ...ids: string[]): Choix[] => ids.map((id) => {
    const a = I.salles[bat].actions.find((x) => x.id === id)!;
    return a.ecran ? { nom: a.nom, ecran: a.ecran } : { nom: a.nom, action: a.action as ActionMonde, ...(a.arg ? { arg: a.arg } : {}) };
  });
  const salle = (bat: string, objets: Batiment[]): Lieu => {
    const s = I.salles[bat];
    return { id: s.lieu, nom: s.nom, limite: { l: s.l, p: s.p }, depart: { x: 0, z: s.p / 2 - 4 }, dehors: { lieu: N.lieu, objet: bat },
      objets: [...objets, maison('sortie', 'Sortie', null, 0, s.p / 2 - 0.2, 1.8, 0.4, 0.05, 'nord', { sortie: true, plat: true })] };
  };
  const B = 'nexus-boutique', V = 'nexus-vestiaire', R = 'nexus-reglages', K = N.club.id;
  return [
    // La Boutique : trois présentoirs holographiques au fond, le comptoir du Mercato à gauche.
    salle(B, [
      maison('nxb-boosters', 'Présentoir des boosters', null, 0, -5.2, 2.8, 1.2, 1.4, 'sud', { choix: choix(B, 'boosters') }),
      maison('nxb-objets', 'Présentoir des objets', null, -5.4, -2.8, 2.6, 1.3, 1.3, 'sud', { choix: choix(B, 'objets', 'buffs') }),
      maison('nxb-pieces', 'Présentoir des pièces', null, 5.4, -2.8, 2.6, 1.3, 1.3, 'sud', { choix: choix(B, 'pieces', 'offre') }),
      maison('nxb-mercato', 'Comptoir du Mercato', null, -7.9, 2.4, 1.2, 2.8, 1.6, 'est', { choix: choix(B, 'mercato') }),
    ]),
    // Le Vestiaire : le grand miroir au fond, la penderie des tenues, les casiers des skins.
    salle(V, [
      maison('nxv-miroir', 'Grand miroir', null, 0, -5.8, 2.6, 0.5, 3.3, 'sud', { choix: choix(V, 'perso') }),
      maison('nxv-penderie', 'Penderie des tenues', null, -5.4, -5.1, 2.2, 1.4, 3.2, 'sud', { choix: choix(V, 'tenues') }),
      maison('nxv-casiers', 'Casiers des skins', null, 5.4, -5.6, 3.4, 0.9, 3.2, 'sud', { choix: choix(V, 'skins') }),
    ]),
    // Les Réglages : une salle de contrôle, un pupitre par réglage.
    salle(R, [
      maison('nxr-son', 'Console du son', null, -5.4, -4.6, 2.8, 1.2, 1.9, 'sud', { choix: choix(R, 'son') }),
      maison('nxr-compte', 'Terminal du compte', null, 0, -5.2, 2.8, 1.2, 1.9, 'sud', { choix: choix(R, 'compte') }),
      maison('nxr-notifs', 'Pupitre des notifications', null, 5.4, -4.6, 2.6, 1.2, 1.3, 'sud', { choix: choix(R, 'notifs') }),
      maison('nxr-vue', 'Caméra du monde', null, 7.6, 2.2, 0.9, 0.9, 2.3, 'ouest', { choix: choix(R, 'vue') }),
    ]),
    // Le club clandestin : le tableau des équipes, le tapis, le bar.
    salle(K, [
      maison('nxc-tableau', 'Tableau des équipes', null, -8.2, -1.6, 0.6, 3.6, 3, 'est', { choix: choix(K, 'club', 'paliers') }),
      maison('nxc-tapis', 'Tapis des équipes', null, 2.4, -3.4, 5, 5, 0.05, 'sud', { rond: true, plat: true, choix: choix(K, 'equipe') }),
      maison('nxc-bar', 'Bar du club', null, 7.8, 2.2, 1.2, 3, 1.6, 'ouest', { objet: true, dialogue: { qui: 'Club clandestin', texte: I.bar } }),
    ]),
  ];
}
