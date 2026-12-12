# Sonora Music

A compact glass-style music app for playing and searching your playlists and authorized local music files.

## Download

The Android APK is under 10 MB. Download it from the [latest release](https://github.com/syco2507-collab/sonora-music-app/releases/latest).

The APK is debug-signed for direct installation; it is not intended for Play Store publishing.

## Use the web app

Serve the `web` directory with a static web server and open `index.html`. Import audio files from your device to play and download them. Original files are played without re-encoding; format support depends on the browser.

## Source layout

- `web/` — app HTML, styles, player logic, and a small bundled demo loop
- `android/` — Android WebView wrapper source
- `sonora-music.apk` — installable Android build
