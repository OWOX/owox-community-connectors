# <img src="../../assets/icons/quickbooks-online.svg" width="28" height="28" align="absmiddle" alt=""> QuickBooks Online

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ievgen Krasovytskyi · [LinkedIn](https://www.linkedin.com/in/krasovytskyi/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/quickbooks-online/manifest.json)

Accounting data of one QuickBooks Online company from the [Intuit Accounting API](https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/account) (v3, minor version 75): the chart of accounts, customers, vendors, items, sales and purchase transactions, journal entries and company settings, dated snapshots of eight financial reports, and a change feed of invoices that includes deleted ones. One Data Mart loads one company.

Transactions and lists are read through Intuit's query endpoint. These nodes filter on the `UpdatedSince` parameter, not on the run's dates: each run reads every record changed after that moment and updates rows by key. The report nodes and `cdc_invoice` use the run's date window.

**Set the host before you load a real company.** The manifest sends requests to `sandbox-quickbooks.api.intuit.com`, Intuit's sandbox host, which serves only sandbox companies. For a real company, change `baseUrl` to `https://quickbooks.api.intuit.com` and use Production keys. Keep the sandbox host only to try the connector on a sandbox company with Development keys. When you update the connector from this repository later, set the host again.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `account` | `quickbooks_account` | `realm_id`, `id` | one account of the chart of accounts, active or inactive |
| `customer` | `quickbooks_customer` | `realm_id`, `id` | one customer or sub-customer, active or inactive |
| `vendor` | `quickbooks_vendor` | `realm_id`, `id` | one vendor, active or inactive |
| `item` | `quickbooks_item` | `realm_id`, `id` | one product or service, active or inactive |
| `invoice` | `quickbooks_invoice` | `realm_id`, `id` | one invoice, with its lines as JSON |
| `sales_receipt` | `quickbooks_sales_receipt` | `realm_id`, `id` | one sale paid at the time of sale |
| `credit_memo` | `quickbooks_credit_memo` | `realm_id`, `id` | one credit issued to a customer |
| `refund_receipt` | `quickbooks_refund_receipt` | `realm_id`, `id` | one refund paid to a customer |
| `payment` | `quickbooks_payment` | `realm_id`, `id` | one payment received from a customer |
| `deposit` | `quickbooks_deposit` | `realm_id`, `id` | one bank deposit |
| `bill` | `quickbooks_bill` | `realm_id`, `id` | one vendor bill |
| `bill_payment` | `quickbooks_bill_payment` | `realm_id`, `id` | one payment against vendor bills |
| `purchase` | `quickbooks_purchase` | `realm_id`, `id` | one expense paid without a bill: cash, check or card |
| `transfer` | `quickbooks_transfer` | `realm_id`, `id` | one transfer between two of the company's accounts |
| `journal_entry` | `quickbooks_journal_entry` | `realm_id`, `id` | one manual or adjusting journal entry |
| `company_info` | `quickbooks_company_info` | `realm_id` | the company: names, country, address, fiscal-year start |
| `preferences` | `quickbooks_preferences` | `realm_id` | the company's settings: home currency, multicurrency, tracking, book close date |
| `cdc_invoice` | `quickbooks_cdc_invoice` | `realm_id`, `id`, `last_updated_time` | one version of an invoice that was created, changed or deleted |
| `profit_and_loss` | `quickbooks_report_profit_and_loss` | `realm_id`, `report_name`, `start_period`, `end_period`, `accounting_method_param` | the Profit and Loss report for one period, one column per month |
| `balance_sheet` | `quickbooks_report_balance_sheet` | `realm_id`, `report_name`, `start_period`, `end_period`, `accounting_method_param` | the Balance Sheet for one period, one column per month |
| `cash_flow` | `quickbooks_report_cash_flow` | `realm_id`, `report_name`, `start_period`, `end_period`, `accounting_method_param` | the Statement of Cash Flows for one period, one column per month |
| `general_ledger_detail` | `quickbooks_report_general_ledger_detail` | `realm_id`, `report_name`, `start_period`, `end_period`, `accounting_method_param` | the General Ledger for one period: every posting line per account |
| `customer_sales` | `quickbooks_report_customer_sales` | `realm_id`, `report_name`, `start_period`, `end_period`, `accounting_method_param` | the Sales by Customer Summary for one period, one column per month |
| `vendor_expenses` | `quickbooks_report_vendor_expenses` | `realm_id`, `report_name`, `start_period`, `end_period`, `accounting_method_param` | the Expenses by Vendor report for one period |
| `aged_receivables` | `quickbooks_report_aged_receivables` | `realm_id`, `report_name`, `start_period`, `end_period` | the A/R Aging Summary as of one date |
| `aged_payables` | `quickbooks_report_aged_payables` | `realm_id`, `report_name`, `start_period`, `end_period` | the A/P Aging Summary as of one date |

Every table has `realm_id`, filled from the `RealmId` parameter. Transaction lines (`line`, `linked_txn`) and report rows (`report_rows`, `report_columns`) are kept as JSON; unnest them in SQL.

## Parameters

| Parameter | What to enter |
|---|---|
| `ClientId` | Secret. The Client ID of your Intuit app, from [Get the credentials](#get-the-credentials). |
| `ClientSecret` | Secret. The Client Secret of the same app, from the same page. |
| `RefreshToken` | Secret. The refresh token from the OAuth 2.0 Playground, issued for the company in `RealmId`. |
| `RealmId` | The company ID (realmId). The Playground shows it next to the tokens. A token works only for the company it was issued for. |
| `UpdatedSince` | The moment in ISO 8601, UTC, after which changed records are read, such as `2026-01-01T00:00:00Z`. Default: `2000-01-01T00:00:00Z`. See [Limits](#limits) before you keep the default. |
| `AccountingMethod` | `Accrual` or `Cash`. Default: `Accrual`. Used by Profit and Loss, Balance Sheet, Cash Flow, Expenses by Vendor, General Ledger and Sales by Customer; the aging reports ignore it. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/quickbooks-online in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

Tell the assistant whether you load a real company or a sandbox one: for a real company it changes the host first, see above. The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses Intuit OAuth 2.0: an app's Client ID and Client Secret, and a refresh token that lets the app read one company. It asks only for the `com.intuit.quickbooks.accounting` scope.

1. Sign in to the [Intuit Developer portal](https://developer.intuit.com/) and create an app for QuickBooks Online. Give it the **Accounting** scope only.
2. Open the app, then **Keys and credentials**. Choose **Development** for a sandbox company or **Production** for a real one. Intuit asks you to complete the app's details before it shows Production keys.
3. Copy the **Client ID** and the **Client Secret**.
4. Open **Tools** → **OAuth 2.0 Playground**. Select your app and the same environment as in step 2.
5. Select only the `com.intuit.quickbooks.accounting` scope and click **Get authorization code**. Sign in as an admin of the QuickBooks company, choose the company and connect. If the Playground reports a redirect URI error, add the URI it shows to your app's redirect URIs for that environment.
6. Click **Get tokens**. Copy the **Refresh token** and the **Realm ID**. You do not need the access token: the connector gets a new one from the refresh token, and each lasts one hour.
7. Enter the Client ID, Client Secret and refresh token in the OWOX credential form, never in a chat or in the manifest. Enter the Realm ID in `RealmId`.

Intuit documents that a refresh token is valid for 100 days and that each use extends it. Intuit also replaces the refresh token value from time to time, and the previous value then stops working. The connector saves the new value it receives, so regular runs keep the Credential valid. Get a new refresh token (steps 4–6) and update the Credential when no run has used it for 100 days, when someone disconnects the app from the company, or when a run fails with `invalid_grant`.

Intuit's documentation: [OAuth 2.0](https://developer.intuit.com/app/developer/qbo/docs/develop/authentication-and-authorization/oauth-2.0), [OAuth 2.0 Playground](https://developer.intuit.com/app/developer/qbo/docs/develop/authentication-and-authorization/oauth-2.0-playground) and [Authorization FAQ](https://developer.intuit.com/app/developer/qbo/docs/develop/authentication-and-authorization/faq).

## Data model

[QuickBooks in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/quickbooks/index.md#explore-this-model): what each table means and how they join. Every table joins `company_info` on `realm_id`. Transactions join `account` on their `*_account_id` fields, `customer` on `customer_id` and `vendor` on `vendor_id`. Payments reach invoices, and bill payments reach bills, through `LinkedTxn` inside `line`. In the report tables, `ColData.id` inside `report_rows` is the id of an account, customer or vendor.

## Limits

- Each query returns at most 1,000 rows, and the connector does not page. Queries are sorted by last change, oldest first, so when more than 1,000 records changed after `UpdatedSince`, the newest ones are cut without an error. Keep every node under 1,000. To load a long history, run, set `UpdatedSince` to the latest `last_updated_time` loaded, and run again until a node returns fewer than 1,000 rows.
- `account` and `item` read the full list on every run, sorted by `Id`. A company with more than 1,000 accounts or items loads only the first 1,000.
- `UpdatedSince` does not move by itself. Every run reads all records changed after it again.
- The query endpoint never returns records deleted in QuickBooks, so a deleted invoice or bill stays in its table. `cdc_invoice` marks deleted invoices with `status` = `Deleted`. To track deletes of another entity, copy the node and change `entities` and the last element of the record path to that entity's name.
- `cdc_invoice` looks back at most 30 days and returns at most 1,000 objects per request. Run it daily.
- Each report row is what QuickBooks computed at `report_time` for the run's window. An edit to an earlier period shows in the report only after you load that period again; a reload replaces the row by key.
- Each scheduled run covers a new window (from 2 days before the last run to today), and the window is part of the key. So report rows of consecutive runs overlap: never sum a report across runs, take the rows of one window.
- The aging reports use only the end of the run's window, as the report date.
- `general_ledger_detail` is large. Keep its window to one month.
- The connector sends at most 8 requests a second. When Intuit answers with HTTP 429, it waits as long as the `Retry-After` header says and tries again.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
