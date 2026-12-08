# Lumen Optics

An eyewear store with a customer storefront and an admin panel, built with plain HTML/JS and Firebase. Card payments run through Stripe, and cash on delivery is also supported.

## Features
- **Storefront** (`index.html`): lens-tint preview, product grid with shape filters, cart, checkout with prescription notes, flat $8 shipping under $100
- **Admin panel** (`admin.html`): sign-in, live orders with full specs, status updates, search/filter, CSV export, product and stock management, sales stats
- **Payments** (`functions/`): Stripe Checkout, prices recalculated on the server, orders marked paid by webhook, stock reduced automatically
- **Security** (`firestore.rules`): customers can only create orders; only admins can read or edit them

## Project structure
```
index.html            storefront
admin.html            admin panel
firebase-config.js    your Firebase web config
firestore.rules       database security rules
firebase.json         Firebase deploy settings
functions/            Stripe checkout + webhook (Cloud Functions)
```

## Setup
1. **Firebase project:** create one at console.firebase.google.com, enable **Firestore** and **Authentication > Email/Password**, then add a **Web app**.
2. **Config:** paste the web app config into `firebase-config.js`. Firebase web keys are meant to be public; the security rules protect your data, so it is safe to commit this file.
3. **Admin account:** create a user under Authentication, copy its UID, then in Firestore create a document in the `admins` collection with that UID as the document ID.
4. **Rules:** run `firebase deploy --only firestore:rules`.
5. **Products:** sign in at `/admin.html` and add your products. Until you do, the storefront shows demo items.

## Card payments (Stripe)
Requires the Firebase **Blaze** plan and a Stripe account in a supported country.
```bash
cd functions && npm install && cd ..
firebase functions:secrets:set STRIPE_SECRET_KEY
firebase deploy --only functions
```
In Stripe, add a webhook for `checkout.session.completed` pointing at the deployed `stripeWebhook` URL, then:
```bash
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
firebase deploy --only functions
```
Then set `cardPayments = true` in `firebase-config.js` to show the card option at checkout. Use Stripe test keys first. Never commit secret keys: they live in Firebase secrets, not in this repo.

## Deploy the site
- **GitHub Pages:** push to GitHub, then Settings > Pages > deploy from the `main` branch, root folder. Add your Pages domain under Firebase Authentication > Settings > Authorized domains so admin sign-in works.
- **Firebase Hosting:** `firebase deploy --only hosting`

## Customize
- Shop name: search for "Lumen Optics" in `index.html` and `admin.html`
- Shipping fee and free-shipping threshold: the `tot` function in `index.html` and the matching lines in `functions/index.js`
- Currency: `CURRENCY` in `functions/index.js`

## Roadmap
Discount codes, order confirmation emails, customer order tracking, product photos and per-frame pages.

## 3D hero model
Put a model named `glasses.glb` in the `models/` folder and it replaces the animated hero glasses. Name the lens material or mesh with "lens" or "glass" in it so the tint swatches can recolor it. Use an uncompressed GLB (no Draco), ideally under 10 MB.
