# <img src="../../assets/icons/paypal.svg" width="28" height="28" align="absmiddle" alt=""> PayPal

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ievgen Krasovytskyi · [LinkedIn](https://www.linkedin.com/in/krasovytskyi/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/paypal/manifest.json)

Money and billing of one PayPal business account from the [PayPal REST APIs](https://developer.paypal.com/api/rest/): every balance-affecting transaction with its fee and running balance, a daily balance per currency, disputes and their details, invoices, subscription billing plans and catalog products. One Data Mart loads one account. Amounts are decimals in the row's currency, as PayPal returns them.

Three nodes load by the run's date window: `transactions` by the date a transaction was initiated, `balances` one day at a time, and `disputes` by the time a dispute was last updated. The other four read everything on every run and update rows by key.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `transactions` | `paypal_transactions` | `transaction_id`, `transaction_event_code`, `transaction_currency` | one movement of money on the PayPal balance: a payment, fee, refund, chargeback, hold, currency conversion or withdrawal to the bank |
| `balances` | `paypal_balances` | `as_of_date`, `currency` | the balance of one currency at 00:00 UTC on one day: total, available and withheld |
| `disputes` | `paypal_disputes` | `dispute_id` | one dispute, inquiry or chargeback, with its reason, stage, status and amount |
| `dispute_details` | `paypal_dispute_details` | `dispute_id` | one dispute with the facts the list does not carry: the disputed transaction, the outcome, the refund and any offer |
| `invoices` | `paypal_invoices` | `id` | one PayPal invoice, in any status |
| `plans` | `paypal_plans` | `id` | one subscription billing plan, with its billing cycles and prices |
| `products` | `paypal_products` | `id` | one catalog product that plans sell |

Every table has `account_id`, filled from the `AccountId` parameter. A currency conversion writes two rows with the same `transaction_id`, so that id alone is not a key. `transaction_amount` is gross and `fee_amount` is PayPal's fee as a negative number; their sum is net.

## Parameters

| Parameter | What to enter |
|---|---|
| `ClientId` | Secret. The client ID of your live REST app, from [Get the credentials](#get-the-credentials). |
| `ClientSecret` | Secret. The secret of the same app. |
| `AccountId` | Optional. Your PayPal merchant account ID. It is written into `account_id` on every row, so several PayPal accounts can share one table. Leave it blank for a single account. |
| `ReimportLookbackWindow` | How many past days each run reloads in `transactions`. The default is 7. See [Limits](#limits). |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/paypal in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

The connector calls PayPal's live host, `https://api-m.paypal.com`. To load a PayPal sandbox account instead, ask the assistant to change both `baseUrl` and the token URL to `https://api-m.sandbox.paypal.com`, and use the credentials of a sandbox app. PayPal lists both hosts in [API requests](https://developer.paypal.com/api/rest/requests/).

## Get the credentials

The connector signs in with the client ID and secret of a PayPal REST app. It exchanges them for an access token on each run.

1. You need a verified PayPal Business or Premier account: PayPal gives live credentials only to those ([Move your app to production](https://developer.paypal.com/api/rest/production/)).
2. Sign in to the [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/) with that account, switch to **Live** and open **Apps & Credentials**. Select **Create App**, or open an existing app in **REST API apps** ([Get started with PayPal REST APIs](https://developer.paypal.com/api/rest/)).
3. On the app, open **Features** and make sure these are on:
   - **Customer disputes**, under **Other features**. PayPal selects it by default ([Set up accounts and environment](https://developer.paypal.com/disputes/set-up/)). The `disputes` and `dispute_details` nodes need it.
   - **Transaction Search**, for `transactions` and `balances`. The API reference requires the scopes `https://uri.paypal.com/services/reporting/search/read` and `https://uri.paypal.com/services/reporting/balances/read` ([Transaction Search API](https://developer.paypal.com/docs/api/transaction-search/v1/)). Where the option sits in the dashboard is not confirmed in PayPal's current documentation; look for it in the app's feature list.
   - `invoices` needs the scope `https://uri.paypal.com/services/invoicing/invoices/read` ([Invoicing API](https://developer.paypal.com/docs/api/invoicing/v2/)). `plans` and `products` need `https://uri.paypal.com/services/subscriptions` ([Subscriptions API](https://developer.paypal.com/docs/api/subscriptions/v1/), [Catalog Products API](https://developer.paypal.com/docs/api/catalog-products/v1/)). Which dashboard options grant these is not confirmed.
4. Copy the **Client ID** and the **Secret** of the app.
5. Enter them in the OWOX credential form, never in a chat or in the manifest.

Each access token lasts about 9 hours, and the connector asks for a new one on every run. Sandbox and live use separate credentials, so a sandbox app's ID and secret do not work on the live host ([Invoicing troubleshooting](https://developer.paypal.com/invoicing/troubleshooting/)). If a node fails with `NOT_AUTHORIZED`, the app lacks the feature that node needs; compare it with step 3.

## Data model

How the tables join: `transactions` is the spine. `dispute_details` points back to the disputed payment through `seller_transaction_id`. A payment that settles an invoice carries its `paypal_invoice_id`, and `invoices` lists its payments in `payment_transactions`. Subscription payments are the `T0002` rows of `transactions`; their `paypal_reference_id` is the subscription. `plans` join `products` on `product_id`.

## Limits

- A transaction or balance takes up to three hours to appear in the API, and the API lists only the last three years ([Transaction Search API](https://developer.paypal.com/docs/api/transaction-search/v1/)). Older history cannot be loaded.
- One request to `transactions` can cover at most 31 days ([Transaction Search API](https://developer.paypal.com/docs/api/transaction-search/v1/)). Run a backfill in windows of up to 31 days.
- A transaction can change after the day it was initiated: a pending one (status `P`, such as a payment funded by a bank transfer) becomes completed (`S`), and a completed one can be reversed (`V`) ([Transaction Search API](https://developer.paypal.com/docs/api/transaction-search/v1/)). `transactions` loads by initiation date, so each run reloads the last `ReimportLookbackWindow` days, 7 by default. PayPal does not say how long a transaction can stay pending. A status that changes after that window keeps its old value in your table until a backfill covers its day. The money of a refund or reversal itself arrives as a new row.
- PayPal lists only disputes updated in the last 180 days ([Disputes API](https://developer.paypal.com/docs/api/customer-disputes/v1/)). A `disputes` window older than that returns nothing, and `dispute_details` reads every dispute updated in the last 180 days on every run, one request per dispute. Older disputes stay in your tables only if an earlier run loaded them.
- `disputes` loads by update time, so a dispute that moves from open to resolved is updated in place.
- `invoices`, `plans` and `products` reload everything on every run. `products` sends one request per product.
- `transactions`, `dispute_details` and `invoices` hold personal data: payer, buyer and recipient names, emails and countries, and the shipping city and postal code.
- PayPal does not publish a rate limit. It may answer HTTP 429 when traffic looks abusive ([Rate limiting guidelines](https://developer.paypal.com/api/rest/reference/rate-limiting/)). The connector sends at most 10 requests a second and retries a 429 after waiting.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
