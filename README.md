# Rabbit Farm Manager — Phase 1

## Run
npm install && npm run dev      # web
npm test                        # unit tests (breeding/capacity logic)
## Android APK
npm run build && npx cap add android && npx cap sync android
cd android && ./gradlew assembleDebug   # APK: android/app/build/outputs/apk/debug/
Requires JDK 17 + Android SDK. Verify current target SDK / Play requirements before release.
## GitHub Pages
npm run build, then publish `dist/` (vite base is './').
## Backup
Phase 1 data lives in the device's IndexedDB. Export/restore is Phase 2.

## Status
IMPLEMENTED: persistent rabbits (CRUD, search, statuses, parents), cages (capacity, duplicate check, over-capacity confirm, movement log), breeding (31-day configurable due date, pregnancy only on manual confirm, relative warning), EN/AR with RTL, bottom nav, unit tests.
NOT YET (placeholders marked "Planned"): SQLite, photos/camera, QR, kindling/family tree, health, feed, finance, CCTV (needs media gateway), PDF/YouTube library, notifications, tasks, reports, sync, marketplace, FR/ES/DE/PT, logo/icons.
VERIFIED: npm install, tests (5 pass), TypeScript build, Capacitor android project generated. NOT VERIFIED: Gradle APK build (needs Android SDK) and on-device run.

## Automatic APK build on GitHub
Push to `main` (or Actions tab > "Build Android APK" > Run workflow). When it finishes, download `rabbit-farm-manager-debug-apk` from the run's Artifacts, unzip, install app-debug.apk on your phone (this is a debug-signed APK).
