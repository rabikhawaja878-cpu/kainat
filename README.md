# Love Letter 💌

An interactive romantic digital love letter (React Native + Expo SDK 51, TypeScript).
The installed app name is **Kainat**.

## All text lives in one file
Edit src/config.ts (name, passkey, captions, poem, letter text, ...).

## Media (no code changes needed)
Upload files to these folders on GitHub, then run the "Build APK" workflow:

- assets/gallery/ photos for the gallery (order and captions come from file names)
- assets/beauty/ two pictures named left and right
- assets/sounds/ one sound named no
- assets/icon/ the app icon named icon.png

Each folder has its own README with the exact naming rules.
The script scripts/generate-media.js scans the folders and writes src/generated/media.ts.
The app works even when all folders are empty.

## Build the APK on GitHub
1. Settings > Actions > General > Workflow permissions > Read and write.
2. Releases > Create new release > new tag v1.0.0 > Publish.
   (Or Actions > Build APK > Run workflow.)
3. Download Kainat-<tag>.apk from Releases and install it.

## Local run
npm install --legacy-peer-deps
npx expo start


## Kainat web app

A separate browser version lives in `web/`. It uses the existing `assets/` media folder and does not require the Expo app to run.

- Web source: `web/src/`
- Local development: `cd web && npm install && npm run dev`
- Production build: `cd web && npm run build`
- Deployment: `.github/workflows/deploy-web.yml` deploys the site to GitHub Pages when `web/**` or `assets/**` changes on `main`.

The web version is designed for anyone who has the website link. Its passkey is a playful front-end gate, not secure authentication: files stored in this public repository (including photos, audio and video) can be accessed directly by anyone.