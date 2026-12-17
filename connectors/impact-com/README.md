# <img src="../../assets/icons/impact-com.svg" width="28" height="28" align="absmiddle" alt=""> Impact.com

| Version | Updated | Author |
|---|---|---|
| 1.0.2 | Dec 15, 2026 | Julija Ponomarenko · [GitHub](https://github.com/jponomarenko-dot) · [LinkedIn](https://www.linkedin.com/in/julija-ponomarenko-836b34206/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/impact-com/manifest.json)

Affiliate and partner data of one program of an impact.com brand account, from the [Impact Brand API](https://integrations.impact.com/brand-api-reference): daily cost and results per media partner, and one row per action (conversion) with attribution details. One Data Mart loads one program. Both nodes load by day, so each run reads a window of dates and reloads the last `ReimportLookbackWindow` days.

Requests go to `api.impact.com`, the host the [Impact Brand API reference](https://integrations.impact.com/brand-api-reference) names as the API endpoint.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `partner_costs_daily` | `impact_partner_costs_daily` | `date`, `media` | one media partner on one day: clicks, actions, revenue and the costs |
| `actions` | `impact_actions` | `id` | one action (conversion), with the partner touch, the attribution type, the order and customer IDs and the payout |

## Parameters

| Parameter | What to enter |
|---|---|
| `AccountSID` | Secret. The Account SID from [Get the credentials](#get-the-credentials). |
| `AuthToken` | Secret. The Auth Token from [Get the credentials](#get-the-credentials). |
| `ProgramId` | The ID of your program (campaign) in impact.com, a number such as `1234`. |
| `ReportId` | The report `partner_costs_daily` reads. Leave the default, `att_adv_performance_by_media_pm_only` (Performance by Media Partner). |
| `ReimportLookbackWindow` | How many past days each run reloads. The default is 30; set it to cover your program's locking period, after which actions no longer change. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/impact-com in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector signs in with an Account SID and an Auth Token, the pair impact.com calls API credentials.

1. Sign in to [impact.com](https://app.impact.com/) as a user of the brand account.
2. Open your **User profile** → **Settings**, and under **Technical** select **API**.
3. Create an API access token. Turn on the categories for reports and actions with read-only scopes: the connector only reads.
4. Select **API Credentials** and copy the **Account SID** and the **Auth Token**.
5. Enter both in the OWOX credential form, never in a chat or in the manifest.

Anyone with the pair can read your program's data, so treat the Account SID as a secret too. If the token leaks, reset it on the same page and enter the new one in the OWOX credential form. To find the program ID, open your program in impact.com; it is the number shown with the program.

impact.com documentation: [Create an API key](https://integrations.impact.com/rest-apis/api-quick-start/create-an-api-key) and the [Impact Brand API reference](https://integrations.impact.com/brand-api-reference).

## Data model

[Impact.com in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/impact-com/index.md#explore-this-model): what each table means and how they join. The model has no join between `partner_costs_daily` and `actions`.

## Limits

- One Data Mart loads one program. For several programs, create one Data Mart for each.
- `partner_costs_daily` reads the Performance by Media Partner report only. Another report works only if it has the same fields.
- impact.com allows 1,000 requests an hour for reports and 1,000 an hour for other endpoints, `Actions` among them ([rate limits](https://integrations.impact.com/brand-api-reference/readme/rate-limits)). The connector sends at most 15 requests a minute. On HTTP 429, and on 503 from a busy report, it waits for the time in the `Retry-After` header and tries again.
- Actions change after they happen: an action stays pending until its locking date, can be approved or reversed before that, and its amount and payout can be modified ([Actions](https://integrations.impact.com/brand-api-reference/reference/actions/actions)). `actions` loads actions by their event date, so each run reloads the last `ReimportLookbackWindow` days to pick up these changes. An action changed after that window keeps its old state in your table until a backfill covers its day.
- `partner_costs_daily` changes for past days too, when actions are reversed or modified. The same reload covers it.
- `partner_costs_daily` keys rows by the partner's name, not by an ID: two partners with the same name share a row.
- Amounts are in the currency of the program. `actions` carries a `currency` field; `partner_costs_daily` does not.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
