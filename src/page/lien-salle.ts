// WBC-08 (Corentin, 22/12/2026, choix a) : inviter un ami d'un seul geste. Le bouton « Inviter » d'une salle entre amis (tapis
// ou cartes) envoie un lien `?salle=CODE` par le menu de partage du téléphone (sinon, il est copié). L'ami qui touche le lien
// entre directement dans la salle, après la création de son lutteur s'il n'a jamais joué (le code attend dans la session,
// comme l'invitation d'un pôle : clan.ts). Le code reste affiché dans la salle pour qui préfère le dicter.
import { REGLES } from '../moteur/config';
import { partagerSysteme } from './recaler';

const I = REGLES.primeTime.tapis.entreAmis.invitation;
const CLE = 'wbc-lien-salle';

/** Un code de salle entre amis : 4 lettres aux cartes, 5 sur le tapis (en minuscules, comme les salles). */
export const codeLienValide = (code: string): boolean => /^[a-z]{4,5}$/.test(code);

/** Le lien d'invitation d'une salle (l'adresse du jeu ouvert, sans son #écran). */
export const lienSalle = (code: string, base = `${location.origin}${location.pathname}`): string => `${base}?salle=${code.toUpperCase()}`;

/** Lit une adresse : le code d'invitation qu'elle porte (ou null) et l'adresse sans lui. Sans affichage, pour les tests. */
export function codeDansAdresse(href: string): { code: string | null; present: boolean; propre: string } {
  const adresse = new URL(href);
  const present = adresse.searchParams.has('salle');
  const brut = (adresse.searchParams.get('salle') ?? '').trim().toLowerCase();
  adresse.searchParams.delete('salle');
  return { code: present && codeLienValide(brut) ? brut : null, present, propre: `${adresse.pathname}${adresse.search}${adresse.hash}` };
}

/** Au lancement : un lien d'invitation est retiré de l'adresse et son code gardé pour la session. Rend le code en attente. */
export function lireLienSalle(): string | null {
  try {
    const x = codeDansAdresse(location.href);
    if (x.present) {
      history.replaceState(history.state, '', x.propre);
      if (x.code) sessionStorage.setItem(CLE, x.code);
    }
    return sessionStorage.getItem(CLE);
  } catch { return null; }
}

/** Le code d'une invitation reçue, pas encore utilisée. */
export function lienSalleEnAttente(): string | null {
  try { const c = sessionStorage.getItem(CLE); return c && codeLienValide(c) ? c : null; } catch { return null; }
}

/** Prend le code en attente (il ne sert qu'une fois). */
export function prendreLienSalle(): string | null {
  const c = lienSalleEnAttente();
  try { sessionStorage.removeItem(CLE); } catch { /* navigation privée */ }
  return c;
}

export type Invitation = 'partage' | 'copie' | 'annule' | 'echec';

/** Le message envoyé avec le lien. */
export const texteInvitation = (code: string, sorte: 'tapis' | 'cartes'): string =>
  (sorte === 'tapis' ? I.texteTapis : I.texteCartes).replace('{code}', code.toUpperCase());

/** Ce que la salle dit après « Inviter » (rien quand le partage s'est fait ou que le joueur l'a fermé). */
export function texteApresInvitation(r: Invitation, code: string): string {
  if (r === 'copie') return I.copie;
  if (r === 'echec') return I.echec.replace('{code}', code.toUpperCase());
  return '';
}

/** « Inviter » : le menu de partage du téléphone ; sans lui (ou s'il échoue), le message et le lien sont copiés. */
export async function inviterSalle(code: string, sorte: 'tapis' | 'cartes'): Promise<Invitation> {
  const texte = texteInvitation(code, sorte), lien = lienSalle(code);
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try { await partagerSysteme({ title: 'Wrestling Battle Card', text: texte, url: lien }); return 'partage'; }
    catch (e) { if ((e as { name?: string } | null)?.name === 'AbortError') return 'annule'; }
  }
  try { await navigator.clipboard.writeText(`${texte} ${lien}`); return 'copie'; } catch { return 'echec'; }
}
