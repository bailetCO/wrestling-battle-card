// Le gabarit de l'écran du duel éclair (src/page/duel/ecran-duel.ts), tiré de la maquette du 16/12/2026. `{ADV}` : le nom de
// l'adversaire, échappé avant d'être posé. Chaque élément utile porte `data-cp` (pas d'id : le jeu en a déjà beaucoup).
export const GABARIT = `
  <div class="cp-scene" data-cp="scene"></div>
  <div class="cp-danger" data-cp="danger"></div>
  <header class="cp-score" aria-label="Score">
    <div class="cp-cadre">
      <p class="cp-cote cp-toi"><span>Toi</span><b data-cp="points0">0</b></p>
      <p class="cp-temps"><svg aria-hidden="true" width="16" height="23" viewBox="0 0 18 26"><path d="M2 2h14M2 24h14M4 2c0 7 10 7 10 11S4 17 4 24M14 2c0 7-10 7-10 11s10 4 10 11" fill="none" stroke="#f6d27a" stroke-width="2" stroke-linecap="round"/><path d="M6 21h6l-3-4z" fill="#f6d27a"/></svg><b data-cp="temps">0:45</b></p>
      <p class="cp-cote cp-lui"><b data-cp="points1">0</b><span>{ADV}</span></p>
      <div class="cp-souffle" data-cp="souffle0" role="meter" aria-label="Ton endurance" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <span class="cp-souffle-nom">Endurance</span>
      <div class="cp-souffle cp-souffle-lui" data-cp="souffle1" role="meter" aria-label="Endurance de {ADV}" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    </div>
  </header>
  <div class="cp-zones" data-cp="zones"></div>
  <div class="cp-noms" data-cp="noms" aria-hidden="true"><b class="rouge">Toi</b><b class="bleu">{ADV}</b></div>
  <i class="cp-eclat" data-cp="eclat" aria-hidden="true"></i>
  <i class="cp-retour" data-cp="retour" aria-hidden="true"><b></b></i>
  <label class="cp-vibreur" data-cp="vibreur" aria-hidden="true"><input type="checkbox" switch tabindex="-1"></label>
  <ol class="cp-suite" data-cp="suite" aria-label="Zones à défendre"></ol>
  <p class="cp-annonce" data-cp="annonce" aria-live="polite"></p>
  <div class="cp-bas" data-cp="bas">
    <button type="button" class="cp-rond" data-cp="tourner"><i></i><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M7 12a10 10 0 0 1 18.5 1M25 20A10 10 0 0 1 6.5 19" fill="none" stroke="#f6d27a" stroke-width="3.2" stroke-linecap="round"/><path d="M26.5 6v7.5H19M5.500 26v-7.500H13" fill="none" stroke="#f6d27a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Tourner</span></button>
    <div class="cp-milieu">
      <p class="cp-aide" data-cp="aide"></p>
      <button type="button" class="cp-grande" data-cp="grande" disabled><i></i><span>Grande Prise</span></button>
    </div>
    <button type="button" class="cp-rond" data-cp="feinter"><i></i><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M5 23c5 0 5-14 11-14s6 14 11 14" fill="none" stroke="#f6d27a" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="5 5"/><circle cx="16" cy="9" r="4.200" fill="#f6d27a"/></svg><span>Feinter</span></button>
  </div>
  <button type="button" class="cp-quitter" data-cp="quitter" aria-label="Quitter le duel" hidden>✕</button>
  <div class="cp-voile" data-cp="voile"></div>
  <section class="cp-carte" data-cp="carte">
    <p class="cp-sur" data-cp="sur">Lutte de plage</p>
    <h1 data-cp="titre">{ADV}</h1>
    <p class="cp-texte" data-cp="texte"></p>
    <div data-cp="extra" hidden></div>
    <p class="cp-etiquette" data-cp="nom-style" id="cp-nom-style">Ta façon de lutter</p>
    <div class="cp-choix" data-cp="styles" role="group" aria-labelledby="cp-nom-style"></div>
    <p class="cp-phrase" data-cp="phrase"></p>
    <p class="cp-etiquette" data-cp="nom-niveau" id="cp-nom-niveau">{ADV} est…</p>
    <div class="cp-choix" data-cp="niveaux" role="group" aria-labelledby="cp-nom-niveau"></div>
    <div class="cp-boutons"><button type="button" class="cp-regles-ouvrir" data-cp="ouvrir-regles">Règles</button><button type="button" class="cp-regles-ouvrir" data-cp="second" hidden></button><button type="button" class="cp-gemme" data-cp="lancer">Défier</button></div>
  </section>
  <dialog class="cp-regles" data-cp="regles" aria-labelledby="cp-titre-regles">
    <h2 data-cp="titre-regles" id="cp-titre-regles">Comment on gagne</h2>
    <ul>
      <li><b>Attaquer.</b> {ADV} découvre une zone. <em class="r">Rouge</em> : trop tôt. <em class="d">Dorée</em> : ta prise passe souvent. <em class="b">Brillante</em> : elle passe toujours.</li>
      <li><b>Les points.</b> Mis au sol ou sorti du cercle : 1 point. Les deux épaules plaquées : 3 points, avec une brillante sur un lutteur fatigué, ou ta Grande Prise.</li>
      <li><b>Se défendre.</b> Valide ses zones dans l’ordre, sur ton corps. Toutes brillantes : tu le contres.</li>
      <li><b>Tourner.</b> Quand il se prépare, tourne : son attaque est annulée. Au dernier moment, il attaque dans le vide. Puis le bouton se recharge.</li>
      <li><b>Le bord.</b> Bloquer et réussir tes prises font reculer l’autre. Au bord, le cercle rougit : pousse-le dehors, ou pivote pour te sauver.</li>
      <li><b>L’endurance.</b> Tout coûte. En garde, elle revient. Mais trop attendre donne une passivité : 1 point pour lui.</li>
    </ul>
    <button type="button" class="cp-gemme" data-cp="fermer-regles">Compris</button>
  </dialog>
  <p class="cp-tourne">Tourne ton téléphone : le duel se joue debout.</p>
  <p class="cp-charge" data-cp="charge">Chargement de la plage…</p>
`;
