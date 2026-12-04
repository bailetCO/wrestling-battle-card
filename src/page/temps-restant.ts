// Comptes à rebours de l'accueil (étape 2 des idées « façon jeu mobile », Corentin, 04/12/2026) :
// temps restant jusqu'à la fin d'un jour à l'heure de Paris, écrit court (« 5 h 12 », « 3 j 5 h »).

// Écart entre l'heure de Paris et l'heure universelle à l'instant `ms` (en millisecondes).
function decalageParis(ms: number): number {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(ms).map((x) => [x.type, x.value]));
  const commeUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return commeUtc - Math.floor(ms / 1000) * 1000;
}

// Instant (ms) du minuit de Paris qui termine le jour `jour` (« 2026-12-07 »).
export function finDuJourParis(jour: string): number {
  const [a, m, j] = jour.split('-').map(Number);
  const t = Date.UTC(a, m - 1, j + 1);
  return t - decalageParis(t - decalageParis(t));
}

// Millisecondes restantes jusqu'à la fin du jour `jour` à Paris (jamais négatif).
export const resteJusqua = (jour: string, maintenantMs: number) => Math.max(0, finDuJourParis(jour) - maintenantMs);

// « 3 j 5 h », « 5 h 07 », « 12 min ».
export function dureeCourte(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60_000));
  const j = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
  if (j > 0) return `${j} j ${h} h`;
  if (h > 0) return `${h} h ${String(m).padStart(2, '0')}`;
  return `${Math.max(1, m)} min`;
}
