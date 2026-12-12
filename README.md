# Sonora Music

A compact glass-style music app for playing and searching your playlists and authorized local music files.

## Download

The Android APK is version 1.0 and under 10 MB. [Download the APK](https://github.com/syco2507-collab/sonora-music-app/raw/refs/heads/main/sonora-music.apk?download=1).

The APK supports Android 5.0+ (API 21+) and is debug-signed for direct installation; it is not intended for Play Store publishing. APKs cannot be installed on iPhones.

## Use the web app

Serve the `web` directory with a static web server and open `index.html`. Import audio files from your device to play and download them. Original files are played without re-encoding; format support depends on the browser.

## Source layout

- `web/` — app HTML, styles, player logic, and a small bundled demo loop
- `android/` — Android WebView wrapper source
- `sonora-music.apk` — installable Android build
