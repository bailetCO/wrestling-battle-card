// WBC-RELAIS (23/12/2026) : une Realtime Database IMITÉE, sur le Mac, pour essayer le fil Firebase du Tapis à deux sans jamais
// écrire sur le vrai projet. La vraie bibliothèque Firebase s'y connecte (même langage, par WebSocket) et les VRAIES règles du dépôt
// (firebase/database.rules.json) y sont appliquées. Elle sait aussi retarder les messages (trajet jusqu'à la Belgique), couper les
// connexions, ne plus répondre, et compter ce qui passe.
//
// Ce que ce n'est PAS : le serveur de Google. Les règles sont relues ici par un petit interprète (le langage des règles ressemble
// à du JavaScript), le jeton de connexion n'est pas vérifié (on lit seulement l'identifiant dedans). Le simulateur de la console
// Firebase et la séance sur deux iPhone restent nécessaires.
//
// Seul : npx tsx outils/fil-firebase/faux-firebase.ts [port] [retard en ms, un trajet]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { WebSocketServer, type WebSocket } from 'ws';

type Donnee = null | string | number | boolean | { [cle: string]: Donnee };
type Regles = { [cle: string]: string | boolean | Regles };
const morceaux = (chemin: string): string[] => chemin.split('/').filter(Boolean);
const estObjet = (x: unknown): x is { [cle: string]: Donnee } => !!x && typeof x === 'object';

const lireA = (arbre: Donnee, p: string[]): Donnee => p.reduce<Donnee>((n, k) => (estObjet(n) && Object.hasOwn(n, k) ? n[k] : null), arbre);
/** Une copie de l'arbre avec `v` au chemin (null : effacé ; une branche vide disparaît, comme chez Firebase). */
function poserA(arbre: Donnee, p: string[], v: Donnee): Donnee {
  if (!p.length) return estObjet(v) && !Object.keys(v).length ? null : v;
  const n: { [cle: string]: Donnee } = estObjet(arbre) ? { ...arbre } : {}, fils = poserA(n[p[0]] ?? null, p.slice(1), v);
  if (fils === null) delete n[p[0]]; else n[p[0]] = fils;
  return Object.keys(n).length ? n : null;
}
/** Les valeurs du serveur : { ".sv": "timestamp" } devient l'heure. */
function resoudre(v: unknown, heure: number): Donnee {
  if (Array.isArray(v)) return resoudre(Object.fromEntries(v.map((x, i) => [String(i), x])), heure);
  if (!v || typeof v !== 'object') return (v ?? null) as Donnee;
  if ((v as { '.sv'?: unknown })['.sv'] === 'timestamp') return heure;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resoudre(x, heure)] as const).filter(([, x]) => x !== null));
}

// ---------- Les règles ----------

/** Ce que les règles voient d'une donnée (`data`, `newData`, `root`). */
class Vue {
  constructor(private readonly arbre: Donnee, private readonly p: string[]) {}
  val() { return lireA(this.arbre, this.p); }
  exists() { return this.val() !== null; }
  child(c: string) { return new Vue(this.arbre, [...this.p, ...morceaux(c)]); }
  parent() { return new Vue(this.arbre, this.p.slice(0, -1)); }
  hasChild(c: string) { return this.child(c).exists(); }
  hasChildren(l?: string[]) { const v = this.val(); return l ? l.every((c) => this.hasChild(c)) : estObjet(v) && Object.keys(v).length > 0; }
  isString() { return typeof this.val() === 'string'; }
  isNumber() { return typeof this.val() === 'number'; }
  isBoolean() { return typeof this.val() === 'boolean'; }
}
const contexte = vm.createContext({});
vm.runInContext(`Object.assign(String.prototype, { matches(r) { return r.test(this); }, contains(x) { return this.includes(x); }, beginsWith(x) { return this.startsWith(x); } })`, contexte);
type Regle = (v: Record<string, unknown>) => boolean;
const compilees = new Map<string, Regle>();
function evaluer(texte: string | boolean, v: Record<string, unknown>): boolean {
  if (typeof texte === 'boolean') return texte;
  const noms = Object.keys(v), cle = `${noms.join(',')}|${texte}`;
  let f = compilees.get(cle);
  if (!f) { f = vm.runInContext(`(({ ${noms.join(', ')} }) => (${texte}) === true)`, contexte) as Regle; compilees.set(cle, f); }
  try { return f(v); } catch { return false; } // une règle qui échoue refuse, comme chez Firebase
}

export class ReglesRTDB {
  private readonly regles: Regles;
  constructor(fichier: { rules: Regles }) { this.regles = fichier.rules; }
  /** Les étages de règles du haut jusqu'au chemin, avec ce que valent les « $… » en route. */
  private etages(p: string[]): { r: Regles; p: string[]; v: Record<string, string> }[] {
    const l = [{ r: this.regles, p: [] as string[], v: {} as Record<string, string> }];
    for (const [i, k] of p.entries()) {
      const haut = l[l.length - 1], joker = Object.keys(haut.r).find((x) => x.startsWith('$'));
      const suite = Object.hasOwn(haut.r, k) ? haut.r[k] : joker ? haut.r[joker] : null;
      if (!suite || typeof suite !== 'object') break;
      l.push({ r: suite, p: p.slice(0, i + 1), v: Object.hasOwn(haut.r, k) ? haut.v : { ...haut.v, [joker!]: k } });
    }
    return l;
  }
  private vars(e: { p: string[]; v: Record<string, string> }, uid: string | null, avant: Donnee, apres: Donnee, now: number) {
    return { ...e.v, auth: uid === null ? null : { uid }, now, root: new Vue(avant, []), data: new Vue(avant, e.p), newData: new Vue(apres, e.p) };
  }
  peutLire(chemin: string, uid: string | null, arbre: Donnee, now = Date.now()): boolean {
    return this.etages(morceaux(chemin)).some((e) => e.r['.read'] !== undefined && evaluer(e.r['.read'] as string, this.vars(e, uid, arbre, arbre, now)));
  }
  /** Une écriture, de un ou plusieurs chemins à la fois : tous permis, ou rien. `apres` : l'arbre comme il serait. */
  peutEcrire(chemins: string[], uid: string | null, avant: Donnee, apres: Donnee, now: number): boolean {
    return chemins.every((c) => {
      const p = morceaux(c), et = this.etages(p);
      if (!et.some((e) => e.r['.write'] !== undefined && evaluer(e.r['.write'] as string, this.vars(e, uid, avant, apres, now)))) return false;
      // `.validate` : sur chaque étage du chemin et sur tout ce qui est écrit dessous, seulement là où il reste une donnée.
      const valide = (q: string[]): boolean => {
        const e = this.etages(q), bas = e[e.length - 1];
        if (lireA(apres, q) === null) return true;
        if (bas.p.length === q.length && bas.r['.validate'] !== undefined && !evaluer(bas.r['.validate'] as string, this.vars(bas, uid, avant, apres, now))) return false;
        const v = lireA(apres, q);
        return q.length < p.length || !estObjet(v) || Object.keys(v).every((k) => valide([...q, k]));
      };
      return Array.from({ length: p.length + 1 }, (_, i) => p.slice(0, i)).every(valide);
    });
  }
}

// ---------- Le serveur ----------

interface Client { uid: string | null; ws: WebSocket; ecoutes: Set<string>; auDepart: { chemin: string; fusion: boolean; d: unknown }[]; versClient: number; versServeur: number; messagesRecus: number }
export interface Reglages { port?: number; /** Un trajet, en ms. */ retardMs?: number; /** Écart au hasard ajouté au trajet, en ms, au plus. */ gigueMs?: number; regles?: { rules: Regles } }
export interface CompteFil { /** Octets sortis du serveur (ce que Firebase facture). */ sortis: number; entres: number; ecritures: number; refus: number; clients: number }

export class FauxFirebase {
  arbre: Donnee = null;
  retardMs: number; gigueMs: number;
  /** Vrai : le serveur ne répond plus à rien, sans couper (un tunnel). */ muet = false;
  /** Vrai : une écoute que les règles ne permettent plus est coupée tout de suite (Firebase ne documente pas ce cas). */ revoque = true;
  /** Les derniers refus (qui, quoi, où), pour comprendre. */ readonly refuses: string[] = [];
  readonly compte: CompteFil = { sortis: 0, entres: 0, ecritures: 0, refus: 0, clients: 0 };
  readonly regles: ReglesRTDB;
  private readonly clients = new Set<Client>();
  private constructor(private readonly wss: WebSocketServer, r: Reglages) {
    this.retardMs = r.retardMs ?? 0; this.gigueMs = r.gigueMs ?? 0;
    this.regles = new ReglesRTDB(r.regles ?? JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')) as { rules: Regles });
    wss.on('connection', (ws) => this.accueillir(ws));
  }
  static async ouvrir(r: Reglages = {}): Promise<FauxFirebase> {
    const wss = new WebSocketServer({ host: '127.0.0.1', port: r.port ?? 0 });
    await new Promise<void>((ok, non) => { wss.once('listening', ok); wss.once('error', non); });
    return new FauxFirebase(wss, r);
  }
  get port(): number { return (this.wss.address() as { port: number }).port; }
  /** Coupe toutes les connexions (ou celles d'un joueur) ; le serveur fait alors le ménage demandé, sauf `sansMenage`. */
  couper(uid?: string, sansMenage = false): void { for (const c of this.clients) if (uid === undefined || c.uid === uid) { if (sansMenage) c.auDepart = []; c.ws.terminate(); } }
  /** Joue tout de suite le ménage demandé par un joueur, comme si une vieille connexion à lui venait d'expirer chez Firebase. */
  expirer(uid: string): void { for (const c of this.clients) if (c.uid === uid) for (const x of c.auDepart) this.ecrire(uid, x.chemin, x.d, x.fusion); }
  async fermer(): Promise<void> { for (const c of this.clients) c.ws.terminate(); await new Promise<void>((ok) => this.wss.close(() => ok())); }

  /** Un trajet : les messages gardent leur ordre, même quand le hasard en retarde un. */
  private trajet(): (f: () => void) => void {
    let libre = 0;
    return (f) => {
      const t = Date.now(), a = Math.max(libre, t + this.retardMs + Math.random() * this.gigueMs);
      libre = a;
      if (a <= t) f(); else setTimeout(f, a - t);
    };
  }
  private accueillir(ws: WebSocket): void {
    const c: Client = { uid: null, ws, ecoutes: new Set(), auDepart: [], versClient: 0, versServeur: 0, messagesRecus: 0 };
    this.clients.add(c); this.compte.clients++;
    const aller = this.trajet(), retour = this.trajet();
    envois.set(c, (m) => {
      if (this.muet) return;
      const texte = JSON.stringify(m), n = Buffer.byteLength(texte), pris = n + (n < 126 ? 2 : 4);
      c.versClient += pris; this.compte.sortis += pris;
      retour(() => { if (ws.readyState === ws.OPEN) ws.send(texte); });
    });
    let morceau = '', attendus = 0;
    ws.on('message', (brut) => {
      const texte = String(brut), n = Buffer.byteLength(texte);
      c.versServeur += n + (n < 126 ? 6 : 8); this.compte.entres += n + (n < 126 ? 6 : 8);
      if (attendus === 0 && /^\d{1,6}$/.test(texte)) { attendus = Number(texte); morceau = ''; return; } // « 0 » : je suis là ; sinon, un message en plusieurs morceaux
      morceau += texte; if (attendus > 0) attendus--;
      if (attendus > 0) return;
      const entier = morceau; morceau = '';
      if (this.muet) return;
      aller(() => { if (!this.muet) this.recevoir(c, JSON.parse(entier) as MessageClient); });
    });
    ws.on('close', () => { this.clients.delete(c); envois.delete(c); for (const x of c.auDepart) this.ecrire(c.uid, x.chemin, x.d, x.fusion); });
    this.envoyer(c, { t: 'c', d: { t: 'h', d: { ts: Date.now(), v: '5', h: `127.0.0.1:${this.port}`, s: Math.random().toString(36).slice(2) } } });
  }
  private refuser(uid: string | null, quoi: string, ou: string): void { this.compte.refus++; this.refuses.push(`${uid} · ${quoi} · ${ou}`); if (this.refuses.length > 50) this.refuses.shift(); }
  private envoyer(c: Client, m: unknown): void { envois.get(c)?.(m); }

  private recevoir(c: Client, m: MessageClient): void {
    if (m.t !== 'd') return;
    const { r, a, b } = m.d, repondre = (s: string, d: unknown = '') => this.envoyer(c, { t: 'd', d: { r, b: { s, d } } });
    if (a === 'auth' || a === 'gauth') {
      try { const j = JSON.parse(Buffer.from(String(b.cred).split('.')[1], 'base64url').toString()) as { sub?: string; user_id?: string }; c.uid = j.user_id ?? j.sub ?? null; } catch { c.uid = null; }
      return c.uid ? repondre('ok', { auth: { uid: c.uid } }) : repondre('invalid_token', 'jeton illisible');
    }
    if (a === 'unauth') { c.uid = null; return repondre('ok'); }
    if (a === 'q') {
      if (!this.regles.peutLire(b.p, c.uid, this.arbre)) { this.refuser(c.uid, 'écoute', b.p); return repondre('permission_denied', 'Permission denied'); }
      c.ecoutes.add(b.p);
      this.envoyer(c, { t: 'd', d: { a: 'd', b: { p: morceaux(b.p).join('/'), d: lireA(this.arbre, morceaux(b.p)) } } });
      return repondre('ok', {});
    }
    if (a === 'n') { c.ecoutes.delete(b.p); return repondre('ok'); }
    if (a === 'p' || a === 'm') return this.ecrire(c.uid, b.p, b.d, a === 'm') ? repondre('ok') : repondre('permission_denied', 'Permission denied');
    if (a === 'o' || a === 'om') {
      if (!this.permis(c.uid, b.p, b.d, a === 'om')) { this.refuser(c.uid, 'ménage', b.p); return repondre('permission_denied', 'Permission denied'); }
      c.auDepart.push({ chemin: b.p, fusion: a === 'om', d: b.d });
      return repondre('ok');
    }
    if (a === 'oc') { c.auDepart = c.auDepart.filter((x) => x.chemin !== b.p); return repondre('ok'); }
    repondre('ok'); // statistiques de la bibliothèque
  }
  private preparer(chemin: string, d: unknown, fusion: boolean, now: number): { chemins: string[]; apres: Donnee } {
    const l: [string, unknown][] = fusion ? Object.entries((d ?? {}) as object).map(([k, v]) => [`${chemin}/${k}`, v]) : [[chemin, d]];
    return { chemins: l.map(([c]) => c), apres: l.reduce<Donnee>((x, [c, v]) => poserA(x, morceaux(c), resoudre(v, now)), this.arbre) };
  }
  private permis(uid: string | null, chemin: string, d: unknown, fusion: boolean): boolean {
    const now = Date.now(), { chemins, apres } = this.preparer(chemin, d, fusion, now);
    return this.regles.peutEcrire(chemins, uid, this.arbre, apres, now);
  }
  private ecrire(uid: string | null, chemin: string, d: unknown, fusion: boolean): boolean {
    this.compte.ecritures++;
    const now = Date.now(), { chemins, apres } = this.preparer(chemin, d, fusion, now), avant = this.arbre;
    if (!this.regles.peutEcrire(chemins, uid, avant, apres, now)) { this.refuser(uid, 'écriture', chemins.join(' + ')); return false; }
    this.arbre = apres;
    for (const c of this.clients) for (const p of [...c.ecoutes]) {
      if (this.revoque && !this.regles.peutLire(p, c.uid, apres)) { c.ecoutes.delete(p); this.envoyer(c, { t: 'd', d: { a: 'c', b: { p } } }); continue; }
      const q = morceaux(p);
      if (lireA(avant, q) !== lireA(apres, q)) this.envoyer(c, { t: 'd', d: { a: 'd', b: { p: q.join('/'), d: lireA(apres, q) } } });
    }
    return true;
  }
}
const envois = new WeakMap<Client, (m: unknown) => void>();
interface MessageClient { t: string; d: { r: number; a: string; b: { p: string; d?: unknown; cred?: string } } }

/** Un jeton de connexion d'essai : la forme d'un vrai, sans signature. */
export function jetonEssai(uid: string, plus: object = {}): string {
  const b = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
  return `${b({ alg: 'none', typ: 'JWT' })}.${b({ iss: 'essai', aud: 'essai', iat: t, exp: t + 3600, auth_time: t, sub: uid, user_id: uid, ...plus })}.`;
}

if (process.argv[1]?.endsWith('faux-firebase.ts')) {
  const f = await FauxFirebase.ouvrir({ port: Number(process.argv[2] ?? 9000), retardMs: Number(process.argv[3] ?? 0) });
  console.log(`Base imitée sur 127.0.0.1:${f.port} (${f.retardMs} ms par trajet)`);
}
