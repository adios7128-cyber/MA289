# Socialite

An all-in-one **desktop** hub for your social apps. Instagram, YouTube, X,
Reddit, Facebook, WhatsApp and more — each running fully inside one window,
with a sidebar to switch between them. You log in once per service and stay
logged in. It's free, it runs on your own machine, and it's yours.

This is an independent, open-source app inspired by the idea of bundling
social services into a single client. It is not affiliated with, endorsed by,
or connected to any of the services it links to or any commercial app of a
similar name.

## Why a desktop app and not a website?

Sites like Instagram, YouTube, Facebook and X send headers
(`X-Frame-Options` / CSP `frame-ancestors`) that **forbid a normal website
from embedding them in an `iframe`**. A browser-based clone therefore can't
actually show those services inside it.

A desktop app built with Electron uses a system-level web view
(`<webview>`), which is **not** subject to that restriction — so each service
loads and works normally. That's the trick the original App Store app uses
too (a native web view), and it's why this is built as a desktop app.

## Features

- **Sidebar of services** — click to switch instantly between them.
- **Persistent logins** — all services share one persistent session, so you
  stay signed in between launches (just like a browser profile).
- **Navigation toolbar** — back / forward / reload / home, plus "open in your
  real browser".
- **Add your own services** — click `＋` and paste any URL (Mastodon,
  LinkedIn, Tumblr, a news site… anything).
- **Remove / hide services** — right-click a sidebar icon.
- **Light & dark themes** — toggle with `◐`.
- **No short-form-video feeds by design** — it just opens the real sites; you
  decide what you use.

## Getting started

You need [Node.js](https://nodejs.org/) (v18+) installed.

```bash
cd socialite
npm install      # downloads Electron (~150 MB) the first time
npm start        # launches the app
```

## Building an installable app

To produce a real installer / app bundle you can double-click:

```bash
npm run dist          # build for your current OS
# or target a specific platform:
npm run dist:mac      # .dmg   (must be run on macOS)
npm run dist:win      # .exe   (NSIS installer)
npm run dist:linux    # .AppImage
```

Output lands in `dist/`. (Note: code-signing/notarisation for Mac/Windows
is optional and separate; unsigned builds run fine locally.)

## Known limitations & honest notes

- **"Sign in with Google" inside YouTube/others:** Google sometimes blocks
  OAuth in embedded web views ("this browser may not be secure"). The app
  routes auth popups to a real child window to help, but Google's policy can
  still block it in some cases. Logging into YouTube directly, or services
  that use their own login form (Instagram, Reddit, X, Facebook, WhatsApp
  Web), works normally.
- **WhatsApp Web** requires scanning the QR code with your phone, same as in
  a browser.
- This app **does not store your passwords** — each service handles its own
  login, exactly as if you opened it in a browser tab. Sessions live in
  Electron's local app data on your machine only.
- Respect each service's Terms of Service. This is a convenience client; it
  doesn't bypass paywalls, ads-policies, or rate limits.

## How it's built

- **Electron** — desktop shell + Chromium web views.
- **`main.js`** — creates the window, sets a normal desktop user-agent, and
  handles auth popups.
- **`preload.js`** — minimal, safe bridge to the renderer.
- **`renderer/`** — the UI: a sidebar and one `<webview>` per service, created
  lazily and kept alive so switching is instant.

No accounts, no servers, no subscriptions. Everything runs locally.

## License

MIT — do whatever you like with it.
