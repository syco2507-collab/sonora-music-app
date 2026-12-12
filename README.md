# Sonora Music

A compact, ad-free glass-style music app with local playback and online streaming from licensed Internet Archive audio.

## Download

The fullscreen Android APK is version 1.0 and under 10 MB. [Download the APK](https://github.com/syco2507-collab/sonora-music-app/raw/refs/heads/main/sonora-music.apk?download=1).

The APK supports Android 5.0+ (API 21+) and is debug-signed for direct installation; it is not intended for Play Store publishing. APKs cannot be installed on iPhones.

Online search returns Internet Archive items with Creative Commons or public-domain licenses, includes source/license links, and advances to the next track automatically. The Android app supports selecting multiple local files and saves online downloads through Android's download manager. No advertising is included.

## Use the web app

Serve the `web` directory with a static web server and open `index.html`. Search and stream licensed online tracks, or import your own audio files to play and download them. Original local files are played without re-encoding; format support depends on the browser.

## Source layout

- `web/` — app HTML, styles, player logic, and a small bundled demo loop
- `android/` — Android WebView wrapper source
- `sonora-music.apk` — installable Android build
