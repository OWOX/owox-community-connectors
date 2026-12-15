# Changelog: ChatGPT Ads

Newest version first. Each entry: the version, the date, who made the change, what changed and why. The first entry needs no **Why**.

## 1.0.2 · Dec 15, 2026 · Evgeniy Zapolskyi

- **Changed:** added `manifestUrl`, the address of the newest version of this manifest.
- **Why:** OWOX Data Marts can later check it for updates. Nothing a Data Mart reads changes.

## 1.0.1 · Dec 14, 2026 · Ievgen Krasovytskyi

- **Changed:** descriptions only: `date`, `campaign_id`, `campaign_name`, `impressions` and `clicks` of `campaign_insights` now have descriptions. Nothing a Data Mart loads changes.
- **Why:** OWOX's website shows these descriptions as the field table on the source's public page, so every field needs one. Each description comes from the vendor's API documentation and the manifest.

## 1.0.0 · Dec 10, 2026 · Julija Ponomarenko

- **Changed:** first version.
