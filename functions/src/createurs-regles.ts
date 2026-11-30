// Règles des créateurs sans Firebase (testables partout, même là où le serveur n'est pas installé).

// Le nom public d'une fiche : son champ `id`, sinon son code (en majuscules, lettres et chiffres).
export const codePublic = (codeFiche: string, d: { id?: unknown }) =>
  (typeof d.id === 'string' && d.id.trim() ? d.id : codeFiche).toUpperCase().replace(/[^A-Z0-9]/g, '');
