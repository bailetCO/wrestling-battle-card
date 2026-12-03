// Le serveur utilise aussi des fichiers du jeu (src/page) écrits pour Vite : import.meta.env y est lu avec « ?. »
// (absent sur le serveur, sans danger). Cette déclaration suffit à la vérification des types.
interface ImportMeta { readonly env?: { readonly BASE_URL?: string; readonly [cle: string]: unknown } }
