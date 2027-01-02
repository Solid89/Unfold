# Unfold for Android

A thin Android shell around the game in `../game`. The build packs that whole folder into the app (`packGame` in `app/build.gradle.kts`), so a new web build is a new Android build with nothing else to do. The game is served to a WebView from inside the app, so it is fully offline and keeps its saves (localStorage) on the device. The app asks for no permissions.

- Android 8.0 or newer (minSdk 26).
- Back button: goes back through the game's screens, then leaves the app.
- Built by `.github/workflows/android.yml` (debug APK, unsigned for the store).

Not done yet: Google Play Billing for the store packs (the store is a preview on the web too), notifications for the daily reminder, a signed release build, Play Store listing. Real-device testing has not happened.
