# <img src="../../assets/icons/bigcommerce.svg" width="28" height="28" align="absmiddle" alt=""> BigCommerce

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ievgen Krasovytskyi · [LinkedIn](https://www.linkedin.com/in/krasovytskyi/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/bigcommerce/manifest.json)

Sales and catalog data of one BigCommerce store from the [BigCommerce REST Management API](https://docs.bigcommerce.com/developer/api-reference/rest/admin/management) (v2 and v3): orders with their line items, coupons, payment transactions, shipping addresses and shipments; refunds; customers and customer groups; products, variants, categories and brands; coupons, sales channels, order statuses and the store's settings. One Data Mart loads one store.

`orders`, `customers` and `products` load the records changed in the run's date window, by their `date_modified` time, and update rows by key. `refunds` loads the refunds created in the window. `order_products`, `order_coupons`, `order_transactions`, `order_shipping_addresses` and `order_shipments` list the orders changed in the window, then read each of those orders. The other seven nodes read everything on every run and update rows by key.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `orders` | `bigcommerce_orders` | `id` | one order: status, totals with and without tax, shipping, discounts, refunds, payment method, channel and currency |
| `order_products` | `bigcommerce_order_products` | `id` | one product line of an order |
| `order_coupons` | `bigcommerce_order_coupons` | `id` | one coupon code used on an order, with its discount |
| `order_transactions` | `bigcommerce_order_transactions` | `id` | one payment event on an order: authorization, capture, purchase, refund or void |
| `order_shipping_addresses` | `bigcommerce_order_shipping_addresses` | `id` | one shipping address of an order, with the shipping method, zone and cost; no street, names or phone |
| `order_shipments` | `bigcommerce_order_shipments` | `id` | one shipment, with carrier, tracking and the lines it carried |
| `refunds` | `bigcommerce_refunds` | `id` | one refund: amount, tax, reason, the items it covered and how the money went back |
| `order_statuses` | `bigcommerce_order_statuses` | `id` | one order status with its system name and the store's own label |
| `customers` | `bigcommerce_customers` | `id` | one registered customer |
| `customer_groups` | `bigcommerce_customer_groups` | `id` | one customer group, with its discount rules |
| `products` | `bigcommerce_products` | `id` | one catalog product |
| `variants` | `bigcommerce_variants` | `id` | one variant (SKU) of a product |
| `categories` | `bigcommerce_categories` | `id`, `tree_id` | one category in one category tree |
| `brands` | `bigcommerce_brands` | `id` | one brand |
| `coupons` | `bigcommerce_coupons` | `id` | one coupon set up in the store |
| `channels` | `bigcommerce_channels` | `id` | one sales channel: a storefront, marketplace, point of sale or social shop |
| `store` | `bigcommerce_store` | `id` | the store: name, domain, default currency, time zone, plan and default channel |

Every table has `store_hash`, filled from the `StoreHash` parameter. Guest orders have `customer_id` 0. Line details such as `applied_discounts`, `product_options`, refund `items` and shipment `items` are kept as JSON; unnest them in SQL.

## Parameters

| Parameter | What to enter |
|---|---|
| `AccessToken` | Secret. The access token of the store-level API account from [Get the credentials](#get-the-credentials). |
| `StoreHash` | The store hash: the part after `/stores/` in the API path that BigCommerce shows when you create the API account, as in `https://api.bigcommerce.com/stores/<store hash>/v3/`. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/bigcommerce in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses the access token of a store-level API account with read-only scopes.

1. Sign in to the BigCommerce control panel as a user with the **Create store-level API Accounts** permission.
2. Open **Settings** → **Store-level API accounts** and click **Create API Account**.
3. Choose the token type **V2/V3 API token** and enter a name of at least four characters, such as `OWOX Data Marts`.
4. Note the **API path**. The part after `/stores/` is your store hash: enter it in `StoreHash`.
5. Under **OAuth Scopes**, set these to **read-only** and leave every other one at **none**:
   - **Orders**: orders, their products, coupons, shipping addresses and shipments, order statuses;
   - **Order Transactions**: order transactions and refunds;
   - **Customers**: customers and customer groups;
   - **Products**: products, variants, categories and brands;
   - **Marketing**: coupons;
   - **Channel Settings**: channels;
   - **Information & Settings**: the store's settings.
6. Click **Save**. A pop-up shows the credentials and your browser downloads a `.txt` file with them. The pop-up is shown only once, so copy the **access token** now or keep the file.
7. Enter the access token in the OWOX credential form, never in a chat or in the manifest.

The access token does not expire with time, and you cannot change it or its scopes. To revoke it, delete the API account; to change the scopes, create a new account and enter its token in the Credential.

BigCommerce's documentation: [API accounts and OAuth scopes](https://docs.bigcommerce.com/docs/start/authentication/api-accounts) and [Store API Accounts](https://support.bigcommerce.com/articles/en_US/Knowledge/Store-API-Accounts).

## Data model

How the tables join: `orders` is the spine: `order_products`, `order_coupons`, `order_transactions`, `order_shipping_addresses`, `order_shipments` and `refunds` join it on `order_id`. Orders join `customers` on `customer_id`, `channels` on `channel_id` and `order_statuses` on `status_id`; order lines join `products` on `product_id` and `variants` on `variant_id`.

## Limits

- `orders` holds orders in every status, including Incomplete (0), Cancelled (5) and Declined (6) ([order statuses](https://docs.bigcommerce.com/developer/api-reference/rest/admin/management/orders/order-status/get-order-statuses)). Filter them by `status_id` before you count sales.
- `orders`, `customers` and `products` filter by last-modified time, so a status change, a refund or an edit made weeks later reloads the row on the day it happens. No extra reload window is needed. A refund is dated by its own `created` time, so `refunds` needs none either.
- The five order child nodes read only orders whose `date_modified` falls in the window. The documentation does not confirm that every new shipment or transaction changes the order's `date_modified`; if a table looks short, re-run a backfill over the last weeks.
- The child nodes send one request per order, per node. On a busy store they take the longest; load only the ones you need.
- Window dates are sent as UTC days. The store's own time zone is in `store.timezone_name`.
- [`variants`](https://docs.bigcommerce.com/developer/api-reference/rest/admin/catalog/product-variants/variants-batch/get-variants) has no date filter in the API, so it is read in full on every run, like the other lookup tables.
- BigCommerce allows 150 requests per 30 seconds on the Growth and Core plans and 450 on Scale; the quota refreshes every 30 seconds ([API rate limits](https://docs.bigcommerce.com/docs/start/best-practices/api-rate-limits)). The connector sends at most 120 requests per 30 seconds. When BigCommerce answers with HTTP 429, it waits 30 seconds and tries again.
- The primary keys do not include `store_hash`. Load each store into its own tables; combine them in SQL with `store_hash`.
- `orders` and `customers` hold personal data: e-mail, billing city and postcode, and the IP address a customer registered from.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
