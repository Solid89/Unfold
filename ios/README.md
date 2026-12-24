# Unfold for iPhone and iPad

One app for both. The game itself is the folder `../game`, packed into the app at every build, so the app and the web version never drift apart. The app adds iCloud progress, touch feedback, a daily reminder and a Home Screen widget. It needs iOS or iPadOS 17 and collects no data.

## Publishing it

You need a Mac with Xcode 16 or later and a paid Apple developer account.

1. Open `Unfold.xcodeproj`, then `Config/Settings.xcconfig`. Fill in your **Team ID** and an **APP_ID** of your own, such as `com.yourname.unfold`. Nothing else has to change. Please don't push your own values if this repository should not show them.
2. In Xcode, Settings, Accounts: sign in. Signing is automatic, and Xcode registers the app, the widget, the App Group and iCloud by itself. If it shows a signing error, open Signing & Capabilities for `Unfold` and `UnfoldWidget` and press Try Again.
3. Try it on a device: choose it at the top and press Run.
4. At appstoreconnect.apple.com, Apps, press + and make a new app with the same bundle ID. The name there must be one that no other app uses. The name under the icon, `APP_NAME`, can stay as it is.
5. In Xcode choose *Any iOS Device*, then Product, Archive, then Distribute App, App Store Connect.
6. **To keep it private:** in App Store Connect, TestFlight, add an internal group and invite the player. An internal tester has to be added under Users and Access first; an external one only needs an email address, but Apple looks at the first build. Each build works for 90 days.
   **For the App Store:** add a description, screenshots, an age rating and a privacy policy address, answer "Data Not Collected" for privacy, and submit it for review.

For every later upload, raise `CURRENT_PROJECT_VERSION` by one.

## Bringing progress along

In the home-screen version: Settings, Back up, copy the text. In the app: Settings, Restore, paste it.

## What is where

| | |
|---|---|
| `App/` | The screen that shows the game, saves and iCloud, touch feedback, reminder |
| `Widget/` | Today's puzzle for the Home Screen |
| `Tests/` | Plays the real game inside the real app |
| `Config/` | `Settings.xcconfig` and what Xcode needs to know about the app |
| `make_project.py` | Writes the Xcode project. Only needed when a target or build setting changes |
| `../game/native.js` | The game's side of the bridge |

GitHub builds the app and plays it on a simulated iPhone and iPad after every change (`.github/workflows/ios.yml`), and keeps the pictures on the branch `ios-check`. It signs and uploads nothing.
