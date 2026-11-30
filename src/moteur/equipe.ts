// Équipe adverse de l'ordinateur pour la guerre de clan (étape 2 « guerre vérifiée », 30/11/2026),
// tirée par le serveur. Une fois sur deux, une sélection nationale (3 à 5 lutteurs d'une même nation,
// donc avec un bonus de nation), sinon un club de lutteurs de partout. Même idée que le tournoi par
// équipe (src/page/tournoi.ts).

import { LUTTEURS, NATIONS } from './config';
import type { Hasard } from './hasard';

const CLUBS = ['Club de Tbilissi', 'Club d\'Oulan-Bator', 'Club de Dakar', 'Club d\'Osaka', 'Club du Dagestan', 'Club de l\'Iowa', 'Club de Bakou', 'Club de Téhéran'];

function tirer(n: number, parmi: string[], hasard: Hasard): string[] {
  const pool = [...parmi];
  const out: string[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(hasard() * pool.length), 1)[0]);
  return out;
}

export function equipeOrdinateur(n: number, hasard: Hasard): { ids: string[]; nom: string } {
  const tous = LUTTEURS.map((l) => l.id);
  if (hasard() < 0.5) {
    const nation = NATIONS[Math.floor(hasard() * NATIONS.length)];
    const k = Math.min(n, 3 + Math.floor(hasard() * 3));
    const pris = tirer(k, LUTTEURS.filter((l) => l.nation === nation.id).map((l) => l.id), hasard);
    const ids = [...pris, ...tirer(n - pris.length, tous.filter((id) => !pris.includes(id)), hasard)];
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    return { ids, nom: `Sélection ${nation.nom}` };
  }
  return { ids: tirer(n, tous, hasard), nom: CLUBS[Math.floor(hasard() * CLUBS.length)] };
}
