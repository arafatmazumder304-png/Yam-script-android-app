# YAM Scripts – Android App Project Guide

This repository includes a full **Capacitor + Android Studio Gradle project** inside `/android` (`com.yamscripts.app`) as well as prebuilt mobile testing binaries inside `/src` and `/public`:
- `src/yam-scripts.apk` — Signed Android APK ready to install and test directly on any Android mobile device.
- `src/yam-scripts.aab` — Signed Android App Bundle (`.aab`) for Play Store / internal app sharing testing.

## Project Structure
- `capacitor.config.ts` — App ID (`com.yamscripts.app`), App Name (`YAM Scripts`), and bundled/live URL configuration.
- `android/` — Complete native Android Studio Gradle project:
  - `android/app/src/main/AndroidManifest.xml` — Permissions (`INTERNET`, `ACCESS_NETWORK_STATE`) and launcher config.
  - `android/app/src/main/java/com/yamscripts/app/MainActivity.java` — Native WebView bridge with dark status bar, caching, and hardware Back button navigation.
  - `android/app/src/main/res/` — Generated `ic_launcher` mipmap icons (`mdpi` to `xxxhdpi`) and dark navy splash screens.
- `.github/workflows/build-android-apk.yml` — Automated GitHub Actions workflow to build both `.apk` and `.aab`.

## Rebuilding APK & AAB Locally
1. Run `npm install && npm run android:sync`.
2. Open the `android/` folder in **Android Studio** or run:
   ```bash
   cd android
   ./gradlew assembleDebug bundleRelease
   ```
