# <img src="../../assets/icons/bing-webmaster-tools.svg" width="28" height="28" align="absmiddle" alt=""> Bing Webmaster Tools

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ruslan Obolonsky · [GitHub](https://github.com/obolonsky-owox) · [LinkedIn](https://www.linkedin.com/in/ruslan-obolonsky/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/bing-webmaster-tools/manifest.json)

Search performance of one site in Bing, from the [Bing Webmaster API](https://learn.microsoft.com/en-us/bingwebmaster/getting-access): clicks, impressions and average positions of the top queries and top pages by week, the queries of each top page by week, and the site's daily totals. One Data Mart loads one site. Bing returns a fixed window (about 16 months when this connector was written; Microsoft documents no period) and takes no dates, so every run reads that window again and updates rows by key.

Requests go to `ssl.bing.com`, the host Microsoft documents in the [API method reference](https://learn.microsoft.com/en-us/dotnet/api/microsoft.bing.webmaster.api.interfaces.iwebmasterapi.getpagestats).

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `page_stats` | `bing_page_stats` | `date_raw`, `page` | one top page in one week |
| `query_stats` | `bing_query_stats` | `date_raw`, `query` | one top query in one week |
| `page_query_stats` | `bing_page_query_stats` | `date_raw`, `page`, `query` | one query of one top page in one week |
| `site_daily` | `bing_site_daily` | `date_raw` | the whole site on one day, across all Bing verticals |

`date` is the day parsed from Bing's `/Date(epoch ms)/` value, in UTC. `date_raw` keeps that value as Bing sends it and is part of every primary key.

## Parameters

| Parameter | What to enter |
|---|---|
| `ApiKey` | Secret. The API key from [Get the credentials](#get-the-credentials). |
| `SiteUrl` | The site exactly as it is registered in Bing Webmaster Tools, such as `https://www.example.com/`. Copy it from the `siteUrl` part of the address of any report, decoded. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/bing-webmaster-tools in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses an API key. Bing ties the key to a user, not to a site, so one key works for every site that user has verified.

1. Sign in to [Bing Webmaster Tools](https://www.bing.com/webmasters). Add and verify your site if you have not done so.
2. Click **Settings** (the gear in the top right corner) and open **API Access**.
3. The first time, read and accept the terms, then click **API Key**.
4. Click **Generate API Key** and copy the key. Each user can have only one.
5. Enter it in the OWOX credential form, never in a chat or in the manifest.

**The key is not read-only.** It can do everything the user can do in Bing Webmaster Tools, for every site of that user: submit and block URLs, add users, remove sites. Microsoft advises against giving it to third parties. To limit what a leaked key can do, create a separate Microsoft account, give it access to this one site only, and generate the key there.

Microsoft's documentation does not mention an expiry. If it leaks, delete it on the same page and generate a new one; every connector that used the old key stops until you enter the new one.

Microsoft's documentation: [Getting Access to the Bing Webmaster Tools API](https://learn.microsoft.com/en-us/bingwebmaster/getting-access).

## Data model

[Bing Webmaster Tools in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/bing-webmaster-tools/index.md#explore-this-model): what each table means and how they join. `page_query_stats` joins `page_stats` on `date_raw` and `page`, and `query_stats` on `date_raw` and `query`. `site_daily` stands alone: it is daily, the other three are weekly.

## Limits

- Weekly tables hold only the pages and queries Bing counts as top ones, so their sums can be lower than `site_daily` for the same days.
- `avg_click_position` is `-1` when Bing does not report it, even on rows with clicks. Exclude `-1` before you average it.
- AI Performance (citations in Copilot and other AI answers) is not in the API, so this connector cannot load it.
- Microsoft has announced the retirement of the legacy SOAP and POX endpoints of the API. The JSON endpoint this connector uses answered on Dec 10, 2026.
- `page_query_stats` sends one request per page. At 30 requests a minute, a site with 2,000 pages takes more than an hour per run.
- Bing throttles the API. The connector sends at most 30 requests a minute and waits a minute when Bing answers with a throttle message.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
