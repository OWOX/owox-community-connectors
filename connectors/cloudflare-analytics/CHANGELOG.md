# Changelog: Cloudflare Analytics

Newest version first. Each entry: the version, the date, who made the change, what changed and why.

## 1.0.2 · Dec 11, 2026 · Evgeniy Zapolskyi

- **Changed:** added `manifestUrl`, the address of the newest version of this manifest.
- **Why:** OWOX Data Marts can later check it for updates. Nothing a Data Mart reads changes.

## 1.0.1 · Dec 11, 2026 · Ruslan Obolonsky

- **Changed:** descriptions only. The connector description and the `row_key` and `sample_interval` descriptions of `bot_requests` no longer tell you to delete a day's rows before every reload, and the README's **Data model** section now says the model covers all twelve nodes.
- **Why:** both texts contradicted the rest of the connector. The README's **Limits** say each scheduled run safely reloads the last 3 days and only a backfill of a day older than about two weeks double-counts; the data model in OWOX/models now includes the three Workers nodes.

## 1.0.0 · Dec 10, 2026 · Ruslan Obolonsky

- **Changed:** First public version.
