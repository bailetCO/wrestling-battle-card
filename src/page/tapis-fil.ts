// Le fil entre les deux téléphones d'un combat au chrono en ligne (Corentin, 11/12/2026). Il ne fait que porter des
// textes : ce qu'ils veulent dire est dans src/moteur/tapis-ligne.ts. Pas de serveur du jeu ici : les mêmes relais
// publics que le combat entre amis (enligne.ts), sur leurs propres sujets, sans rien garder en mémoire chez eux.
// Un message peut se perdre ou arriver deux fois : le dialogue est fait pour.

import mqtt from 'mqtt';
import { RELAIS, type Role } from './enligne';

export interface FilTapis {
  envoyer(texte: string): void;
  surMessage(fn: (texte: string) => void): void;
  connecte(): boolean;
  /** Un mot pour l'écran d'attente quand le fil ne s'ouvre pas (essai du fil Firebase, fil-option.ts). */
  note?(): string | null;
  fermer(): void;
}

/** Code d'une salle chrono : 5 lettres (une salle de cartes en a 4), faciles à dicter (sans I, O, L). */
export function nouveauCodeTapis(): string {
  const lettres = 'abcdefghjkmnpqrstuvwxyz';
  return Array.from({ length: 5 }, () => lettres[Math.floor(Math.random() * lettres.length)]).join('');
}
export const codeTapisValide = (c: string) => /^[a-z]{5}$/.test(c);

/** Par les relais publics. On écoute les deux, on n'écrit que sur le premier branché (deux fois moins de trafic).
 *  `sujet` : le mode de jeu (« tapis » pour le combat au chrono, « duel » pour le duel éclair), pour que deux salles de même code ne se croisent pas. */
export function filRelais(code: string, role: Role, adresses: string[] = RELAIS, sujet = 'tapis'): FilTapis {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const base = `wbc/v1/${sujet}/${code}/`;
  const mien = base + (role === 'hote' ? 'h' : 'i'), sien = base + (role === 'hote' ? 'i' : 'h');
  let ecoute: (texte: string) => void = () => undefined;
  const clients = adresses.map((url, i) => {
    const c = mqtt.connect(url, { clientId: `wbct-${id}-${i}`, keepalive: 20, clean: true, reconnectPeriod: 3000, connectTimeout: 8000 });
    c.on('connect', () => c.subscribe(sien));
    c.on('error', () => undefined);
    c.on('message', (topic, payload) => { if (topic === sien && payload.length) ecoute(payload.toString()); });
    return c;
  });
  return {
    envoyer(texte) { clients.find((c) => c.connected)?.publish(mien, texte, { retain: false, qos: 0 }); },
    surMessage(fn) { ecoute = fn; },
    connecte: () => clients.some((c) => c.connected),
    fermer() { for (const c of clients) c.end(true); },
  };
}

/** Entre deux onglets du même navigateur (essais sur l'ordinateur, robot). */
export function filLocal(code: string, role: Role, sujet = 'tapis'): FilTapis {
  const canal = new BroadcastChannel(`wbc-${sujet}-${code}`);
  let ecoute: (texte: string) => void = () => undefined;
  canal.onmessage = (ev) => { const d = ev.data as { de?: string; texte?: string }; if (d && d.de !== role && typeof d.texte === 'string') ecoute(d.texte); };
  return {
    envoyer(texte) { canal.postMessage({ de: role, texte }); },
    surMessage(fn) { ecoute = fn; },
    connecte: () => true,
    fermer() { canal.close(); },
  };
}

/** Pour le robot d'essai (aperçu seulement) : deux navigateurs séparés, reliés par le robot lui-même. */
interface FenetreRobot { __filEnvoyer?: (texte: string) => void; __filRecu?: (texte: string) => void }
export function filRobot(): FilTapis | null {
  const f = window as unknown as FenetreRobot;
  if (!f.__filEnvoyer) return null;
  return {
    envoyer(texte) { f.__filEnvoyer?.(texte); },
    surMessage(fn) { f.__filRecu = fn; },
    connecte: () => true,
    fermer() { delete f.__filRecu; },
  };
}
