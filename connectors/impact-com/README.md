# <img src="../../assets/icons/impact-com.svg" width="28" height="28" alt=""> Impact.com

| Version | Updated | Author |
|---|---|---|
| 1.0.0 | Dec 10, 2026 | Julija Ponomarenko · [GitHub](https://github.com/jponomarenko-dot) · [LinkedIn](https://www.linkedin.com/in/julija-ponomarenko-836b34206/) |

Affiliate and partner data of one program of an impact.com brand account, from the [Impact Brand API](https://integrations.impact.com/impact-brand/reference): daily cost and results per media partner, and one row per action (conversion) with attribution details. One Data Mart loads one program. Both nodes load by day, so each run reads a window of dates.

Requests go to `api.impact.com`, the host the [Impact Brand API reference](https://integrations.impact.com/impact-brand/reference) names as the API endpoint.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `partner_costs_daily` | `impact_partner_costs_daily` | `date`, `media` | one media partner on one day: clicks, actions, revenue and the costs |
| `actions` | `impact_actions` | `id` | one action (conversion), with the partner touch, the attribution type, the order and customer IDs and the payout |

## Parameters

| Parameter | What to enter |
|---|---|
| `AccountSID` | Secret. The Account SID from [Get the credentials](#get-the-credentials). It starts with `IR`. |
| `AuthToken` | Secret. The Auth Token from [Get the credentials](#get-the-credentials). |
| `ProgramId` | The ID of your program (campaign) in impact.com, a number such as `1234`. |
| `ReportId` | The report `partner_costs_daily` reads. Leave the default, `att_adv_performance_by_media_pm_only` (Performance by Media Partner). |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/impact-com in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For the steps without an assistant, see [Use a connector](../../README.md#use-a-connector); for what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector signs in with an Account SID and an Auth Token, the pair impact.com calls API credentials.

1. Sign in to [impact.com](https://app.impact.com/) as a user of the brand account.
2. Open **Settings** and then **API**.
3. Copy the **Account SID** (it starts with `IR`) and the **Auth Token**. If the page lets you create a token with read-only access, use that: the connector only reads reports and actions.
4. Enter both in the OWOX credential form, never in a chat or in the manifest.

Anyone with the pair can read your program's data, so treat the Account SID as a secret too. If the token leaks, reset it on the same page and enter the new one in the OWOX credential form. To find the program ID, open your program in impact.com; it is the number shown with the program.

impact.com documentation: [Impact Brand API reference](https://integrations.impact.com/impact-brand/reference).

## Limits

- One Data Mart loads one program. For several programs, create one Data Mart for each.
- `partner_costs_daily` reads the Performance by Media Partner report only. Another report works only if it has the same fields.
- impact.com answers with HTTP 429 when you send too many requests. The connector waits for the time in the `Retry-After` header and tries again, and it sends at most 60 requests a minute.
- Amounts are in the currency of the program. `actions` carries a `currency` field; `partner_costs_daily` does not.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
