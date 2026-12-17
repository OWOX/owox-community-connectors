# <img src="../../assets/icons/hubspot.svg" width="28" height="28" align="absmiddle" alt=""> HubSpot

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ievgen Krasovytskyi · [LinkedIn](https://www.linkedin.com/in/krasovytskyi/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/hubspot/manifest.json)

CRM data of one HubSpot account from the [HubSpot CRM API](https://developers.hubspot.com/docs/api/crm/understanding-the-crm) (v3): contacts, companies, deals and tickets; owners, deal and ticket pipelines with their stages; products and the line items on deals; the links between contacts, companies, deals and tickets; the sales activities reps log (calls, e-mails, meetings, notes and tasks); and marketing e-mails with their send statistics. One Data Mart loads one account.

`contacts`, `companies`, `deals` and `tickets` load through the CRM search API: each run reads the records whose last-modified time falls in the run's date window and updates rows by key. The other sixteen nodes read everything on every run and update rows by key.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `contacts` | `hubspot_contacts` | `id` | one contact, with lifecycle stage, the dates it reached each stage, traffic source and owner |
| `companies` | `hubspot_companies` | `id` | one company, with firmographics, lifecycle stage, owner and rolled-up deal facts |
| `deals` | `hubspot_deals` | `id` | one deal, with amount, pipeline, stage, close date, owner and forecast fields |
| `tickets` | `hubspot_tickets` | `id` | one support ticket, with pipeline, status, priority, owner and time to close |
| `owners` | `hubspot_owners` | `id` | one owner: a user or queue that can own records |
| `deal_pipelines` | `hubspot_deal_pipelines` | `id` | one deals pipeline |
| `deal_pipeline_stages` | `hubspot_deal_pipeline_stages` | `id` | one stage of a deals pipeline, with its win probability |
| `ticket_pipelines` | `hubspot_ticket_pipelines` | `id` | one tickets pipeline |
| `ticket_pipeline_stages` | `hubspot_ticket_pipeline_stages` | `id` | one stage of a tickets pipeline, open or closed |
| `products` | `hubspot_products` | `id` | one product of the product library |
| `line_items` | `hubspot_line_items` | `id` | one line item, with the deal it belongs to |
| `contact_associations` | `hubspot_contact_associations` | `id` | one contact, with the companies it is linked to |
| `deal_associations` | `hubspot_deal_associations` | `id` | one deal, with the contacts, companies and line items it is linked to |
| `ticket_associations` | `hubspot_ticket_associations` | `id` | one ticket, with the contacts, companies and deals it is linked to |
| `calls` | `hubspot_calls` | `id` | one logged call |
| `emails` | `hubspot_emails` | `id` | one sales e-mail logged or sent from HubSpot |
| `meetings` | `hubspot_meetings` | `id` | one meeting |
| `notes` | `hubspot_notes` | `id` | one note on a record |
| `tasks` | `hubspot_tasks` | `id` | one task |
| `marketing_emails` | `hubspot_marketing_emails` | `id` | one marketing e-mail, with its lifetime send statistics |

Every table has `portal_id`, filled from the `PortalId` parameter. The activity tables and the association tables give the first linked record (`first_contact_id`, `first_company_id`, `first_deal_id`) and every link as a JSON array (`contact_associations` and so on); unnest the arrays in SQL. Dates are UTC.

## Parameters

| Parameter | What to enter |
|---|---|
| `AccessToken` | Secret. The service key from [Get the credentials](#get-the-credentials), or the access token of a legacy private app you already have. |
| `PortalId` | Optional. Your HubSpot account ID, shown in the account menu at the top right of HubSpot and in the address of every HubSpot page. It is written into `portal_id` on every row, so several HubSpot accounts can share one table. Leave it blank for a single account. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/hubspot in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses a HubSpot service key: a key for one account that can only call the APIs its scopes allow. HubSpot no longer lets you create legacy private apps: new accounts lost the option on September 28, 2026 and existing accounts on October 26, 2026. If you already have a legacy private app with the scopes below, its access token works too: open **Development** → **Legacy apps**, click the app, open the **Auth** tab and click **Show token**.

To create a service key you must be a super admin or have the **Developer tools** access permission.

1. In your HubSpot account, go to **Development**. In the left sidebar, open **Keys** → **Service keys**.
2. Click **Create service key** and enter a name, such as `OWOX Data Marts`.
3. Click **Add new scope** and select these read scopes. You can type each one into **Find a scope**:
   - `crm.objects.contacts.read`: contacts, contact links, calls, meetings, notes and tasks;
   - `crm.objects.companies.read`, `crm.objects.deals.read`, `crm.objects.tickets.read`, `crm.objects.owners.read`;
   - `crm.objects.products.read`: products;
   - `crm.objects.line_items.read`: line items;
   - `sales-email-read`: sales e-mails;
   - `content`: only if you load `marketing_emails`.

   The pipeline endpoints need no scope of their own: HubSpot accepts any of a long list of CRM read scopes for them, `crm.objects.deals.read` among them.
4. Click **Update**, check the list, then click **Create** and confirm.
5. Click the key's name, then **Show** and **Copy**.
6. Enter it in the OWOX credential form, never in a chat or in the manifest.

HubSpot does not state that a service key expires on its own. It stops working when you rotate it: **Rotate and expire now** ends the old key at once, **Rotate and expire later** keeps it working for 7 days. Automatic rotation every 3, 6 or 12 months is off by default; if you turn it on, enter the new key in the Credential after each rotation. HubSpot e-mails super admins and **Developer tools** users when a key rotates. If a run fails with a permission error, compare the key's scopes with the list in step 3: you can change them later with **Edit**.

HubSpot's documentation: [Service keys](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/account-service-keys), [Scopes](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/scopes), [Legacy private apps](https://developers.hubspot.com/docs/apps/legacy-apps/private-apps/overview) and [the end of legacy private app creation](https://developers.hubspot.com/changelog/legacy-private-app-creation-sunset). The scopes of each endpoint are listed in its API reference, such as [Search contacts](https://developers.hubspot.com/docs/api-reference/legacy/crm/objects/contacts/search/search-contacts), [List products](https://developers.hubspot.com/docs/api-reference/legacy/crm/objects/products/get-products), [List emails](https://developers.hubspot.com/docs/api-reference/legacy/crm/activities/emails/get-emails) and [Get all marketing emails](https://developers.hubspot.com/docs/api-reference/legacy/marketing/marketing-emails/get-emails).

## Data model

[HubSpot in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/hubspot/index.md#explore-this-model): what each table means and how they join. How the tables join: `hubspot_owner_id` on contacts, companies, deals, tickets and activities joins `owners` on `id`. `deals.dealstage` joins `deal_pipeline_stages` on `id`, and `tickets.hs_pipeline_stage` joins `ticket_pipeline_stages` on `id`. `line_items.deal_id` joins `deals`, and `line_items.hs_product_id` joins `products`. The association tables and the activity tables link contacts, companies, deals and tickets to each other.

## Limits

- The CRM search API returns at most 10,000 records for one query, and a request for a page beyond that fails with HTTP 400. A run of `contacts`, `companies`, `deals` or `tickets` is one query over its window, so a window in which more than 10,000 records changed fails. Load a long history in short backfills, such as one week at a time. [Search limits](https://developers.hubspot.com/docs/api-reference/legacy/crm/search-the-crm#limits)
- The four searched nodes filter by last-modified time, so a record that changes comes back in the run that covers the day of the change. No extra reload is needed for late changes; each run reloads the engine's default of the last 2 days. HubSpot notes that a new or changed record can take a few moments to appear in search results; the 2-day reload covers that. [Search limits](https://developers.hubspot.com/docs/api-reference/legacy/crm/search-the-crm#limits)
- Search results and the list endpoints leave out archived (deleted) records, so a record deleted in HubSpot stays in its table with `archived` = `false`. In the full-refresh tables, a record that stops arriving was deleted. [Search limits](https://developers.hubspot.com/docs/api-reference/legacy/crm/search-the-crm#limits)
- The connector reads only the properties named in the manifest. To load a custom property, ask the assistant to add it to the node's `properties` and to `fields`.
- The sixteen other nodes read every record on every run, 100 per request. On a large account the activity and association nodes use the most requests and take the longest.
- `marketing_emails` needs the `content` scope; without it the request fails with HTTP 403, so leave the node out. Its statistics are what HubSpot shows on the e-mail's performance page at the time of the run, not per day. [Marketing Emails API](https://developers.hubspot.com/docs/api-reference/legacy/marketing/marketing-emails/guide)
- HubSpot allows the search API five requests a second per account. A service key has the limits of a privately distributed app: 100 requests every 10 seconds on Free and Starter, 190 on Professional and Enterprise, and 250,000, 625,000 or 1,000,000 requests a day per account. The daily limit is shared by every app and key in the account. The connector sends at most 4 requests a second. When HubSpot answers with HTTP 429, it waits as long as the `Retry-After` header says and tries again. [Service keys](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/account-service-keys), [API usage guidelines](https://developers.hubspot.com/docs/developer-tooling/platform/usage-guidelines)
- `contacts`, `owners`, `emails` and `notes` hold personal data: names, e-mail addresses, phone numbers and the text reps write.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
