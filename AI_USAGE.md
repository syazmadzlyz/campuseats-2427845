## Week 1
- Tool(s): ChatGPT.
- Help received: Setup, troubleshooting and component examples.
- My changes: Personalised cafeteria and menu details.
- Correction: Checked menu requirements against the lab sheet.

## Week 2
- Tool(s): ChatGPT.
- What I asked for: Troubleshooting and component guidance.
- What I kept, changed or rejected, and why: Used examples
  with my own vendor details, menus and prices.
- One thing the AI got wrong and how I fixed it: Partial
  editing instructions were unclear, so I used complete files.

  ## Week 3
- Tool(s): ChatGPT.
- What I asked for: Help troubleshooting a filename error.
- What I kept, changed or rejected, and why: Renamed
  Cartitem.jsx to CartItem.jsx to match the import.
- One thing the AI got wrong and how I fixed it: No incorrect
  troubleshooting advice identified in this step.

  ## Week 4
- Tool(s): ChatGPT.
- What I asked for: Brainstorming and help troubleshooting
  incorrect commands and code errors I could not identify.
- What I kept or changed: Corrected the syntax errors and
  disconnected code that ChatGPT identified.
- Incorrect advice: Misidentified which file contained the error.

  ## Week 5
- Tool(s): ChatGPT.
- What I asked for: Help troubleshooting Firebase setup in CampusEats
  and a redirect issue after logout.
- What I kept or changed: Kept the guest login prompt. I tested 
  the banner while signed out and with two accounts.
- Incorrect advice: The first logout flow sent me to the login page
  when I signed out from the cart. I changed it so CampusEats goes
  to the home page before signing out.

## Week 6
- Tool(s): Antigravity.
- What I asked for: Help troubleshooting Firestore listeners and
  moving my daily special countdown to use a Firestore timestamp.
- What I kept or changed: I followed the lab sheet for the
  services and hooks, and tested seeding, ordering, live status
  updates, and order cancel myself in Firebase Console.
- Incorrect advice: The home page first broke because vendors in
  Firestore do not store menu inside the vendor document, so I
  changed it to read specials from each menu subcollection.

## Week 7
- Tool(s): Antigravity.
- What I asked for: Help checking my Firestore security rules and
  setting up the daily special form in the vendor dashboard.
- What I kept or changed: I followed the lab sheet for roles,
  vendor approval, and the dashboard, and tested the rules myself
  in the Firebase Rules Playground with student and vendor roles.
- Incorrect advice: Re-seeding demo shops resets ownerUid to null,
  so I had to assign my shop's ownerUid back in Firestore Console
  after seeding before testing the vendor dashboard.

## Week 8
- Tool(s): Antigravity.
- What I asked for: Help setting up Vitest with jsdom, writing
  fake-timer tests for my daily special countdown, and checking
  firebase.json for single-page app rewrites.
- What I kept or changed: I added memo, useCallback, useMemo,
  lazy loading, and the four test files, then ran the tests,
  built the app, and deployed to Firebase Hosting myself.
- Incorrect advice: Remembered to add the rewrite rule in
  firebase.json and test /orders directly on the live URL so
  deep links do not return a 404 page.

## Week 9
- Tool(s): Antigravity.
- What I asked for: Help creating the web app manifest, PWA icons,
  hand-written service worker with offline app-shell caching,
  useInstallPrompt hook and header Install button, /offline.html
  stretch fallback, and Today's special manifest shortcut.
- What I kept or changed: Kept production-only service worker
  registration, network-first navigation with /index.html and
  /offline.html fallbacks, cache-first static assets, no-cache
  headers for /sw.js in firebase.json, and the /?view=special
  shortcut view. Added Vitest tests for useInstallPrompt, the
  Today's special shortcut, and the service worker lifecycle.
- Incorrect advice: The first service worker unit test failed in
  jsdom because import.meta.url resolves to an http URL instead
  of a file path, so I updated the test to read public/sw.js
  directly. Also checked that cross-origin Firebase requests and
  /__/ paths are skipped in sw.js.
