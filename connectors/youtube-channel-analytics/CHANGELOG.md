# Changelog: YouTube Channel Analytics

Newest version first. Each entry: the version, the date, who made the change, what changed and why.

## 1.1.0 · Dec 17, 2026 · Ievgen Krasovytskyi

- **Changed:** added the nodes `geography_daily`, `devices_daily`, `demographics_daily` and `revenue_daily`, and the fields `videos_added_to_playlists` and `videos_removed_from_playlists` to `channel_daily`. The OAuth block no longer asks for one fixed scope: the access token carries every scope the refresh token was granted, so existing credentials keep working and `revenue_daily` works once the token also has `yt-analytics-monetary.readonly`.
- **Why:** the YouTube data model in OWOX/models describes these tables and fields; the connector now loads everything the model shows.

## 1.0.1 · Dec 15, 2026 · Evgeniy Zapolskyi

- **Changed:** added `manifestUrl`, the address of the newest version of this manifest.
- **Why:** OWOX Data Marts can later check it for updates. Nothing a Data Mart reads changes.

## 1.0.0 · Dec 10, 2026 · Ruslan Obolonsky

- **Changed:** First public version.
