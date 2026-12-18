# E-mails de demande de devis : Xsolla et Paddle

Préparés le 18/12/2026 (discussion « Micro-entreprise WBC »). En anglais : c'est la langue de leurs équipes
commerciales. Remplacer les « [À COMPLÉTER] » avant l'envoi, **depuis ta propre boîte mail**.

**Où les envoyer**
- **Xsolla** : formulaire « Contact sales » ou « Get started » sur xsolla.com (Xsolla Pay Station / Web Shop). Coller
  le texte dans le champ message. On peut aussi créer un compte gratuit dans le Publisher Account et écrire au support.
- **Paddle** : formulaire « Contact sales » sur paddle.com, ou créer un compte (paddle.com → Sign up) : Paddle vérifie
  ensuite le site et l'activité (« domain/website review »).

**Quand** : on peut demander dès maintenant pour comparer, en précisant que l'entreprise sera créée en janvier 2027.

---

## 1. E-mail à Xsolla

**Subject:** Pricing request – small indie web game (virtual currency + season pass), sole proprietor

Hello,

I am the solo developer of **Wrestling Battle Card**, a free-to-play Olympic wrestling card game playable in the
browser (installable web app), with iOS and Android versions planned for 2027.
Website: https://bailetco.github.io/wrestling-battle-card/

I am looking for a merchant of record for purchases on the website. Products:
- in-game currency packs: €0.99, €4.99, €9.99 and €19.99;
- a monthly season pass: €4.99.

About me:
- I will register as a **sole proprietor (French "micro-entreprise")** in **January 2027**.
- I live in **Saint-Barthélemy** (a French overseas collectivity, outside the EU VAT area). Players are mostly in France
  and Europe.
- Expected volume in the first year is small: [À COMPLÉTER : e.g. less than €1,000 per month].
- Today the game uses Stripe Checkout in test mode, with a server (Firebase Cloud Functions) that credits the player
  after a payment confirmation (webhook).

Could you please tell me:
1. Do you accept a sole proprietor established in Saint-Barthélemy?
2. Your exact fees for Pay Station / Web Shop: percentage, fixed fee, payment-method costs. Is the fee calculated on
   the gross price (VAT included) or the net price?
3. Do you collect and pay VAT and sales taxes for all countries as the merchant of record?
4. Payouts: currency (EUR?), minimum amount, frequency, bank requirements (French IBAN), and payout fees.
5. Refunds and chargebacks: who handles them and what does it cost me?
6. Is there any minimum volume, setup fee or monthly fee?
7. Integration: can I keep my own store page and only use your checkout with a webhook to my server?
8. Which tax forms do you need from me (e.g. W-8BEN)?

Thank you very much,
[À COMPLÉTER : prénom et nom]
Wrestling Battle Card
[À COMPLÉTER : e-mail de contact]

---

## 2. E-mail à Paddle

**Subject:** Can Paddle support a small indie web game (virtual currency + season pass)?

Hello,

I am the solo developer of **Wrestling Battle Card**, a free-to-play Olympic wrestling card game playable in the
browser (installable web app).
Website: https://bailetco.github.io/wrestling-battle-card/

I would like to use Paddle as merchant of record for purchases on the website:
- in-game currency packs (virtual coins, no cash value): €0.99, €4.99, €9.99 and €19.99;
- a monthly season pass: €4.99 (one-time purchase per season, or a subscription if better).

About me:
- I will register as a **sole proprietor (French "micro-entreprise")** in **January 2027**.
- I live in **Saint-Barthélemy** (a French overseas collectivity, outside the EU VAT area). Players are mostly in France
  and Europe.
- Expected volume in the first year is small: [À COMPLÉTER : e.g. less than €1,000 per month].
- The game currently uses Stripe Checkout in test mode, with a webhook to my server (Firebase Cloud Functions).

Could you please confirm:
1. Does Paddle accept **in-game virtual currency** and a game season pass? (I understand some games are not accepted.)
2. Do you accept a sole proprietor established in Saint-Barthélemy?
3. Your fees: is it 5% + $0.50 per transaction? Are there extra fees for international cards, currency conversion or
   payouts? On low prices like €0.99, what would the real fee be?
4. Payouts: currency (EUR?), minimum amount, frequency, French IBAN accepted?
5. Refunds and chargebacks: who handles them, and at what cost?
6. Which documents do you need for the account review, and which tax forms (e.g. W-8BEN)?

Thank you,
[À COMPLÉTER : prénom et nom]
Wrestling Battle Card
[À COMPLÉTER : e-mail de contact]

---

## 3. Ce qu'on regarde dans les réponses (tableau à remplir)

| Question | Xsolla | Paddle |
|---|---|---|
| Accepte Saint-Barth + micro-entreprise ? | | |
| Accepte la monnaie virtuelle d'un jeu ? | | |
| Commission totale sur un achat de 4,99 € | | |
| Commission totale sur un achat de 0,99 € | | |
| Gère toute la TVA ? | | |
| Versements : devise, minimum, fréquence | | |
| Remboursements et litiges : coût | | |
| Frais fixes (installation, mensuel) | | |

À noter : sur Paddle, les frais fixes (0,50 $) mangent la moitié d'un achat à 0,99 €. Si Paddle est choisi, il
vaudra mieux retirer le pack à 0,99 € du site (le garder seulement dans les applications).
