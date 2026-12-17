# Changelog: YouTube Channel

Newest version first. Each entry: the version, the date, who made the change, what changed and why.

## 1.1.0 · Dec 17, 2026 · Ievgen Krasovytskyi

- **Changed:** added the nodes `playlists` and `playlist_items`, the fields `favorite_count`, `license`, `licensed_content` and `made_for_kids` to `videos`, and the fields `thumbnail_url`, `hidden_subscriber_count`, `keywords` and `made_for_kids` to `channels`.
- **Why:** the YouTube data model in OWOX/models describes these tables and fields; the connector now loads everything the model shows.

## 1.0.1 · Dec 15, 2026 · Evgeniy Zapolskyi

- **Changed:** added `manifestUrl`, the address of the newest version of this manifest.
- **Why:** OWOX Data Marts can later check it for updates. Nothing a Data Mart reads changes.

## 1.0.0 · Dec 10, 2026 · Ruslan Obolonsky

- **Changed:** First public version.
