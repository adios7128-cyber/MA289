# Socialite (mobile)

An all-in-one **mobile** app for your social apps. Instagram, YouTube, X,
Reddit, Facebook, Bluesky, Pinterest, LinkedIn — each running fully inside one
app, with a slide-out menu to switch between them. Log in once per service and
stay logged in. Free, runs on your own phone, and it's yours.

This is an independent, open-source app inspired by the idea of bundling
social services into a single client. It is not affiliated with, endorsed by,
or connected to any of the services it loads or any commercial app of a
similar name.

## How it works

Each service is loaded in a native **WebView** (`react-native-webview`).
Unlike a website embedding an `iframe`, a native mobile WebView is allowed to
load Instagram / YouTube / etc. fully — that's the same technique the App Store
app uses. Cookies are shared and persisted, so you stay signed in between
launches, just like a browser.

## Features

- **Slide-out menu** of services — tap to switch instantly.
- **Visited services stay alive** in the background, so switching keeps your
  place; logins persist regardless via shared cookies.
- **Per-service navigation** — back gesture/button, pull-to-refresh, reload.
- **Add your own services** — tap **＋ Add a service** and paste any URL.
- **Remove / hide services** — long-press one in the menu.
- **Light & dark themes** — toggle in the top bar.
- Android hardware back navigates within the current service.

## Running it (no Mac or paid account needed to try it)

1. Install [Node.js](https://nodejs.org/) (v18+) on your computer.
2. Install the **Expo Go** app on your phone (free, from the App Store / Play
   Store).
3. Then:

   ```bash
   cd socialite-mobile
   npm install
   npm start
   ```

4. Scan the QR code shown in the terminal with your phone (Camera app on iOS,
   the Expo Go app on Android). The app opens on your device.

That's it — no Apple Developer account, no Xcode, no fees, just to run it.

## Turning it into a standalone installable app

To get a real `.apk` / `.ipa` you can install without Expo Go, use Expo's free
build service (EAS):

```bash
npm install -g eas-cli
eas build -p android --profile preview   # produces an installable .apk
# eas build -p ios   --profile preview   # iOS requires an Apple account to sign
```

Notes:
- **Android**: you can build and sideload an `.apk` for free.
- **iOS**: Apple requires a signing certificate; a free personal Apple ID lets
  you run it on *your own* device for 7-day windows, while publishing to the
  App Store needs the $99/yr Apple Developer Program. None of that is needed to
  just run it via Expo Go above.

## Honest notes & limitations

- **"Sign in with Google"** (e.g. for YouTube) can be blocked by Google's
  policy against logging in from embedded web views. Services with their own
  login form (Instagram, Reddit, X, Facebook) sign in normally; for Google
  accounts you may need to be already signed in via the device.
- The app **stores no passwords** — each service handles its own login inside
  its WebView, exactly like a browser. Sessions live only on your device.
- Keeping several services alive at once uses more memory; long-press to remove
  any you don't use.
- Respect each service's Terms of Service. This is a convenience client; it
  doesn't bypass paywalls, ads, or rate limits.

## Project layout

```
App.tsx                      main app: state, WebView stack, wiring
src/types.ts                 shared types
src/services.ts              default service list
src/theme.ts                 light / dark palettes
src/storage.ts               AsyncStorage persistence
src/components/TopBar.tsx    top app bar
src/components/Drawer.tsx    slide-out service list
src/components/AddServiceModal.tsx   add-a-service dialog
```

## License

MIT — do whatever you like with it.
