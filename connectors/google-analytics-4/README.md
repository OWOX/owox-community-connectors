# <img src="../../assets/icons/google-analytics-4.svg" width="28" height="28" align="absmiddle" alt=""> Google Analytics 4

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ilya Chukhlyaev · [LinkedIn](https://www.linkedin.com/in/ilya-chukhlyaev/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/google-analytics-4/manifest.json)

Daily reports of one GA4 property, from the [Google Analytics Data API](https://developers.google.com/analytics/devguides/reporting/data/v1): sessions, users, page views, events, key events, transactions and revenue by default channel group, session source, medium and campaign, and one row per purchase transaction to join to the orders in your store or CRM. One Data Mart loads one property. Each run loads day by day, one request per day, with a 1-day lag.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `traffic_sources_daily` | `ga4_traffic_sources_daily` | `property_id`, `date`, `channel_group`, `source`, `medium`, `campaign` | one channel group, source, medium and campaign on one day |
| `transactions_daily` | `ga4_transactions_daily` | `property_id`, `date`, `transaction_id`, `channel_group`, `source`, `medium`, `campaign` | one purchase transaction on one day, with the channel group, source, medium and campaign of its session |

`property_id` comes from the `PropertyId` parameter, and `date` from the day each request asks for. Revenue is in the property's currency.

## Parameters

| Parameter | What to enter |
|---|---|
| `ClientId` | Secret. The client ID of your OAuth client, from [Get the credentials](#get-the-credentials). |
| `ClientSecret` | Secret. The client secret of the same OAuth client. |
| `RefreshToken` | Secret. The refresh token from [Get the credentials](#get-the-credentials). |
| `PropertyId` | The numeric GA4 property ID, such as `123456789`. In Google Analytics, open **Admin** → **Property details** and copy **Property ID**. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/google-analytics-4 in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector signs in to Google with OAuth 2.0. It needs three values: the client ID and client secret of an OAuth client in your own Google Cloud project, and a refresh token that this client got for your Google account. The only scope is `https://www.googleapis.com/auth/analytics.readonly`, read-only access to Google Analytics.

1. Open the [Google Cloud console](https://console.cloud.google.com/). In the project picker at the top, select a project or create a new one.
2. Go to **APIs & Services** → **Library**. Find **Google Analytics Data API** and select **Enable**.
3. Go to **APIs & Services** → **OAuth consent screen** (it opens **Google Auth Platform**). Select **Get started**, enter an app name such as `OWOX Data Marts` and your email, and choose the audience:
   - **Internal** if your account belongs to a Google Workspace organization. Only accounts of that organization can sign in.
   - **External** otherwise. Then open **Audience** and select **Publish app**, so the status is **In production**. A client in **Testing** gets refresh tokens that expire after 7 days.
4. Open **Clients** and select **Create client** (or **APIs & Services** → **Credentials** → **Create credentials** → **OAuth client ID**). Choose **Web application**. Under **Authorized redirect URIs**, add `https://developers.google.com/oauthplayground`. Select **Create** and copy the client ID and the client secret.
5. Open the [OAuth 2.0 Playground](https://developers.google.com/oauthplayground). Select the gear icon in the top right corner, tick **Use your own OAuth credentials**, and paste the client ID and the client secret. Without your own credentials, the Playground revokes the refresh token after 24 hours.
6. In **Step 1**, type `https://www.googleapis.com/auth/analytics.readonly` in the field under the list of APIs and select **Authorize APIs**.
7. Sign in with a Google account that has at least the **Viewer** role on the GA4 property. An External app that Google has not verified shows a warning first: it is your own client, so continue to it.
8. In **Step 2**, select **Exchange authorization code for tokens** and copy the **Refresh token**.
9. Enter the client ID, the client secret and the refresh token in the OWOX credential form, never in a chat or in the manifest.

The refresh token has no fixed lifetime while the client is Internal or In production. It stops working when the account removes the app's access in its Google Account settings, when the token is not used for 6 months, or when the account gets more than 100 refresh tokens for the same client (the oldest stops first). To renew it, repeat steps 5 to 8 and update the Credential in OWOX.

Google's documentation: [Google Analytics Data API](https://developers.google.com/analytics/devguides/reporting/data/v1) and [Using OAuth 2.0 to access Google APIs](https://developers.google.com/identity/protocols/oauth2).

## Data model

[Google Analytics 4 in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/google-analytics-4/index.md#explore-this-model): what each table means and how they join. `transactions_daily` joins `traffic_sources_daily` many to one on `property_id`, `date`, `channel_group`, `source`, `medium` and `campaign`. The traffic metrics of that row repeat for every transaction of the day, so do not sum them through the join.

## Limits

- Data loads with a 1-day lag.
- `date` is a day in the property's reporting time zone, not in UTC.
- `total_users` counts distinct users within one row. Do not sum it across rows or days.
- `transactions_daily` holds only purchases that carry a transaction ID. Purchases with an empty or `(not set)` ID are left out.
- The connector reads 10,000 rows per request and reads every page of a day.
- On a large property, GA4 can group rare values into a `(other)` row and hide rows under its data thresholds. In `transactions_daily` this shows as `transaction_id = "(other)"` or missing orders, so totals may not match your shop or CRM order by order.
- The connector sends at most 30 requests a minute and retries when Google answers 429, 500, 502 or 503.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
