// Mentions légales et conditions générales de vente (étape 8b, 29/11/2026). Écran #legal, ouvert depuis
// la fenêtre d'achat et depuis « Plus ».
// ⚠ Les informations [À COMPLÉTER] doivent être données par Corentin avant les vrais paiements (mode
// « live » de Stripe), et le texte relu par un professionnel du droit : ce n'est pas un avis juridique.

import { REGLES } from '../../moteur';
import { prixTexte } from './achat';
import { CONTACT } from './stats';
import { app, enTete } from './commun';

export const INFOS_LEGALES = {
  editeur: 'Corentin Bailet, entrepreneur individuel (micro-entreprise)',
  siret: '[À COMPLÉTER : SIRET]',
  adresse: '[À COMPLÉTER : adresse postale professionnelle]',
  contact: CONTACT,
  tva: '[À COMPLÉTER : « TVA non applicable, article 293 B du CGI » si franchise en base, sinon numéro de TVA]',
  mediateur: '[À COMPLÉTER : médiateur de la consommation (nom, site)]',
};

export function ecranLegal() {
  const I = INFOS_LEGALES;
  const produits = Object.values(REGLES.boutiqueEuros);
  app.innerHTML = `
    <main class="sous-menu legal">
      ${enTete('Mentions légales et CGV', 'Wrestling Battle Card', '#')}
      <section class="bloc">
        <h2>Mentions légales</h2>
        <p><b>Éditeur</b> : ${I.editeur}. SIRET : ${I.siret}. Adresse : ${I.adresse}. Contact : <a href="mailto:${I.contact}">${I.contact}</a>.</p>
        <p><b>Hébergement</b> : le jeu est hébergé par GitHub, Inc. (88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis). Les comptes, sauvegardes et achats sont gérés avec Firebase (Google Ireland Ltd, Gordon House, Barrow Street, Dublin 4, Irlande), serveurs en Europe. Les paiements sont traités par Stripe Payments Europe Ltd (Dublin, Irlande).</p>
        <p><b>Données personnelles</b> : voir « Confidentialité » (onglet « Plus » de ton Profil).</p>
      </section>
      <section class="bloc">
        <h2>Conditions générales de vente</h2>
        <h3>1. Objet</h3>
        <p>Ces conditions s'appliquent aux achats en euros dans Wrestling Battle Card : paquets de pièces (monnaie du jeu) et Pass Lutteur. Ce sont des contenus numériques utilisables uniquement dans le jeu, sans valeur hors du jeu, ni remboursables en argent, ni échangeables entre joueurs.</p>
        <h3>2. Produits et prix</h3>
        <ul class="nv-liste">${produits.map((p) => `<li>${p.nom} : ${prixTexte(p.centimes)}${p.pass ? ' (valable jusqu\'à la fin de la saison en cours, c\'est-à-dire le dernier jour du mois, heure de Paris)' : ''}</li>`).join('')}</ul>
        <p>Prix en euros, toutes taxes comprises. ${I.tva}.</p>
        <h3>3. Compte</h3>
        <p>Un compte joueur (Google ou e-mail) est nécessaire pour acheter : l'achat y est rattaché et retrouvé sur tous les appareils. Les mineurs doivent avoir l'accord d'un parent ou responsable légal.</p>
        <h3>4. Paiement</h3>
        <p>Le paiement se fait sur la page sécurisée de Stripe (carte bancaire, Apple Pay, Google Pay). Le jeu et son éditeur n'ont jamais accès aux numéros de carte.</p>
        <h3>5. Livraison</h3>
        <p>Les pièces ou le pass sont ajoutés au compte dès la confirmation du paiement, en général en quelques secondes, et au plus tard au prochain passage par l'accueil du jeu. En cas de problème, écris à <a href="mailto:${I.contact}">${I.contact}</a> avec l'adresse e-mail du compte.</p>
        <h3>6. Droit de rétractation</h3>
        <p>Conformément à l'article L221-28 13° du Code de la consommation, le droit de rétractation ne s'applique pas aux contenus numériques fournis immédiatement après l'achat, lorsque le client l'a expressément demandé et a renoncé à ce droit. Cette demande et cette renonciation sont recueillies avant chaque paiement (case à cocher).</p>
        <h3>7. Évolution du jeu</h3>
        <p>Le jeu est en bêta : son contenu et ses règles peuvent évoluer. Les pièces achetées restent sur le compte.</p>
        <h3>8. Réclamations et médiation</h3>
        <p>Contact : <a href="mailto:${I.contact}">${I.contact}</a>. Médiateur de la consommation : ${I.mediateur}. Plateforme européenne de règlement des litiges : ec.europa.eu/consumers/odr.</p>
        <h3>9. Droit applicable</h3>
        <p>Droit français.</p>
      </section>
    </main>`;
  window.scrollTo(0, 0);
}
