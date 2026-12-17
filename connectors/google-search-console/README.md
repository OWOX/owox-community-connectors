# <img src="../../assets/icons/google-search-console.svg" width="28" height="28" align="absmiddle" alt=""> Google Search Console

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ruslan Obolonsky · [GitHub](https://github.com/obolonsky-owox) · [LinkedIn](https://www.linkedin.com/in/ruslan-obolonsky/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/google-search-console/manifest.json)

Search performance of one Search Console property, from the [Search Console API](https://developers.google.com/webmaster-tools): daily clicks, impressions, CTR and position by date, query, page, query and page, and country and device, each breakdown in its own table. Two more tables hold performance in Google's generative AI features (AI Overviews and AI Mode) by date and by page. Three tables show the current state of the property: the properties the account can read, the submitted sitemaps, and the index status of URLs you choose. One Data Mart loads one property.

The performance tables load by date window with a 3-day lag, so only finalized days land. The API keeps 16 months, so you can load history from before you enabled the Search Console bulk export: the first run starts on the 1st of last month, and each backfill run covers up to 31 days, so 16 months take about 16 backfill runs. `sites`, `sitemaps` and `url_inspection` are refreshed in full on every run.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `sites` | `search_console_sites` | `site_url` | one property the connected account can read, with its permission level |
| `sitemaps` | `search_console_sitemaps` | `site_url`, `path` | one submitted sitemap, in its current state |
| `url_inspection` | `search_console_url_inspection` | `site_url`, `inspection_url` | one URL from `InspectUrls`, with its current index status |
| `performance_by_date` | `search_console_by_date` | `site_url`, `search_type`, `date` | the whole property on one day |
| `performance_by_query` | `search_console_by_query` | `site_url`, `search_type`, `date`, `query` | one search query on one day |
| `performance_by_page` | `search_console_by_page` | `site_url`, `search_type`, `date`, `page` | one landing page on one day |
| `performance_by_query_page` | `search_console_by_query_page` | `site_url`, `search_type`, `date`, `query`, `page` | one query and landing page pair on one day |
| `performance_by_country_device` | `search_console_by_country_device` | `site_url`, `search_type`, `date`, `country`, `device` | one country and device on one day |
| `ai_performance_by_date` | `search_console_ai_by_date` | `site_url`, `search_type`, `date` | the whole property in AI Overviews and AI Mode on one day |
| `ai_performance_by_page` | `search_console_ai_by_page` | `site_url`, `search_type`, `date`, `page` | one page in AI Overviews and AI Mode on one day |

Every performance row carries `search_type` from the `SearchType` parameter, and it is part of every performance key. Rows of different search types never overwrite each other.

## Parameters

| Parameter | What to enter |
|---|---|
| `ClientId` | Secret. The client ID of your OAuth client, from [Get the credentials](#get-the-credentials). |
| `ClientSecret` | Secret. The client secret of the same OAuth client. |
| `RefreshToken` | Secret. The refresh token from [Get the credentials](#get-the-credentials). |
| `SiteUrl` | The property exactly as the API names it. A Domain property is `sc-domain:example.com`. A URL-prefix property is its URL, URL-encoded, such as `https%3A%2F%2Fwww.example.com%2F`. The `sites` table lists every property the account can read. |
| `SearchType` | Default `web`. Other values: `image`, `video`, `news`, `discover` or `googleNews`. The two AI tables accept only `web`, `webMultimodal` (Google Lens and Circle to Search) or `discover`. |
| `DataState` | Default `final`: only finalized days. `all` also returns the most recent days, which still change. Keep `final` for tables you compare with the Search Console interface. |
| `InspectUrls` | Only for `url_inspection`: full URLs of the property, separated by commas, such as `https://www.example.com/,https://www.example.com/pricing/`. The other tables ignore it. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/google-search-console in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector signs in to Google with OAuth 2.0. It needs three values: the client ID and client secret of an OAuth client in your own Google Cloud project, and a refresh token that this client got for your Google account. The only scope is `https://www.googleapis.com/auth/webmasters.readonly`, read-only access to Search Console.

1. Open the [Google Cloud console](https://console.cloud.google.com/). In the project picker at the top, select a project or create a new one.
2. Go to **APIs & Services** → **Library**. Find **Google Search Console API** and select **Enable**.
3. Go to **APIs & Services** → **OAuth consent screen** (it opens **Google Auth Platform**). Select **Get started**, enter an app name such as `OWOX Data Marts` and your email, and choose the audience:
   - **Internal** if your account belongs to a Google Workspace organization. Only accounts of that organization can sign in.
   - **External** otherwise. Then open **Audience** and select **Publish app**, so the status is **In production**. A client in **Testing** gets refresh tokens that expire after 7 days.
4. Open **Clients** and select **Create client** (or **APIs & Services** → **Credentials** → **Create credentials** → **OAuth client ID**). Choose **Web application**. Under **Authorized redirect URIs**, add `https://developers.google.com/oauthplayground`. Select **Create** and copy the client ID and the client secret.
5. Open the [OAuth 2.0 Playground](https://developers.google.com/oauthplayground). Select the gear icon in the top right corner, tick **Use your own OAuth credentials**, and paste the client ID and the client secret. Without your own credentials, the Playground revokes the refresh token after 24 hours.
6. In **Step 1**, type `https://www.googleapis.com/auth/webmasters.readonly` in the field under the list of APIs and select **Authorize APIs**.
7. Sign in with a Google account that can read the property. Any permission level in Search Console is enough. An External app that Google has not verified shows a warning first: it is your own client, so continue to it.
8. In **Step 2**, select **Exchange authorization code for tokens** and copy the **Refresh token**.
9. Enter the client ID, the client secret and the refresh token in the OWOX credential form, never in a chat or in the manifest.

The refresh token has no fixed lifetime while the client is Internal or In production. It stops working when the account removes the app's access in its Google Account settings, when the token is not used for 6 months, or when the account gets more than 100 refresh tokens for the same client (the oldest stops first). To renew it, repeat steps 5 to 8 and update the Credential in OWOX.

Google's documentation: [Search Console API](https://developers.google.com/webmaster-tools) and [Using OAuth 2.0 to access Google APIs](https://developers.google.com/identity/protocols/oauth2).

## Data model

[Google Search Console in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/google-search-console/index.md#explore-this-model): what each table means and how they join. Every table joins `sites` on `site_url`. The four performance breakdowns join `performance_by_date` on `site_url`, `search_type` and `date`. `performance_by_query_page` joins `performance_by_query` on `query` and `performance_by_page` on `page`, with the same three keys. `url_inspection` joins `performance_by_page` on `inspection_url` = `page`. The model covers eight tables; the two AI tables are not in it yet.

## Limits

- `date` is a day in Pacific Time, as Search Console reports it.
- With `DataState` set to `final`, the 3-day lag keeps days that still change out of the tables.
- `performance_by_query` and `performance_by_query_page` sum lower than `performance_by_date`: Google omits rare and privacy-filtered queries. `performance_by_country_device` sums to the `performance_by_date` totals.
- Never average `ctr` or `position`. Compute CTR as `SUM(clicks) / SUM(impressions)` and position as `SUM(position * impressions) / SUM(impressions)`.
- The AI tables accept only the search types `web`, `webMultimodal` and `discover`. Google has their data from May 18, 2026, with no average position and no query breakdown.
- AI clicks and impressions are already inside `performance_by_date` and `performance_by_page`. Never add the AI tables to them.
- `ai_performance_by_page` counts impressions per URL and `ai_performance_by_date` per site, so the sum over pages is a little higher than the day total.
- **For a URL-prefix property, `url_inspection` and joins on `site_url` do not work as is.** `SiteUrl` must be URL-encoded for the API paths, so the encoded value also lands in `site_url`, while `sites.site_url` holds it unencoded, and the URL Inspection API expects the unencoded form. Domain properties (`sc-domain:example.com`) are not affected.
- Google returns at most 50,000 rows per day and search type for the query and page tables, and recommends asking for one day per request. A large site can hit that cap on a multi-day window and lose rare rows; load such a site one day per run.
- Google allows 2,000 URL inspections per property per day. `url_inspection` keeps no history: each run overwrites its rows.
- The connector sends at most 600 requests a minute and retries when Google answers 429, 500 or 503.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
