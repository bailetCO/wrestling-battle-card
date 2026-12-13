// Garde réseau de l'aperçu d'essai (07/12/2026) : la page ne parle à AUCUN autre site que le sien. Toute demande vers
// un autre site (Firebase, fonctions du serveur, relais, paiement) échoue tout de suite, comme sans réseau : le jeu
// passe en mode hors ligne. Claude.ai bloque déjà ces demandes ; cette garde le garantit aussi ailleurs (essais).
// Chargée en premier (première importation de apercu.ts), avant tout le reste du jeu.

const memeSite = (url: string | URL) => {
  try { return new URL(String(url), location.href).origin === location.origin; } catch { return false; }
};
const refus = () => new TypeError('Aperçu d’essai : pas de réseau vers un autre site');

const fetchOrigine = window.fetch.bind(window);
window.fetch = (entree: RequestInfo | URL, init?: RequestInit) => {
  const url = entree instanceof Request ? entree.url : String(entree);
  return memeSite(url) ? fetchOrigine(entree, init) : Promise.reject(refus());
};

const ouvrir = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, methode: string, url: string | URL, ...reste: unknown[]) {
  if (!memeSite(url)) throw refus();
  return (ouvrir as (...a: unknown[]) => void).call(this, methode, url, ...reste);
} as typeof XMLHttpRequest.prototype.open;

const WS = window.WebSocket;
window.WebSocket = function (url: string | URL, protocoles?: string | string[]) {
  if (!memeSite(url)) throw refus();
  return new WS(url, protocoles);
} as unknown as typeof WebSocket;

if ('EventSource' in window) window.EventSource = function () { throw refus(); } as unknown as typeof EventSource;
if (navigator.sendBeacon) navigator.sendBeacon = (url: string | URL) => memeSite(url);

export {};
