// Le serveur utilise aussi des fichiers du jeu (src/page) écrits pour Vite : import.meta.env y est lu avec « ?. »
// (absent sur le serveur, sans danger). Cette déclaration suffit à la vérification des types.
interface ImportMeta { readonly env?: { readonly BASE_URL?: string; readonly [cle: string]: unknown } }

// Le jeu importe aussi « mqtt » (combat en ligne, src/page/enligne.ts), seulement pour ses types : le serveur ne
// l'installe pas (03/12/2026). Déclaré ici pour que la vérification des types passe aussi sur GitHub.
declare module 'mqtt' {
  interface Client {
    on(evenement: 'message', f: (sujet: string, contenu: Uint8Array) => void): Client;
    on(evenement: string, f: (...args: unknown[]) => void): Client;
    subscribe(...args: unknown[]): unknown;
    publish(...args: unknown[]): unknown;
    end(...args: unknown[]): unknown;
    connected: boolean;
  }
  const mqtt: { connect(url: string, options?: unknown): Client };
  export default mqtt;
}
