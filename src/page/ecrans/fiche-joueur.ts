// Fiche d'un joueur (04/12/2026, demandes de Corentin) : pseudo, niveau et carte Personnage (avec sa photo
// acceptée), lus par le serveur (« Voir le profil » d'un ami mutuel, ou n'importe quel joueur pour
// l'administrateur). L'administrateur y trouve aussi « Offrir un cadeau » : n'importe quel cadeau d'événement,
// avec un motif que le joueur voit ; il le reçoit à sa prochaine visite de l'accueil (portefeuille).
// Ouverte depuis Mes amis (👤), le chat général et la liste « Joueurs avec un compte » du tableau de bord.

import { echap } from './commun';
import { ouvrirFenetre } from './combat';
import { faceCarte, NOM_RARETE } from '../carte';
import { defDepuisFiche, ID_PERSONNAGE } from '../personnage';
import { photoDe } from '../photos-cartes';
import { PHOTOS_CARTES } from '../portrait';
import { puissanceDe } from './filtres';
import { niveauCarte, trouverLutteur } from '../../moteur';
import { lireProfilAmi } from '../amis-en-ligne';
import { blocBadges, blocStats, brancherBadges } from './badges';
import { adminConnu } from '../admin';
import { crediterJoueur } from '../portefeuille-en-ligne';
import { optionsCartes } from './evenements';
import { CADEAUX, ID_CADEAUX } from '../../../functions/src/evenements-regles';
import { icone } from './icones';

const blocOffrir = () => `<form class="form-compte fiche-offrir" data-offrir novalidate>
    <h3>${icone('cadeau')} Offrir un cadeau</h3>
    <label>Cadeau<select name="cadeau">${ID_CADEAUX.map((id) => `<option value="${id}">${echap(CADEAUX[id].nom)}</option>`).join('')}</select></label>
    <label data-offrir-quantite hidden>Quantité<input type="number" name="quantite" min="1" step="1" inputmode="numeric"></label>
    <label data-offrir-carte hidden>Carte spéciale du pack mystère<select name="carte">${optionsCartes()}</select></label>
    <label>Motif (le joueur le voit)<input type="text" name="motif" maxlength="100" value="Cadeau de Cocoach"></label>
    <button class="principal" type="submit">Offrir</button>
    <p class="etat-compte" role="status"></p>
  </form>`;

function brancherOffrir(f: HTMLFormElement, uid: string, pseudo: string) {
  const choix = f.querySelector<HTMLSelectElement>('[name=cadeau]')!;
  const champQ = f.querySelector<HTMLElement>('[data-offrir-quantite]')!;
  const champC = f.querySelector<HTMLElement>('[data-offrir-carte]')!;
  const maj = () => {
    const q = CADEAUX[choix.value as keyof typeof CADEAUX]?.quantite;
    champQ.hidden = !q;
    if (q) {
      const input = champQ.querySelector('input')!;
      input.max = String(q.max);
      input.value = String(q.defaut);
      champQ.firstChild!.textContent = `Quantité (${q.unite})`;
    }
    champC.hidden = choix.value !== 'pack-mystere';
  };
  choix.addEventListener('change', maj);
  maj();
  const etat = (t: string, err = false) => { const p = f.querySelector('.etat-compte')!; p.textContent = t; p.className = `etat-compte ${err ? 'erreur' : 'succes'}`; };
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const v = (n: string) => (f.querySelector<HTMLInputElement | HTMLSelectElement>(`[name=${n}]`)!.value ?? '').trim();
    const bouton = f.querySelector<HTMLButtonElement>('button[type=submit]')!;
    bouton.disabled = true;
    etat('Envoi…');
    try {
      await crediterJoueur({ uid, cadeau: v('cadeau'), quantite: Number(v('quantite') || 1), carte: v('carte'), motif: v('motif') });
      const q = CADEAUX[v('cadeau') as keyof typeof CADEAUX];
      etat(`C'est fait : ${pseudo} reçoit « ${q?.nom ?? v('cadeau')} »${q?.quantite ? ` (${v('quantite')} ${q.quantite.unite})` : ''} à sa prochaine visite de l'accueil.`);
    } catch (err) {
      etat(err instanceof Error ? err.message : 'Erreur', true);
    } finally {
      bouton.disabled = false;
    }
  });
}

// `pseudo` : celui connu à l'ouverture (remplacé par celui du profil s'il existe) ; `bas` : ligne en plus (HTML sûr).
export async function ouvrirFicheJoueur(uid: string, pseudo: string, bas = '') {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid)) return;
  const nom = echap(pseudo || 'Joueur');
  const admin = adminConnu();
  const f = ouvrirFenetre(`<div class="profil-ami">
    <h2>👤 ${nom}</h2>
    <div class="profil-ami-corps"><p class="note">Chargement…</p></div>
    ${bas}
    ${admin ? blocOffrir() : ''}
    <div class="fin-boutons"><button class="secondaire" data-fermer>Fermer</button></div>
  </div>`, true);
  const offrir = f.querySelector<HTMLFormElement>('[data-offrir]');
  if (offrir) brancherOffrir(offrir, uid, pseudo || 'Le joueur');
  const corps = f.querySelector<HTMLElement>('.profil-ami-corps')!;
  let p;
  try { p = await lireProfilAmi(uid); } catch (e) { corps.innerHTML = `<p class="erreur">${echap((e as Error).message)}</p>`; return; }
  if (!corps.isConnected) return;
  if (!p) { corps.innerHTML = `<p class="note">${nom} n'a pas encore partagé son profil : il apparaîtra quand ${nom} ouvrira le jeu à jour.</p>`; return; }
  const gr = Number(p.perso?.gr) || 1;
  const d = p.perso ? defDepuisFiche(p.perso, ID_PERSONNAGE, gr) : null;
  const l = d ? { ...d, id: trouverLutteur(String(p.perso!.s)).id } : null;
  const niveau = l ? niveauCarte(l, gr) : null;
  const idPhoto = `membre-${uid}`;
  const carte = () => (l && niveau ? faceCarte(PHOTOS_CARTES[idPhoto] ? { ...l, id: idPhoto } : l, niveau, { puissance: puissanceDe(l, niveau) }) : '');
  corps.innerHTML = `<p class="profil-ami-niveau">Coach <b>${echap(p.pseudo)}</b> · niveau <b>${p.niveau}</b></p>
    ${l && niveau ? `<div class="profil-ami-carte">${carte()}</div><p class="note">${echap(l.nom)} · ${echap(l.origine)} · ${NOM_RARETE[niveau]}</p>` : '<p class="note">Pas encore de carte Personnage.</p>'}
    ${p.stats ? blocStats(p.stats, 'Ses stats') : ''}
    ${p.badges ? blocBadges(p.badges, 'Ses badges') : ''}`;
  if (p.badges) brancherBadges(corps, p.badges);
  if (l && !PHOTOS_CARTES[idPhoto]) void photoDe(uid).then((ph) => {
    const z = corps.querySelector('.profil-ami-carte');
    if (!ph || !z?.isConnected) return;
    PHOTOS_CARTES[idPhoto] = ph;
    z.innerHTML = carte();
  });
}
