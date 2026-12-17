# <img src="../../assets/icons/stripe.svg" width="28" height="28" align="absmiddle" alt=""> Stripe

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ievgen Krasovytskyi · [LinkedIn](https://www.linkedin.com/in/krasovytskyi/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/stripe/manifest.json)

Payments and billing of one Stripe account from the [Stripe REST API](https://docs.stripe.com/api): balance transactions, charges, refunds, disputes and payouts for the money side; customers, invoices with their lines, subscriptions with their items, products and prices for the billing side; payment intents for checkouts that never became charges; events as the audit trail. One Data Mart loads one account. Requests are pinned to Stripe API version `2024-06-20`, so the fields do not change when the account's default version does.

Eight nodes load the objects created in the run's date window, by Stripe's `created` time: `balance_transactions`, `charges`, `refunds`, `disputes`, `payouts`, `invoices`, `payment_intents` and `events`. The other six read everything on every run and update rows by key.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `balance_transactions` | `stripe_balance_transactions` | `id` | one movement of money through the Stripe balance: a charge, refund, dispute, fee, payout or adjustment |
| `charges` | `stripe_charges` | `id` | one charge attempt |
| `refunds` | `stripe_refunds` | `id` | one refund of a charge |
| `disputes` | `stripe_disputes` | `id` | one dispute (chargeback) |
| `payouts` | `stripe_payouts` | `id` | one transfer from the Stripe balance to a bank account |
| `customers` | `stripe_customers` | `id` | one customer |
| `invoices` | `stripe_invoices` | `id` | one invoice |
| `invoice_line_items` | `stripe_invoice_line_items` | `id` | one line of one invoice |
| `subscriptions` | `stripe_subscriptions` | `id` | one subscription, in any status |
| `subscription_items` | `stripe_subscription_items` | `id` | one price on one subscription, with its quantity |
| `products` | `stripe_products` | `id` | one product, active or not |
| `prices` | `stripe_prices` | `id` | one price of a product, active or not |
| `payment_intents` | `stripe_payment_intents` | `id` | one payment intent: what was asked for, what was received, and its status |
| `events` | `stripe_events` | `id` | one change Stripe recorded, with the id of the object it concerns |

Every table has `account_id`, filled from the `AccountId` parameter, and `livemode`, which is `false` for test data. Dates such as `created` and `available_on` are Unix time in seconds, UTC.

## Parameters

| Parameter | What to enter |
|---|---|
| `SecretKey` | Secret. The restricted key (`rk_live_…` or `rk_test_…`) from [Get the credentials](#get-the-credentials). |
| `AccountId` | Optional. Your Stripe account ID (`acct_…`), from **Settings** → **Account details** in the Stripe Dashboard. It is written into `account_id` on every row, so several Stripe accounts can share one table. Leave it blank for a single account. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/stripe in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses a restricted key: a secret key that can only read the resources you allow.

1. Sign in to the [Stripe Dashboard](https://dashboard.stripe.com/). Choose live mode for real data, or a sandbox for test data. A key reads only the mode it was created in.
2. Open **Developers** → [**API keys**](https://dashboard.stripe.com/apikeys) and select **Create secret key**.
3. When Stripe asks how you will use the key, pick the option that fits, then choose custom permissions on the **Assign permissions to your key** screen.
4. Set **Read** on these permissions and leave every other one at **None**. You can paste each code into **Search by resource or endpoint**:
   - `balance_read`: balance transactions;
   - `charge_read`: charges and refunds;
   - `customer_read`, `dispute_read`, `event_read`, `payment_intent_read`, `payout_read`, `product_read`;
   - `invoice_read`: invoices and their lines;
   - `plan_read`: prices;
   - `subscription_read`: subscriptions and their items.
5. Name the key, such as `OWOX Data Marts`, and select **Create key**. Copy it. In live mode Stripe shows it only once.
6. Enter it in the OWOX credential form, never in a chat or in the manifest.

The key does not expire on its own. It stops working when you expire or rotate it on the **API keys** page. After a rotation, the old and new keys both work for up to 7 days; enter the new key in the Credential before the old one stops. If a run fails with a permission error, compare the key with the list in step 4.

Stripe's documentation: [API keys](https://docs.stripe.com/keys) and [API permissions reference](https://docs.stripe.com/keys/permissions-reference).

## Data model

[Stripe in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/stripe/index.md#explore-this-model): what each table means and how they join. `balance_transactions` is the spine: its `source` is the id of a charge, refund, dispute or payout, and `charges`, `refunds` and `payouts` point back to it through `balance_transaction`. Invoice lines join `invoices` on `invoice`; subscription items join `subscriptions` on `subscription`; both join `prices` on `price_id` and `products` on `product_id`.

## Limits

- Money fields are integers in the smallest unit of the row's `currency`, such as cents for USD.
- Stripe keeps events for 30 days. A window older than that returns no events, so run `events` daily to keep the history.
- Charges and invoices change after they are created: `amount_refunded` and `disputed` grow, and an invoice moves from draft to open to paid, void or uncollectible. A run by `created` does not see those changes. Once a month, re-run a backfill over the last 60 days in two runs of up to 31 days each. Or read money from `balance_transactions`: their amounts do not change once written, only `status` moves from `pending` to `available`.
- `invoice_line_items` and `subscription_items` do not use the date window. Each run lists every invoice or subscription of the account, then sends one request per invoice or subscription. Run them after `invoices` and `subscriptions`; on a large account they take the longest.
- Line `amount` is before invoice-level discounts, so the lines of an invoice can add up to more than its `total`.
- `customers` and `charges` hold personal data: names, emails, city and country, and the last four digits of cards.
- The connector sends at most 20 requests a second. When Stripe answers with HTTP 429, it waits as long as the `Retry-After` header says and tries again.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
