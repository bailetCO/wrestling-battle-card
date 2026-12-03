// Tournoi d'entraînement (Corentin, 03/12/2026) : pendant les inscriptions du Tournoi de Noël, le joueur s'entraîne
// sur un tableau de 8 cartes qui suit exactement les règles du vrai (double tableau, mêmes combats, même
// classement), contre les cartes Personnage de vrais joueurs venus aujourd'hui (sinon des Champions du Monde de la
// série de base). Tout se passe sur le téléphone : ni serveur, ni récompense. Sans affichage.

import { CHAMPIONS, TOURNOI_NOEL, actionsJouables, creerHasard, peutJouerSpeciale, souffleDispo, type Choix, type Face } from '../moteur';
import { HUMAIN, Partie } from './partie';
import { placesI } from './tournoi';
import { cartesTableau, classerNoel, graineCombat, routeNoel, tirerTableau, type Inscrit, type Rapport, type ResultatNoel, type TableauNoel } from './tournoi-noel';

export const TAILLE_ENTRAINEMENT = 8;
export const UID_MOI = 'moi';

// Le tableau : le joueur, jusqu'à 7 cartes de joueurs du jour (tirées au hasard), complété par des Champions du Monde.
export function tableauEntrainement(moi: Omit<Inscrit, 'uid'>, autres: Inscrit[], graine: number): TableauNoel {
  const h = creerHasard(graine + 7);
  const pool = autres.filter((a) => a.uid !== UID_MOI);
  const choisis: Inscrit[] = [];
  while (choisis.length < TAILLE_ENTRAINEMENT - 1 && pool.length) choisis.push(pool.splice(Math.floor(h() * pool.length), 1)[0]);
  const tab = tirerTableau([{ ...moi, uid: UID_MOI }, ...choisis], graine);
  const libres = CHAMPIONS.map((c) => c.id).filter((id) => !tab.completes.includes(id));
  while (tab.entrants.length + tab.completes.length < TAILLE_ENTRAINEMENT && libres.length) tab.completes.push(libres.splice(Math.floor(h() * libres.length), 1)[0]);
  return tab;
}

// Les choix d'une carte jouée par l'ordinateur sur toute sa route (pour les autres cartes du tableau).
export function jouerParOrdi(tab: TableauNoel, uid: string, graine: number): Record<string, Rapport> {
  const h = creerHasard(graine);
  const rapports: Record<string, Rapport> = {};
  const cartes = cartesTableau(tab);
  if (!cartes) return rapports;
  for (let r = routeNoel(tab, uid, rapports); r && r.prochain !== null; r = routeNoel(tab, uid, rapports)) {
    const m = r.t.matchs[r.prochain];
    const lui = r.t.lutteurs[m.a === 0 ? m.b! : m.a!];
    const p = new Partie(r.t.lutteurs[0], lui, graineCombat(tab, r.prochain), TOURNOI_NOEL.niveau, cartes.get(r.t.lutteurs[0])!, [], false, cartes.get(lui)!);
    for (let n = 0; !p.etat.termine && n < 400; n++) {
      const e = p.etat;
      const j = actionsJouables(e, HUMAIN);
      const spe = j.filter((a) => peutJouerSpeciale(e, HUMAIN, a));
      const choix: Choix = souffleDispo(e, HUMAIN) && h() < 0.2 ? { action: 'souffle' } : !j.length ? { action: 'lutte' }
        : spe.length && h() < 0.3 ? { action: spe[0], speciale: true } : { action: j[Math.floor(h() * j.length)] };
      const o = p.choixOrdi();
      p.apercuPourHumain(o.action);
      const fin = p.reactionOrdi(choix, o);
      if (p.resoudre(choix, fin, fin.action !== o.action) === 'pileOuFace') p.resoudre(choix, fin, fin.action !== o.action, (h() < 0.5 ? 'pile' : 'face') as Face);
    }
    rapports[String(r.prochain)] = p.rapport().tours.map((t) => ({ h: t.h, ...(t.f ? { f: t.f } : {}) }));
  }
  return rapports;
}

// Le « Résultat du Tournoi » de l'entraînement : le joueur (ses vrais choix) et les autres inscrits (joués par
// l'ordinateur), classés comme le vrai tournoi. Les Champions du Monde ajoutés sont aussi classés ici (pas dans le
// vrai tournoi), à leur place dans le tableau final du joueur, sans tombés, points ni périodes (03/12/2026).
export const PREFIXE_CHAMPION = 'champion:';
export function classementEntrainement(tab: TableauNoel, rapportsMoi: Record<string, Rapport>): ResultatNoel[] {
  const res: ResultatNoel[] = [];
  for (const [i, e] of tab.entrants.entries()) {
    const r = routeNoel(tab, e.uid, e.uid === UID_MOI ? rapportsMoi : jouerParOrdi(tab, e.uid, tab.graine + 101 * (i + 1)));
    if (r?.place) res.push({ uid: e.uid, nom: e.nom, place: r.place, points: r.points, tours: r.tours, tombes: r.tombes, periodes: r.periodes });
  }
  const moi = routeNoel(tab, UID_MOI, rapportsMoi);
  if (moi?.place) {
    for (const [j, place] of placesI(moi.t)) {
      const id = moi.t.lutteurs[j];
      if (!tab.completes.includes(id)) continue;
      res.push({ uid: PREFIXE_CHAMPION + id, nom: CHAMPIONS.find((c) => c.id === id)?.nom ?? id, place, points: 0, tours: 0 });
    }
  }
  // À égalité de place, les joueurs passent devant les Champions ajoutés (Corentin, 03/12/2026).
  const champion = (r: ResultatNoel) => (r.uid.startsWith(PREFIXE_CHAMPION) ? 1 : 0);
  return classerNoel(res).sort((a, b) => a.place - b.place || champion(a) - champion(b));
}
