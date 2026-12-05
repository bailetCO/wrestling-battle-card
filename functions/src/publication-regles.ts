// Mise à jour du soir (01/12/2026) : vérification de la demande « Publier maintenant » (sans réseau,
// testée dans tests/publication.test.ts). Voir publication.ts et src/page/publication.ts.

export interface DemandePublication { build: string; version: string }

export function validerDemandePublication(data: unknown): DemandePublication | string {
  const d = (data ?? {}) as Record<string, unknown>;
  if (typeof d.build !== 'string' || !/^[0-9a-f]{7,40}$/.test(d.build)) return 'Numéro de version de test invalide.';
  if (typeof d.version !== 'string' || !/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(d.version)) return 'Version invalide.';
  return { build: d.build, version: d.version };
}

// Demande envoyée à GitHub : lancer « Publier le jeu » (pages.yml) sur main, en publiant pour tous.
export const DEPOT = 'bailetCO/wrestling-battle-card';
export const demandeGitHub = () => ({
  adresse: `https://api.github.com/repos/${DEPOT}/actions/workflows/pages.yml/dispatches`,
  corps: { ref: 'main', inputs: { publier: 'oui' } },
});
