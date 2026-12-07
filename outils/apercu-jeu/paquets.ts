// Images de l'aperçu d'essai (07/12/2026) : elles sont rangées dans quelques gros fichiers « paquets » (p-*.txt,
// voir images.py). Le jeu demande ses images à leurs adresses habituelles (./ui/…, ./lutteurs/…) ; ce fichier
// remplace chaque adresse par l'image tirée du paquet, sans rien changer au jeu. Un paquet n'est téléchargé que
// lorsqu'une de ses images est demandée ; en attendant, l'image est transparente (jamais d'image cassée).

type Entree = [paquet: string, debut: number, taille: number, type: string];
const VIDE = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const base = new URL('./', location.href).href;
let table: Record<string, Entree> = {};
const tampons = new Map<string, ArrayBuffer>();
const demandes = new Map<string, Promise<void>>();
const adresses = new Map<string, string>();

function cle(url: string | null): string | null {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return null;
  let abs: string;
  try { abs = new URL(url, base).href; } catch { return null; }
  if (!abs.startsWith(base)) return null;
  const k = decodeURIComponent(abs.slice(base.length).split(/[?#]/)[0]);
  return k in table ? k : null;
}

// Les paquets sont publiés en texte (base64) : on retrouve les octets.
function decoder(texte: string): ArrayBuffer {
  const brut = atob(texte), octets = new Uint8Array(brut.length);
  for (let i = 0; i < brut.length; i++) octets[i] = brut.charCodeAt(i);
  return octets.buffer;
}

function charger(paquet: string): Promise<void> {
  let d = demandes.get(paquet);
  if (!d) {
    d = fetch(`${base}p-${paquet}.txt`).then((r) => r.text()).then((t) => { tampons.set(paquet, decoder(t)); corriger(document); }).catch(() => { demandes.delete(paquet); });
    demandes.set(paquet, d);
  }
  return d;
}

// L'adresse de l'image tirée du paquet, ou null si le paquet n'est pas encore là (il est alors demandé).
function image(k: string): string | null {
  const deja = adresses.get(k);
  if (deja) return deja;
  const [paquet, debut, taille, type] = table[k];
  const t = tampons.get(paquet);
  if (!t) { void charger(paquet); return null; }
  const a = URL.createObjectURL(new Blob([t.slice(debut, debut + taille)], { type }));
  adresses.set(k, a);
  return a;
}

const poser = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!;
function corrigerImage(img: HTMLImageElement) {
  const k = img.dataset.paquet ?? cle(img.getAttribute('src'));
  if (!k) return;
  const a = image(k);
  if (a) { delete img.dataset.paquet; if (img.getAttribute('src') !== a) poser.set!.call(img, a); }
  else if (img.dataset.paquet !== k) { img.dataset.paquet = k; poser.set!.call(img, VIDE); }
}
const hors: HTMLImageElement[] = []; // images créées hors de la page (préchargements, dessins), en attente d'un paquet
Object.defineProperty(HTMLImageElement.prototype, 'src', {
  configurable: true, enumerable: true,
  get() { return poser.get!.call(this); },
  set(v: string) {
    const k = cle(v);
    if (!k) { delete (this as HTMLImageElement).dataset.paquet; poser.set!.call(this, v); return; }
    const a = image(k);
    if (a) { delete (this as HTMLImageElement).dataset.paquet; poser.set!.call(this, a); }
    else { (this as HTMLImageElement).dataset.paquet = k; poser.set!.call(this, VIDE); if (!(this as HTMLImageElement).isConnected) hors.push(this as HTMLImageElement); }
  },
});

// Styles écrits sur un élément (fond d'écran, cadres) : url(./ui/…) → image du paquet.
const URL_CSS = /url\((['"]?)([^'")]+)\1\)/g;
function corrigerStyle(e: HTMLElement) {
  const s = e.getAttribute('style');
  if (!s || !s.includes('url(')) return;
  let attente = false;
  const neuf = s.replace(URL_CSS, (tout, _g, u: string) => {
    const k = cle(u);
    if (!k) return tout;
    const a = image(k);
    if (!a) { attente = true; return tout; }
    return `url("${a}")`;
  });
  if (attente) e.dataset.paquetStyle = '1'; else delete e.dataset.paquetStyle;
  if (neuf !== s) e.setAttribute('style', neuf);
}

function corriger(racine: ParentNode) {
  if (racine instanceof HTMLImageElement) corrigerImage(racine);
  if (racine instanceof HTMLElement) corrigerStyle(racine);
  racine.querySelectorAll?.('img').forEach((i) => corrigerImage(i));
  racine.querySelectorAll?.<HTMLElement>('[style*="url("]').forEach((e) => corrigerStyle(e));
  for (let i = hors.length - 1; i >= 0; i--) {
    const img = hors[i], k = img.dataset.paquet, a = k ? image(k) : null;
    if (!k) hors.splice(i, 1);
    else if (a) { delete img.dataset.paquet; poser.set!.call(img, a); hors.splice(i, 1); }
  }
}

export async function demarrerPaquets() {
  table = await fetch(`${base}packs.json`).then((r) => r.json()).catch(() => ({}));
  new MutationObserver((changes) => {
    for (const c of changes) {
      if (c.type === 'attributes') corriger(c.target as HTMLElement);
      else c.addedNodes.forEach((n) => { if (n.nodeType === 1) corriger(n as HTMLElement); });
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'style'] });
  void charger('ui'); // l'interface d'abord
  corriger(document);
}
