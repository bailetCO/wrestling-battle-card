// J11 (Corentin, QCM du 22/12/2026) : attendre une promesse, mais jamais plus de `ms` millisecondes (sans affichage, testé).
// Utilisé à l'ouverture du Tapis Libre : « Le tapis se déroule… » attend aussi les 38 prises, au plus
// REGLES.combat3d.tapisLibre.chargement.prisesMaxS secondes ; une prise en échec ou un réseau lent ne bloque jamais le joueur.

/** Résout `true` si `p` a fini (réussie ou non) avant `ms`, `false` si le plafond est atteint. Ne rejette jamais. */
export function auPlus(p: Promise<unknown>, ms: number): Promise<boolean> {
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  const plafond = new Promise<boolean>((ok) => { minuteur = setTimeout(() => ok(false), Math.max(0, ms)); });
  const fin = p.then(() => true, () => true);
  return Promise.race([fin, plafond]).finally(() => clearTimeout(minuteur));
}
