# <img src="../../assets/icons/cloudflare-analytics.svg" width="28" height="28" align="absmiddle" alt=""> Cloudflare Analytics

| Version | Updated | Author |
|---|---|---|
| 1.0.2 | Dec 15, 2026 | Ruslan Obolonsky · [GitHub](https://github.com/obolonsky-owox) · [LinkedIn](https://www.linkedin.com/in/ruslan-obolonsky/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/cloudflare-analytics/manifest.json)

Traffic of one Cloudflare zone from the [GraphQL Analytics API](https://developers.cloudflare.com/analytics/graphql-api/), limited to what the Free plan exposes: requests from bots and AI crawlers by page with Cloudflare's verified-bot category, exact daily and hourly totals, daily splits by status, browser, country, IP class and content type, and security events. Three more nodes read the Workers of one Cloudflare account: their routes, custom domains and `_redirects` files.

Cloudflare keeps request-level data for a limited time, which depends on the dataset and the plan (see [GraphQL limits](https://developers.cloudflare.com/analytics/graphql-api/limits/)), and daily rollups longer. The dated nodes therefore load every completed UTC day, one day per request, and keep it: your tables become the only copy of older history. Each run also reloads the last 3 completed days, which picks up late data and days that came back empty. The Workers nodes are refreshed in full on every run.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `bot_requests` | `cloudflare_bot_requests` | `row_key` | requests of one bot to one page in one hour, by method, status, content type, verified-bot category and user agent |
| `daily_traffic` | `cloudflare_daily_traffic` | `date` | the whole zone on one day |
| `hourly_traffic` | `cloudflare_hourly_traffic` | `hour` | the whole zone in one hour |
| `daily_by_status` | `cloudflare_daily_by_status` | `date`, `status` | one HTTP status on one day |
| `daily_by_browser` | `cloudflare_daily_by_browser` | `date`, `browser_family` | one browser family on one day |
| `daily_by_country` | `cloudflare_daily_by_country` | `date`, `country` | one client country on one day |
| `daily_by_ip_class` | `cloudflare_daily_by_ip_class` | `date`, `ip_class` | one Cloudflare IP class on one day |
| `daily_by_content_type` | `cloudflare_daily_by_content_type` | `date`, `content_type` | one response content type on one day |
| `security_events` | `cloudflare_security_events` | `ray_name` | one request a security rule blocked, challenged or logged |
| `workers` | `cloudflare_workers` | `worker` | one Worker with its zone routes |
| `worker_domains` | `cloudflare_worker_domains` | `hostname`, `environment` | one custom domain of a Worker |
| `worker_redirects` | `cloudflare_worker_redirects` | `worker`, `file_name` | the `_redirects` file of one Worker, as base64 |

No table holds client IP addresses.

## Parameters

| Parameter | What to enter |
|---|---|
| `ApiToken` | Secret. The API token from [Get the credentials](#get-the-credentials). |
| `ZoneTag` | The Zone ID: open the domain in the Cloudflare dashboard and copy **Zone ID** from the **API** section of its Overview page. |
| `Host` | The host whose bot traffic `bot_requests` loads, such as `www.example.com`. Required for `bot_requests`; the other nodes ignore it. |
| `AccountId` | The Account ID, from **Workers & Pages** → **Account Details**. Required for `workers`, `worker_domains` and `worker_redirects`; the other nodes ignore it. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/cloudflare-analytics in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses a Cloudflare API token with read-only permissions.

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/), go to **My Profile** → **API Tokens** (in the new navigation: **Manage account** → **Settings** → **API tokens**) and select **Create token**.
2. Start a custom token (**Custom token** → **Get started**, or **Start from scratch**) and give it a name, such as `OWOX Data Marts`.
3. Add the permissions for the nodes you load, and nothing else:
   - analytics nodes (all but the three Workers nodes): **Zone** → **Analytics** → **Read**. This covers `security_events` too; Account Analytics is not needed;
   - Workers nodes: **Account** → **Workers Scripts** → **Read**.
4. Under **Zone Resources**, include only the zone you load. Under **Account Resources**, include only the account that holds the Workers.
5. Optionally set an expiry under **Token expiration** (or **TTL**). When the token expires, the Data Marts stop until you create a new one and update the Credential.
6. Select **Continue to summary**, then **Create token**, and copy the token. Cloudflare shows it only once.
7. Enter it in the OWOX credential form, never in a chat or in the manifest.

Cloudflare's documentation: [Create API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/) and [Configure an Analytics API token](https://developers.cloudflare.com/analytics/graphql-api/getting-started/authentication/api-token-auth/).

## Data model

[Cloudflare Analytics in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/cloudflare-analytics/index.md#explore-this-model): what each table means and how they join. The five daily splits and `hourly_traffic` join `daily_traffic` on `date`; `bot_requests` joins `hourly_traffic` on `hour` and `daily_by_status` on `date` and `status`; `security_events` joins `daily_by_country` on `date` and `country`. The model covers all twelve nodes: `worker_domains` and `worker_redirects` join `workers` on `worker`, many to one.

## Limits

- `bot_requests` and `security_events` come from Cloudflare's sampled datasets. Where `sample_interval` is above 1, a count is Cloudflare's scaled-up estimate. The other analytics nodes are exact.
- Each scheduled run reloads the last 3 completed days. That is safe: Cloudflare returns the same sample for recent days, so a reload writes the same rows again.
- **Do not backfill a day of `bot_requests` or `security_events` older than about two weeks that is already loaded.** By then Cloudflare samples the day differently, rows of the first load whose keys do not come back stay in place, and the day is counted twice. Delete the day's rows first.
- Sampling is fixed when Cloudflare stores an hour. Narrower windows or repeated requests do not reduce it.
- `bot_requests` keeps a request when its user agent contains one of a list of bot words (bot, crawl, spider, Google, Gemini, Applebot and others) or Cloudflare verified the bot. A bot with a user agent outside that list is not loaded.
- `verified_bot_category` is empty when Cloudflare did not verify the bot: it is spoofed, unknown, or not on Cloudflare's list.
- The daily and hourly totals count people and bots together, across every host of the zone.
- `bot_requests` reads at most 10,000 groups per hour and does not page. An hour with more groups is cut without an error.
- `security_events` reads at most 10,000 events per day and does not page. A busier day is cut without an error.
- At Cloudflare, the requests behind `bot_requests` stay for about 17 days and security events for about 30; the daily rollups go back to the start of the zone. For the first load, backfill `bot_requests` over the last 2 weeks and `security_events` over the last 30 days; older days come back empty or fail.
- Cloudflare can answer a GraphQL query with HTTP 200 and an error inside, for example when the token lacks a permission or the query exceeds the plan's limits. The run then succeeds with no rows for that day. If a day is empty, check the token permissions and run the day again.
- `worker_redirects` downloads the source code of every Worker on each run to read its redirect rules. It needs the Workers Scripts read permission, which also reads the code.
- The Workers nodes use the Workers API. Cloudflare marks the list-scripts endpoint as deprecated, and `worker_redirects` reads the latest version of each Worker through an endpoint in beta. Either can change before the analytics nodes do.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
