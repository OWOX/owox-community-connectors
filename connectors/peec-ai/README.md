# <img src="../../assets/icons/peec-ai.svg" width="28" height="28" alt=""> Peec AI

| Version | Updated | Author |
|---|---|---|
| 1.0.0 | Dec 10, 2026 | Julija Ponomarenko · [GitHub](https://github.com/jponomarenko-dot) · [LinkedIn](https://www.linkedin.com/in/julija-ponomarenko-836b34206/) |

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
| `ProjectId` | The ID of the project. Required for a company-scoped key; leave it empty for a project-scoped key. Load the `projects` table to see the IDs. |
| `OwnBrandId` | The ID of your own brand: the `id` of the row of `brands` where `is_own` is true. Only `urls_mentioning_brand_daily` uses it. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/peec-ai in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For the steps without an assistant, see [Use a connector](../../README.md#use-a-connector); for what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses a Peec AI API key. Only company admins can create one.

1. Sign in to [Peec AI](https://app.peec.ai/) as a company admin.
2. Open **Company** and then **API Keys**.
3. Create a key. If you can choose its scope, choose the single project you want to load (a project-scoped key), because the connector only needs that one; otherwise a company-scoped key works, and you then enter `ProjectId`.
4. Copy the key. Peec AI shows it once.
5. Enter it in the OWOX credential form, never in a chat or in the manifest.

If a key leaks, delete it on the same page, create a new one and enter it in the OWOX credential form; every Data Mart that used the old key stops until you do.

Peec AI documentation: [API introduction](https://docs.peec.ai/api/introduction).

## Limits

- The connector reads the report endpoints with the `date` dimension (and the AI model channel for brands and domains). It does not load prompts, chats or answers.
- `projects` works only with a company-scoped key.
- `urls_mentioning_brand_daily` needs `OwnBrandId`. Without it the node returns nothing useful.
- Visibility and share of voice are ratios between 0 and 1; sentiment is a score from 0 to 100. The `*_sum` and `*_count` fields are the raw counts: use them to re-aggregate over several days instead of averaging daily ratios.
- Peec AI answers with HTTP 429 when you send too many requests. The connector waits for the time in the `Retry-After` header and tries again, and it sends at most 60 requests a minute.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
