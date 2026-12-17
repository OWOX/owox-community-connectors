# <img src="../../assets/icons/chatgpt.svg" width="28" height="28" align="absmiddle" alt=""> ChatGPT Ads

| Version | Updated | Author |
|---|---|---|
| 1.0.2 | Dec 15, 2026 | Julija Ponomarenko · [GitHub](https://github.com/jponomarenko-dot) · [LinkedIn](https://www.linkedin.com/in/julija-ponomarenko-836b34206/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/chatgpt-ads/manifest.json)

Daily campaign performance of one ChatGPT Ads ad account, from the [OpenAI Advertiser API](https://developers.openai.com/ads/api-overview): spend, impressions, clicks and conversions per campaign and day. One Data Mart loads one ad account, because one API key belongs to one ad account. Each run loads a window of dates and updates rows by day and campaign.

Requests go to `api.ads.openai.com`, the host the [Advertiser API documentation](https://developers.openai.com/ads/api-overview) names as the API endpoint.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `campaign_insights` | `chatgpt_ads_campaign_insights` | `date`, `campaign_id` | one campaign on one day |

## Parameters

| Parameter | What to enter |
|---|---|
| `ApiKey` | Secret. The Advertiser API key from [Get the credentials](#get-the-credentials). |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/chatgpt-ads in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses an Advertiser API key. Each key belongs to one ad account ([Authentication](https://developers.openai.com/ads/api-reference/authentication)).

1. Sign in to [ChatGPT Ads](https://ads.openai.com/) as a user who can manage the ad account.
2. Open the **Settings** tab of Ads Manager.
3. Create an API key and copy it. The connector only reads campaign insights.
4. Enter it in the OWOX credential form, never in a chat or in the manifest.

If a key leaks, delete it on the same page, create a new one and enter it in the OWOX credential form; every Data Mart that used the old key stops until you do.

OpenAI documentation: [Ads API overview](https://developers.openai.com/ads/api-overview).

## Data model

[ChatGPT Ads in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/chatgpt-ads/index.md#explore-this-model): what each table means and how they join. `campaign_insights` is the only table: one row per campaign and day.

## Limits

- Spend is in the currency of the ad account; the table does not hold the currency, so keep it next to the Data Mart.
- `campaign_status` is the status at load time, not at the date of the row.
- `conversions` are goal conversions, click-through and view-through, counted with the ad account's default attribution policy, because the connector sends no attribution settings ([Reporting](https://developers.openai.com/ads/reporting)).
- Days are in the ad account's time zone. A window with conversions covers at most 365 days, so load a longer history in parts.
- The connector loads data per campaign. It does not load ad groups or ads.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
