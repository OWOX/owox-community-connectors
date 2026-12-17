# <img src="../../assets/icons/peec-ai.svg" width="28" height="28" align="absmiddle" alt=""> Peec AI

| Version | Updated | Author |
|---|---|---|
| 1.0.2 | Dec 15, 2026 | Julija Ponomarenko · [GitHub](https://github.com/jponomarenko-dot) · [LinkedIn](https://www.linkedin.com/in/julija-ponomarenko-836b34206/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/peec-ai/manifest.json)

AI search visibility of one Peec AI project, from the [Peec AI Customer API](https://docs.peec.ai/api/introduction): how often your brand shows up in AI answers, its share of voice, sentiment, position and win rate by day and AI model channel, and the domains and pages that AI answers cite. One Data Mart loads one project. The report nodes load by day, so each run reads a window of dates.

Requests go to `api.peec.ai`, the host the [Peec AI API documentation](https://docs.peec.ai/api/introduction) names as the API endpoint.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `projects` | `peec_projects` | `id` | one project of the company |
| `brands` | `peec_brands` | `id` | one brand tracked in the project: your own and its competitors |
| `brands_report_daily` | `peec_brands_report_daily` | `date`, `brand_id`, `model_channel_id` | one brand on one day in one AI model channel |
| `domains_report_daily` | `peec_domains_report_daily` | `date`, `domain`, `model_channel_id` | one cited domain on one day in one AI model channel |
| `urls_report_daily` | `peec_urls_report_daily` | `date`, `url` | one cited page on one day |
| `urls_mentioning_brand_daily` | `peec_urls_mentioning_brand_daily` | `date`, `url` | one cited page on one day that mentions your own brand |

## Parameters

| Parameter | What to enter |
|---|---|
| `ApiKey` | Secret. The API key from [Get the credentials](#get-the-credentials). |
| `ProjectId` | The ID of the project. Peec AI requires it for a company-scoped key ([authentication](https://docs.peec.ai/api/authentication)); the connector was tested only with a company-scoped key, so enter it in every case. Load the `projects` table to see the IDs. |
| `OwnBrandId` | The ID of your own brand: the `id` of the row of `brands` where `is_own` is true. Only `urls_mentioning_brand_daily` uses it. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/peec-ai in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses a Peec AI API key. The API is available on the Pro, Advanced, Enterprise and agency plans, not on Starter ([API introduction](https://docs.peec.ai/api/introduction)).

1. Sign in to [Peec AI](https://app.peec.ai/) and open [API keys](https://app.peec.ai/api-keys).
2. Create a key. A key is scoped to the whole company or to one project ([authentication](https://docs.peec.ai/api/authentication)). The connector was tested with a company-scoped key; it needs `ProjectId` and also lets you load `projects`.
3. Copy the key.
4. Enter it in the OWOX credential form, never in a chat or in the manifest.

If a key leaks, delete it on the same page, create a new one and enter it in the OWOX credential form; every Data Mart that used the old key stops until you do.

Peec AI documentation: [API introduction](https://docs.peec.ai/api/introduction) and [authentication](https://docs.peec.ai/api/authentication).

## Data model

[Peec AI in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/peec-ai/index.md#explore-this-model): what each table means and how they join. `brands_report_daily` joins `brands` many to one on `brand_id`. `urls_mentioning_brand_daily` joins `urls_report_daily` one to one on `date` and `url`: the same page on the same day.

## Limits

- The connector reads the report endpoints with the `date` dimension (and the AI model channel for brands and domains). It does not load prompts, chats or answers.
- `projects` lists the projects of the company. It was tested with a company-scoped key.
- `urls_mentioning_brand_daily` needs `OwnBrandId`. Without it the node returns nothing useful.
- Visibility and share of voice are ratios between 0 and 1; sentiment is a score from 0 to 100. To re-aggregate over several days, use the `*_count`, `*_total` and `*_sum` fields of visibility, sentiment and position instead of averaging daily ratios. Share of voice re-aggregates from `mention_count`: the brand's mentions divided by the mentions of all brands over the same days and channels.
- Peec AI allows 200 requests a minute per project ([rate limits](https://docs.peec.ai/api/ratelimits)). The connector sends at most 60. On HTTP 429 it waits for the seconds in the `X-RateLimit-Reset` header and tries again.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
