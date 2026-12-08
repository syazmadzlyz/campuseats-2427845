# CampusEats (`campuseats-2427845`)

- **Live URL:** https://campuseats-2427845.web.app
- **Firebase project ID:** `campuseats-2427845`
- **Personal feature (Digit 5):** Daily special with live countdown

CampusEats is a React + Vite Progressive Web App backed by Firebase Authentication, Cloud Firestore, and Firebase Hosting.

## Running Locally

```bash
npm install
npm run dev          # development server (service worker disabled)
npm run test:run     # unit and component tests (Vitest)
npm run build        # production bundle
npm run preview      # test PWA & service worker locally
npm run deploy       # build and deploy to Firebase Hosting
```

## PWA & Custom Offline Page (`/offline.html`)

CampusEats includes a web app manifest (`public/manifest.webmanifest`), install icons (`public/icons/`), an **Install app** button in the header (`src/hooks/useInstallPrompt.js`), and a hand-written service worker (`public/sw.js`) registered only in production builds.

`public/sw.js` caches `/offline.html` during `install` and returns it for page navigations only when **both** the network request and the cached `/index.html` fail. CampusEats rarely needs `/offline.html` because it is a React single-page app built on the **app shell model**: every route (`/`, `/orders`, `/cart`, `/vendor/:id`) is rendered client-side by the single cached `/index.html` and its hashed Vite JS/CSS bundle. As long as `/index.html` is in Cache Storage, navigating offline loads the app shell directly instead of hitting the fallback page. `/offline.html` only appears as a last resort if the shell itself was never cached or was evicted from cache while offline.
