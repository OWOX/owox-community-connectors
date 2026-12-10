# <img src="../../assets/icons/chatgpt-ads.svg" width="28" height="28" alt=""> ChatGPT Ads

| Version | Updated | Author |
|---|---|---|
| 1.0.0 | Dec 10, 2026 | Julija Ponomarenko · [GitHub](https://github.com/jponomarenko-dot) · [LinkedIn](https://www.linkedin.com/in/julija-ponomarenko-836b34206/) |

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

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For the steps without an assistant, see [Use a connector](../../README.md#use-a-connector); for what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses an Advertiser API key. One key belongs to one ad account.

1. Sign in to [ChatGPT Ads](https://ads.openai.com/) as a user who can manage the ad account.
2. Open **Settings** and then **API keys**.
3. Create a key and copy it. If the form lets you choose what the key may do, choose reporting or read-only access: the connector only reads campaign insights.
4. Enter it in the OWOX credential form, never in a chat or in the manifest.

If a key leaks, delete it on the same page, create a new one and enter it in the OWOX credential form; every Data Mart that used the old key stops until you do.

OpenAI documentation: [Ads API overview](https://developers.openai.com/ads/api-overview).

## Limits

- Spend is in the currency of the ad account; the table does not hold the currency, so keep it next to the Data Mart.
- `campaign_status` is the status at load time, not at the date of the row.
- `conversions` are goal conversions, click-through and view-through, with the API's default attribution windows (30-day click, 1-day view, by ad event time).
- The connector loads data per campaign. It does not load ad groups or ads.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
