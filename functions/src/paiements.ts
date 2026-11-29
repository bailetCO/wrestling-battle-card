// Paiements par carte avec Stripe (étape 8b, 29/11/2026).
//
// creerPaiement (appelée par le jeu) : le joueur, connecté à un vrai compte, choisit un produit ; le
// serveur fixe le prix (PRODUITS, functions/src/regles.ts) et prépare une page de paiement Stripe
// (Checkout). Le jeu y envoie le joueur ; la carte n'est jamais vue par le jeu ni par ce serveur.
//
// stripeWebhook (appelée par Stripe) : quand un paiement est confirmé, Stripe prévient ce programme.
// Le message est signé (clé STRIPE_WEBHOOK_SECRET) : un faux message est refusé. Le paiement est noté
// dans paiements/<session> (une seule fois) et le portefeuille du joueur est crédité ; le jeu ajoute
// ensuite le crédit à la collection (étape 8a).
//
// Clés secrètes (Secret Manager, mises en place par GitHub, voir firebase/LISEZ-MOI.md) :
// STRIPE_SECRET_KEY (clé secrète Stripe, « sk_test_… » puis « sk_live_… ») et STRIPE_WEBHOOK_SECRET
// (« whsec_… », donnée par Stripe quand on déclare l'adresse de stripeWebhook).

import Stripe from 'stripe';
import { defineSecret } from 'firebase-functions/params';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { PRODUITS, ajouterCredit, creditProduit, lireSession, retourValide, type Credit } from './regles.js';
import { OPTIONS } from './options.js';

const CLE_STRIPE = defineSecret('STRIPE_SECRET_KEY');
const CLE_WEBHOOK = defineSecret('STRIPE_WEBHOOK_SECRET');
const stripe = () => new Stripe(CLE_STRIPE.value());

const RENONCIATION = 'Contenu numérique livré immédiatement après le paiement : en payant, tu demandes cette livraison immédiate et tu renonces à ton droit de rétractation (article L221-28 du Code de la consommation).';

export const creerPaiement = onCall({ ...OPTIONS, secrets: [CLE_STRIPE] }, async (requete) => {
  const jeton = requete.auth?.token;
  if (!requete.auth || !jeton || jeton.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('unauthenticated', 'Connecte-toi à ton compte pour acheter : ton achat sera ainsi toujours retrouvé.');
  }
  const d = (requete.data ?? {}) as Record<string, unknown>;
  const produit = PRODUITS[String(d.produit ?? '')];
  if (!produit) throw new HttpsError('invalid-argument', 'Produit inconnu.');
  if (d.renonciation !== true) throw new HttpsError('failed-precondition', 'Coche la case sur la livraison immédiate pour continuer.');
  if (d.majeur !== true) throw new HttpsError('failed-precondition', 'Coche la case : 18 ans ou l\'accord d\'un parent.');
  if (!retourValide(d.retour)) throw new HttpsError('invalid-argument', 'Adresse de retour refusée.');
  const uid = requete.auth.uid;
  if (produit.pass) {
    const p = await getFirestore().doc(`portefeuilles/${uid}`).get();
    const fin = p.exists ? String(p.data()?.passJusqua ?? '') : '';
    if (fin && new Date(fin) > new Date()) throw new HttpsError('failed-precondition', 'Ton pass est déjà actif.');
  }
  const retour = String(d.retour).split(/[?#]/)[0];
  const meta = { uid, produit: produit.id, renonciation: 'oui', majeur: 'oui' };
  const session = await stripe().checkout.sessions.create({
    mode: 'payment',
    line_items: [{ quantity: 1, price_data: { currency: 'eur', unit_amount: produit.centimes, product_data: { name: `Wrestling Battle Card · ${produit.nom}` } } }],
    success_url: `${retour}?paiement=ok`,
    cancel_url: `${retour}?paiement=annule`,
    client_reference_id: uid,
    ...(typeof jeton.email === 'string' ? { customer_email: jeton.email } : {}),
    metadata: meta,
    payment_intent_data: { metadata: meta },
    locale: 'fr',
    custom_text: { submit: { message: RENONCIATION } },
  });
  if (!session.url) throw new HttpsError('internal', 'Stripe n\'a pas donné de page de paiement.');
  return { url: session.url };
});

export const stripeWebhook = onRequest({ ...OPTIONS, secrets: [CLE_STRIPE, CLE_WEBHOOK] }, async (req, res) => {
  let evenement: Stripe.Event;
  try {
    evenement = stripe().webhooks.constructEvent(req.rawBody, String(req.headers['stripe-signature'] ?? ''), CLE_WEBHOOK.value());
  } catch {
    res.status(400).send('Signature refusée.');
    return;
  }
  if (evenement.type === 'checkout.session.completed' || evenement.type === 'checkout.session.async_payment_succeeded') {
    const s = evenement.data.object as Stripe.Checkout.Session;
    const lu = lireSession(s);
    if (lu) {
      const db = getFirestore();
      await db.runTransaction(async (tx) => {
        const refPaiement = db.doc(`paiements/${lu.id}`);
        const refPortefeuille = db.doc(`portefeuilles/${lu.uid}`);
        const [deja, porte] = await Promise.all([tx.get(refPaiement), tx.get(refPortefeuille)]);
        if (deja.exists) return; // déjà crédité (Stripe peut envoyer le même message plusieurs fois)
        const maintenant = new Date();
        const apres = ajouterCredit(porte.exists ? (porte.data() as { credits?: Credit[]; passJusqua?: string }) : null, creditProduit(lu.produit, maintenant), lu.id, maintenant);
        tx.set(refPortefeuille, { ...apres, maj: FieldValue.serverTimestamp() });
        tx.set(refPaiement, {
          uid: lu.uid, produit: lu.produit.id, centimes: s.amount_total ?? lu.produit.centimes, devise: s.currency ?? 'eur',
          modeTest: !s.livemode, renonciation: s.metadata?.renonciation === 'oui', date: FieldValue.serverTimestamp(),
        });
      });
    }
  }
  res.json({ recu: true });
});
