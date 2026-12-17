# <img src="../../assets/icons/ahrefs-site-explorer.svg" width="28" height="28" align="absmiddle" alt=""> Ahrefs Site Explorer

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Julija Ponomarenko · [GitHub](https://github.com/jponomarenko-dot) · [LinkedIn](https://www.linkedin.com/in/julija-ponomarenko-836b34206/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/ahrefs-site-explorer/manifest.json)

Monthly history of one or more domains from the [Ahrefs API v3](https://docs.ahrefs.com/api/docs/introduction) Site Explorer: estimated organic traffic and its cost, the number of ranking keywords by position bucket, and the number of live referring domains. One Data Mart loads the domains you list in `Targets`, one request per domain. Each domain is counted with its subdomains. Each run reads every month from `HistoryFrom` to today and updates rows by domain and month.

Requests go to `api.ahrefs.com`, the host the [Ahrefs API documentation](https://docs.ahrefs.com/api/docs/introduction) names as the API endpoint.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `metrics_history` | `ahrefs_metrics_history` | `target`, `date` | one domain in one month: estimated organic visits and their cost |
| `keywords_history` | `ahrefs_keywords_history` | `target`, `date` | one domain in one month: keywords ranking in positions 1–3, 4–10 and 11 or lower |
| `refdomains_history` | `ahrefs_refdomains_history` | `target`, `date` | one domain in one month: the number of live referring domains |

## Parameters

| Parameter | What to enter |
|---|---|
| `ApiKey` | Secret. The API key from [Get the credentials](#get-the-credentials). |
| `Targets` | The domains to load, separated by commas, such as `example.com,example.org`. Each domain is one request per run and node. |
| `HistoryFrom` | The first day of the history, `YYYY-MM-DD`, such as `2025-01-01`. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/ahrefs-site-explorer in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses an Ahrefs API v3 key. API v3 is part of the Lite plan and higher ([About API v3](https://help.ahrefs.com/en/articles/6559232-about-api-v3)).

1. Sign in to [Ahrefs](https://app.ahrefs.com/) as a workspace owner or admin.
2. Open **Account settings** and then **API keys**.
3. Click **Create API key**, give it a name such as `OWOX`, and copy the key.
4. Enter it in the OWOX credential form, never in a chat or in the manifest.

An Ahrefs API key cannot be limited to some endpoints, only to a monthly cap of API units: it reads whatever the plan allows, and the connector only reads. Ahrefs shows the key's expiry date on the same page; create a new key before it expires and enter it in the OWOX credential form, and the Data Marts that use it keep running. If a key leaks, delete it on that page.

Ahrefs documentation: [API keys](https://docs.ahrefs.com/api/docs/api-keys-creation-and-management) and [Introduction to the API v3](https://docs.ahrefs.com/api/docs/introduction).

## Data model

[Ahrefs Site Explorer in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/ahrefs-site-explorer/index.md#explore-this-model): what each table means and how they join. `keywords_history` and `refdomains_history` join `metrics_history` one to one on `target` and `date`: the same domain and month.

## Limits

- Each node sends one request per domain per run, and a request costs at least 50 Ahrefs API units. Above that, Ahrefs charges per month returned: about 21 units a month for `metrics_history`, 4 for `keywords_history` and 6 for `refdomains_history`. With 12 months of history the three nodes cost about 375 units per domain per run, and the cost grows with every month since `HistoryFrom` ([API limits and consumption](https://docs.ahrefs.com/api/docs/limits-consumption)). Load weekly or monthly, not daily, unless your plan has units to spare.
- The history is monthly and covers all countries. Ahrefs can filter `metrics_history` and `keywords_history` by country, but not `refdomains_history`, so this connector does not filter by country.
- Each run reads the whole history from `HistoryFrom` and updates rows by key, so a late correction by Ahrefs reaches your table on the next run.
- The connector does not load the lists of keywords or referring domains, only their monthly counts.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
