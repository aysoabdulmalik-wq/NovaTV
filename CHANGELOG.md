# Changelog

## v7.0 — 2026-11-29
- First public-ready release.
- Per-user Xtream setup stored only in `%APPDATA%\NovaTV\config.json`; no credentials in source, data, or release ZIP.
- Harbor/Stremio-style home rows, genres, calendar, live search, discover, recommendations, and bilingual RTL UI.
- Built-in player with instant one-click start for MKV via local ffmpeg/HLS remux; optional VLC playback.
- Real MP4 downloads with progress, cancel, retry, remove, and local Range playback.
- Customize page: select all / deselect all.
- Continue Watching cards can be hidden from Home; new History tab lists everything played with restore/delete actions.
- Portable launcher detects Python/Edge and starts only the local NovaTV server; no installer, admin rights, registry writes, or process changes outside NovaTV.

## Known limits
- Provider has no official EPG/air dates; Calendar uses provider add dates.
- Provider search endpoint is unusable, so local catalog filtering is used.
- Download speed depends on the provider account/server.
