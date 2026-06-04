# 🎰 Takeaway Roulette

A live restaurant picker powered by the **Just Eat public API**, with full **PWA support** — install it on your phone's home screen like a native app.

---

## Quick start

```bash
unzip takeaway-roulette.zip
cd takeaway-roulette
npm install
npm start
# Open http://localhost:3000
```

---

## Installing on your phone

Once deployed to a public HTTPS URL:

### Android (Chrome)
1. Open the URL in Chrome
2. A banner will appear at the bottom — tap **Install**
3. Or: tap the ⋮ menu → **Add to Home screen**
4. The app gets its own icon and opens fullscreen

### iPhone / iPad (Safari)
1. Open the URL in **Safari** (must be Safari, not Chrome)
2. Tap the **Share** button (box with arrow pointing up)
3. Scroll down and tap **Add to Home Screen**
4. Tap **Add** — done

> **Note:** iOS requires HTTPS for PWA installation. Use a host like Railway or Render which provides HTTPS automatically.

---

## Deploy to Railway (free, 5 minutes)

1. Push the project to a GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repo — Railway auto-detects Node and runs `npm start`
4. Click **Generate Domain** to get your public HTTPS URL
5. Share that URL with anyone — works on all phones

---

## How it works

```
Phone browser → Your Express server → Just Eat API (uk.api.just-eat.io)
```

The service worker caches the app shell so it loads instantly on repeat visits, even with a poor connection. API calls (restaurant data) always go to the network.

---

## PWA features

- **Installable** — home screen icon, no App Store needed
- **Fullscreen** — no browser chrome when launched from home screen
- **Offline shell** — app loads even without internet (shows error only when fetching restaurants)
- **Fast** — app shell cached after first visit
- **Themed** — orange status bar matches the app on Android

---

## Project structure

```
takeaway-roulette/
├── server/
│   └── index.js              # Express + Just Eat proxy
├── public/
│   ├── index.html            # App shell
│   ├── manifest.json         # PWA manifest
│   ├── sw.js                 # Service worker
│   ├── css/style.css
│   ├── js/app.js             # Frontend + install prompt
│   └── icons/
│       ├── icon-192.png      # Android icon
│       ├── icon-512.png      # Splash / large icon
│       ├── apple-touch-icon.png  # iOS home screen icon
│       ├── favicon-32.png
│       └── favicon-16.png
├── package.json
└── README.md
```
