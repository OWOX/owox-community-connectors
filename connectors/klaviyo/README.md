# <img src="../../assets/icons/klaviyo.svg" width="28" height="28" alt=""> Klaviyo

| Version | Updated | Author |
|---|---|---|
| 1.0.0 | Dec 10, 2026 | Julija Ponomarenko · [GitHub](https://github.com/jponomarenko-dot) · [LinkedIn](https://www.linkedin.com/in/julija-ponomarenko-836b34206/) |

Campaigns, flows and metrics of one Klaviyo account, and the daily performance of campaigns and flows from the [Klaviyo Reporting API](https://developers.klaviyo.com/en/reference/api_overview): recipients, deliveries, opens, clicks, unsubscribes, conversions and conversion value. One Data Mart loads one account. The three list nodes are snapshots; the two performance nodes load by day, one request per day.

Requests go to `a.klaviyo.com`, the host the [Klaviyo API documentation](https://developers.klaviyo.com/en/reference/api_overview) names as the API endpoint.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `campaigns` | `klaviyo_campaigns` | `id` | one campaign of the chosen channel |
| `flows` | `klaviyo_flows` | `id` | one flow |
| `metrics` | `klaviyo_metrics` | `id` | one metric of the account, such as Placed Order |
| `campaign_performance_daily` | `klaviyo_campaign_performance_daily` | `date`, `campaign_id`, `campaign_message_id`, `send_channel` | one message of one campaign on one day |
| `flow_performance_daily` | `klaviyo_flow_performance_daily` | `date`, `flow_id`, `flow_message_id`, `send_channel` | one message of one flow on one day |

## Parameters

| Parameter | What to enter |
|---|---|
| `PrivateApiKey` | Secret. The private API key from [Get the credentials](#get-the-credentials). It starts with `pk_`. |
| `CampaignChannel` | The channel of the campaigns to list: `email`, `sms` or `mobile_push`. The default is `email`. |
| `ConversionMetricId` | The ID of the metric that counts as a conversion, usually Placed Order. Load the `metrics` table first and copy the `id` of that row. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/klaviyo in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For the steps without an assistant, see [Use a connector](../../README.md#use-a-connector); for what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses a private API key that can only read.

1. Sign in to [Klaviyo](https://www.klaviyo.com/login) as a user who can manage API keys.
2. Open **Settings** and then **API keys**.
3. Click **Create Private API Key** and name it, such as `OWOX`.
4. Choose **Custom Key**, and give it **Read-only** access to **Campaigns**, **Flows** and **Metrics**. Leave every other permission set to **None**.
5. Click **Create**, and copy the key. Klaviyo shows it once.
6. Enter it in the OWOX credential form, never in a chat or in the manifest.

A Klaviyo private key does not expire. If it leaks, delete it on the same page, create a new one and enter it in the OWOX credential form; every Data Mart that used the old key stops until you do.

Klaviyo documentation: [API keys](https://developers.klaviyo.com/en/docs/authenticate_#create-a-private-api-key) and the [API overview](https://developers.klaviyo.com/en/reference/api_overview).

## Limits

- The connector sends the Klaviyo API revision `2026-07-15` in every request. It is written in the manifest, not in a parameter; to use a newer revision, change it in the manifest and test every node.
- The Reporting API allows two requests a minute, so the connector sends at most two requests a minute. The two performance nodes make one request per day: loading a long window takes a long time (30 days take about 15 minutes per node). Load the first history in smaller windows.
- Klaviyo answers with HTTP 429 when you send too many requests. The connector waits for the time in the `Retry-After` header and tries again.
- Conversions and conversion value count only the metric in `ConversionMetricId`.
- `campaigns` lists one channel per Data Mart. For another channel, create a second Data Mart with another `CampaignChannel`.
- The three list nodes are snapshots: they show the current state, not the state on a past day.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
