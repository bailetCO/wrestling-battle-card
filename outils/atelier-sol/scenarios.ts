// Les scénarios de l'atelier du sol : ce que chacun demande, instant par instant. `hasard` : le tirage rendu à chaque fois (0 : tout réussit).
import { dansLaZone, dansLeCoeur, margeBord, peutLancer, type Commande, type EtatTapis, type Mode, type Qui } from '../../src/moteur/tapis-libre';

export interface Scenario { mode: Mode; sol?: boolean; hasard?: number; depart?: (e: EtatTapis) => void; commandes: (e: EtatTapis, t: number) => [Commande, Commande] }
const rien = (): Commande => ({ x: 0, z: 0 });
/** Le lutteur `j` lance `prise` une fois, à la bonne distance ; puis `ausol` décide de ce qui se passe au sol. */
const prise = (id: string, ecart: number, o: Partial<Scenario> & { ausol?: (e: EtatTapis, t: number) => { qui: Qui; coeur?: boolean; rate?: boolean } | null } = {}): Scenario => {
  let depuis = -1;
  return { mode: 'libre', hasard: 0, ...o,
    depart: (e) => { depuis = -1; e.l[0].pos = { x: -ecart / 2, z: 0 }; e.l[1].pos = { x: ecart / 2, z: 0 }; o.depart?.(e); },
    commandes: (e, t) => {
      const c: [Commande, Commande] = [rien(), rien()];
      if (e.phase === 'debout' && depuis < 0 && t > 0.4 && peutLancer(e, 0, id)) { c[0].geste = id; depuis = t; }
      if (e.phase === 'sol' && o.ausol) { const q = o.ausol(e, e.sol!.age); if (q && peutLancer(e, q.qui, 'sol') && (q.rate ? !dansLaZone(e, q.qui) : q.coeur ? dansLeCoeur(e, q.qui) : dansLaZone(e, q.qui) && !dansLeCoeur(e, q.qui))) c[q.qui].geste = 'sol'; }
      return c;
    } };
};
/** Les deux déplacés ensemble : le lutteur 1 est à `marge` mètres du bord. */
const auBord = (e: EtatTapis, marge: number) => { const dx = margeBord(e.l[1]) - marge; for (const l of e.l) l.pos.x += dx; };
/** Le contact debout : ils marchent l'un vers l'autre, s'accrochent, puis le lutteur 1 (`j`) lance `id` à `quand` (ou recule, sans prise). */
const contact = (id: string | null, quand: number, o: Partial<Scenario> = {}): Scenario => {
  let fait = false;
  return { mode: 'libre', hasard: 0, ...o,
    depart: (e) => { fait = false; e.l[0].pos = { x: -1.3, z: 0 }; e.l[1].pos = { x: 1.3, z: 0 }; },
    commandes: (e, t) => {
      const c: [Commande, Commande] = [rien(), rien()]; if (e.phase !== 'debout') return c;
      const d = Math.hypot(e.l[1].pos.x - e.l[0].pos.x, e.l[1].pos.z - e.l[0].pos.z);
      if (t < quand) { if (d > 1.08) { c[0].x = 1; c[1].x = -1; } else { c[0].z = c[1].z = Math.sin(t * 1.3) > 0.4 ? 0.5 : 0; } }
      else if (!id) c[0].x = -1; else if (!fait && peutLancer(e, 0, id)) { c[0].geste = id; fait = true; }
      return c;
    } };
};
/** L'accrochage (style Olympique, 25/12/2026) : le lutteur 1 prend `id`, puis `suite` décide, selon les secondes d'accrochage. */
const accroche = (id: string, suite: (a: number, e: EtatTapis) => [Commande, Commande], o: Partial<Scenario> = {}): Scenario => {
  let fait = false;
  return { mode: 'reflexe', hasard: 0, sol: true, ...o,
    depart: (e) => { fait = false; e.l[0].pos = { x: -0.7, z: 0 }; e.l[1].pos = { x: 0.7, z: 0 }; o.depart?.(e); },
    commandes: (e, t) => { if (e.accroche) return suite(e.accroche.age, e); const c: [Commande, Commande] = [rien(), rien()]; if (!fait && t > 0.8 && peutLancer(e, 0, id)) { c[0].geste = id; fait = true; } return c; } };
};
const moi = (geste: string | null, x = 0, z = 0): Commande => ({ x, z, geste });
export const SCENARIOS: Record<string, Scenario> = {
  'accroche-jambe': accroche('controle-jambe', (a) => [moi(a > 1.5 ? 'simple-jambe' : null), rien()]),
  'accroche-impact': accroche('controle-jambe', (a) => [moi(a > 1.5 ? 'double-jambe' : null), rien()], { hasard: 0.9999 }),
  'accroche-sortie': accroche('controle-jambe', () => [moi(null, 1), rien()]),
  'accroche-degage': accroche('controle-jambe', (a) => [rien(), moi(a > 1.2 ? 'sprawl' : null)]),
  'accroche-nuque': accroche('controle-nuque', (a) => [moi(a > 2 ? 'tour-de-hanche' : null, 1), moi(null, -0.3, 0.3)]),
  'accroche-contre': accroche('controle-nuque', (a) => [moi(null, 0.4), moi(a > 1.2 ? 'tour-de-hanche' : null, -1)], { depart: (e) => { e.l[0].endurance = 60; } }),
  // Le contact debout (24/12/2026) : s'accrocher, puis attaquer, feinter ou se lâcher.
  'contact-hanche': contact('tour-de-hanche', 4),
  'contact-souleve': contact('souleve', 4),
  'contact-jambe': contact('double-jambe', 4),
  'contact-rate': contact('double-jambe', 4, { hasard: 0.999 }),
  'souleve-bloque': prise('souleve', 1.3, { hasard: 0.999 }), 'contact-souleve-bloque': contact('souleve', 4, { hasard: 0.999 }),
  'contact-recul': contact(null, 4),
  'contact-nuque': contact('controle-nuque', 3, { mode: 'reflexe', sol: false }),
  'contact-cuisse': contact('controle-jambe', 3, { mode: 'reflexe', sol: false }),
  // 4 points : plaquage, puis rien (l'arbitre relève).
  'hanche-plaque': prise('tour-de-hanche', 1.3),
  // 4 points : plaquage, il sort sur le ventre, puis se relève.
  'hanche-sortie': prise('tour-de-hanche', 1.3, { ausol: (e, t) => (t > 2.4 ? { qui: 1 } : null) }),
  'hanche-debout': prise('tour-de-hanche', 1.3, { ausol: (e, t) => (t > 2 ? { qui: 1, coeur: true } : null) }),
  'souleve-plaque': prise('souleve', 1.3, { ausol: (e, t) => (t > 2.4 ? { qui: 0 } : null) }),
  'arrache-sortie': prise('arrache', 1.3, { ausol: (e, t) => (t > 2.4 ? { qui: 1 } : null) }),
  'bras-roule-plaque': prise('bras-roule', 1.3),
  // 2 points : à plat ventre, contrôle de côté, puis la ceinture et la roulade.
  'simple-roulade': prise('simple-jambe', 1.9, { ausol: (e, t) => (t > 1.8 ? { qui: 0 } : null) }),
  'double-roulade': prise('double-jambe', 1.45, { ausol: (e, t) => (t > 1.8 ? { qui: 0 } : null) }),
  'double-releve': prise('double-jambe', 1.45, { ausol: (e, t) => (t > 1.8 ? { qui: 1 } : null) }),
  'ceinture-roulade': prise('ceinture-arriere', 1.3, { depart: (e) => { e.l[1].ouvert = 3; e.l[1].dos = true; e.l[1].ouvertPar = 'tirade'; }, ausol: (e, t) => (t > 1.5 ? { qui: 0 } : null) }),
  // Le tombé : à bout de souffle, il est basculé et tenu sur le dos (depuis le ventre, depuis le dos, en Folkstyle).
  'tombe-ventre': prise('simple-jambe', 1.9, { ausol: (e, t) => { e.l[1].endurance = 2; return t > 1.8 ? { qui: 0 } : null; } }),
  'tombe-dos': prise('tour-de-hanche', 1.3, { ausol: (e, t) => { e.l[1].endurance = 2; return t > 2.4 ? { qui: 0 } : null; } }),
  'tombe-folk': prise('double-jambe', 1.45, { mode: 'folk', ausol: (e, t) => { e.l[1].endurance = 2; return t > 1.8 && e.sol!.danger === null ? { qui: 0 } : null; } }),
  // Le poids des corps : celui du dessous pousse et rate, puis celui du dessus ; et, à bout de souffle, il pousse moins haut.
  'poids-dos': prise('tour-de-hanche', 1.3, { ausol: (e, t) => (t > 2 && t < 2.3 ? { qui: 1, rate: true } : t > 4.4 && t < 4.7 ? { qui: 0, rate: true } : null) }),
  'poids-ventre': prise('double-jambe', 1.45, { ausol: (e, t) => (t > 2 && t < 2.3 ? { qui: 1, rate: true } : t > 4.4 && t < 4.7 ? { qui: 0, rate: true } : null) }),
  'poids-fatigue': prise('tour-de-hanche', 1.3, { ausol: (e, t) => { if (t < 2.5) e.l[1].endurance = 8; return t > 2 && t < 2.3 ? { qui: 1, rate: true } : null; } }),
  // La sortie du tapis : la prise arrêtée au bord (1 point), la projection qui finit dehors, la roulade qui sort (rien, retour au centre).
  'bord-jambe': prise('double-jambe', 1.45, { depart: (e) => auBord(e, 0.12) }),
  'bord-hanche': prise('tour-de-hanche', 1.3, { depart: (e) => auBord(e, 0.25) }),
  'bord-roulade': prise('simple-jambe', 1.9, { depart: (e) => auBord(e, 1.1), ausol: (e, t) => (t > 1.8 ? { qui: 0 } : null) }),
  // Réflexe sans sol : on se relève tout de suite.
  'reflexe-simple': prise('simple-jambe', 1.9, { mode: 'reflexe', sol: false }),
  'reflexe-double': prise('double-jambe', 1.45, { mode: 'reflexe', sol: false }),
  'folk-danger': prise('tour-de-hanche', 1.3, { mode: 'folk', ausol: (e, t) => (t > 3 ? { qui: 1 } : null) }),
  'folk-bascule': prise('double-jambe', 1.45, { mode: 'folk', ausol: (e, t) => (t > 1.8 && e.sol!.danger === null ? { qui: 0 } : t > 6 ? { qui: 1 } : null) }),
  'folk-renversement': prise('double-jambe', 1.45, { mode: 'folk', ausol: (e, t) => (t > 2 ? { qui: 1, coeur: true } : null) }),
};
