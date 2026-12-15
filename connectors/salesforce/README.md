# <img src="../../assets/icons/salesforce.svg" width="28" height="28" align="absmiddle" alt=""> Salesforce

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ievgen Krasovytskyi · [LinkedIn](https://www.linkedin.com/in/krasovytskyi/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/salesforce/manifest.json)

CRM data of one Salesforce org from the [Salesforce REST API](https://developer.salesforce.com/docs/platform/api-rest/guide/resources-queryall.html), read with SOQL queries: accounts, contacts and leads; opportunities with their line items, their change history and the stages of the sales process; campaigns and campaign members; cases; tasks and events; users; products, price books and price book entries. One connector reads one org, and one Data Mart loads one table. Requests are pinned to REST API version `62.0`, so the fields do not change when Salesforce releases a new version.

Eleven nodes load the records changed in the run's date window, by Salesforce's `SystemModstamp` (the last time a user or a process changed the record), through the `queryAll` resource: `account`, `contact`, `lead`, `opportunity`, `opportunity_line_item`, `opportunity_history`, `campaign`, `campaign_member`, `case`, `task` and `event`. An edit brings the record back into a later window, and the row is updated by key. The other five read everything on every run and update rows by key.

**Set the host before the first run.** The manifest sends requests to `https://example.my.salesforce.com`. Replace `example` with your org's My Domain name, such as `https://mycompany.my.salesforce.com`. Salesforce documents this format in [My Domain URL formats](https://help.salesforce.com/s/articleView?id=xcloud.domain_name_url_formats.htm&type=5); the My Domain name is also the part before `.lightning.force.com` in the address bar when you work in Salesforce. Sandboxes and Developer Edition orgs use other formats, linked from the same page. When you update the connector from this repository later, set the host again.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `account` | `salesforce_account` | `id` | one account: a company the business sells to, buys from or works with |
| `contact` | `salesforce_contact` | `id` | one person, usually at an account |
| `lead` | `salesforce_lead` | `id` | one lead, open or converted; a converted lead keeps its row with `is_converted` = `true` |
| `opportunity` | `salesforce_opportunity` | `id` | one deal, open or closed |
| `opportunity_line_item` | `salesforce_opportunity_line_item` | `id` | one product on one deal, with quantity and price |
| `opportunity_history` | `salesforce_opportunity_history` | `id` | one change to a deal's stage, amount, probability, forecast category or close date |
| `opportunity_stage` | `salesforce_opportunity_stage` | `id` | one stage of the sales process |
| `campaign` | `salesforce_campaign` | `id` | one campaign |
| `campaign_member` | `salesforce_campaign_member` | `id` | one lead or contact in one campaign |
| `case` | `salesforce_case` | `id` | one support case |
| `user` | `salesforce_user` | `id` | one user, active or not |
| `task` | `salesforce_task` | `id` | one task: a call, an email or a to-do |
| `event` | `salesforce_event` | `id` | one calendar event, such as a meeting |
| `product` | `salesforce_product` | `id` | one product |
| `pricebook` | `salesforce_pricebook` | `id` | one price book |
| `pricebook_entry` | `salesforce_pricebook_entry` | `id` | one product's list price in one price book |

`id` is the 18-character Salesforce record id. Every table has `system_modstamp`; every table except `opportunity_stage` and `user` has `is_deleted`. Date-times are in UTC.

## Parameters

| Parameter | What to enter |
|---|---|
| `ClientId` | Secret. The consumer key of your external client app, from [Get the credentials](#get-the-credentials). |
| `ClientSecret` | Secret. The consumer secret of the same app, from the same page. |
| `RefreshToken` | Secret. The refresh token you get once in [Get the credentials](#get-the-credentials). |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/salesforce in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

Tell the assistant your org's My Domain name: it replaces `example` in the host before it creates the connector, see above. The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses Salesforce OAuth 2.0: the consumer key and consumer secret of an external client app, and a refresh token that lets the app read the org as the user who approved it. Salesforce restricts creating new connected apps since Spring '26 and recommends external client apps instead, so these steps create an external client app. An existing connected app with the same scopes works too.

Before you start:

- The org needs API access. Enterprise, Performance, Unlimited and Developer Edition orgs have it by default; Professional Edition needs it as an add-on.
- The user who approves the app in step 5 needs the **API Enabled** permission in their profile. The connector reads what this user can see.

1. In Salesforce, open **Setup**, enter **App Manager** in the Quick Find box and select **App Manager**. Click **New External Client App**. Enter a name, such as `OWOX Data Marts`, the API name and a contact email, and set **Distribution State** to **Local**.
2. In **OAuth Settings**, select **Enable OAuth**. Enter a **Callback URL** that uses HTTPS, such as `https://example.com/oauth/callback`: you only read the code from the browser's address bar after the redirect. Add these OAuth scopes:
   - **Manage user data via APIs (api)**;
   - **Perform requests at any time (refresh_token, offline_access)**: without it Salesforce returns no refresh token.
3. In the same section, keep **Require Secret for Web Server Flow** and **Require Secret for Refresh Token Flow** selected. Clear **Require Proof Key for Code Exchange (PKCE)**, because the request in step 5 does not send a PKCE code, and leave **Enable Refresh Token Rotation** clear: the connector has not been tested with rotation, and with rotation each refresh token works only once. Save.
4. In **App Manager**, find the app, select **View** from its dropdown and click **Manage Consumer Details**. Salesforce may ask you to verify your identity. Copy the **Consumer Key** and the **Consumer Secret**.
5. Open this address in a browser, with your consumer key and your callback URL (URL-encoded) in place of the capitals:

   ```
   https://login.salesforce.com/services/oauth2/authorize?response_type=code&client_id=CONSUMER_KEY&redirect_uri=CALLBACK_URL&scope=api%20refresh_token
   ```

   Sign in as the user from **Before you start** and click **Allow**. The browser opens your callback URL with `?code=…` at the end. Copy the code. If it ends in `%3D%3D`, replace each `%3D` with `=`. The code expires after 15 minutes.
6. In a terminal on your computer, exchange the code for tokens:

   ```
   curl -X POST https://login.salesforce.com/services/oauth2/token \
     --data-urlencode grant_type=authorization_code \
     --data-urlencode code=CODE \
     --data-urlencode client_id=CONSUMER_KEY \
     --data-urlencode client_secret=CONSUMER_SECRET \
     --data-urlencode redirect_uri=CALLBACK_URL
   ```

   Copy `refresh_token` from the answer. You do not need the access token: the connector gets a new one from the refresh token.
7. Enter the consumer key, the consumer secret and the refresh token in the OWOX credential form, never in a chat or in the manifest.

For external client apps, Salesforce expires a refresh token after 30 days without use, and each use starts the 30 days again. A daily or weekly schedule keeps it valid. Get a new refresh token (steps 5–6) and update the Credential when no run has used it for 30 days, when someone revokes the app's access, or when a run fails with `invalid_grant`.

**A sandbox org.** Salesforce documents `test.salesforce.com` as the OAuth host for sandboxes. Use it instead of `login.salesforce.com` in steps 5 and 6, and ask the assistant to set the connector's token URL to `https://test.salesforce.com/services/oauth2/token` and the host to your sandbox's My Domain address, such as `https://example--sandboxname.sandbox.my.salesforce.com`.

Salesforce's documentation: [Supported editions and required permissions](https://developer.salesforce.com/docs/platform/api-rest/guide/intro-rest-compatible-editions.html), [External client apps or connected apps](https://developer.salesforce.com/docs/platform/api-rest/guide/intro-oauth-and-connected-apps.html), [Create an external client app](https://help.salesforce.com/s/articleView?id=xcloud.create_a_local_external_client_app.htm&type=5), [Configure the external client app OAuth settings](https://help.salesforce.com/s/articleView?id=xcloud.configure_external_client_app_oauth_settings.htm&type=5), [OAuth tokens and scopes](https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_tokens_scopes.htm&type=5), [OAuth 2.0 web server flow](https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_web_server_flow.htm&type=5), [OAuth 2.0 refresh token flow](https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_refresh_token_flow.htm&type=5), [Idle refresh token TTL in external client apps](https://help.salesforce.com/s/articleView?id=xcloud.eca_limit_idle_refresh_token_ttl.htm&type=5) and [OAuth endpoints](https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_endpoints.htm&type=5).

## Data model

How the tables join: `account` is the anchor: `contact`, `opportunity` and `case` join it on `account_id`. `opportunity_history` and `opportunity_line_item` join `opportunity` on `opportunity_id`; line items join `product` on `product_2_id` and `pricebook_entry` on `pricebook_entry_id`. `campaign_member` joins `campaign` on `campaign_id` and points to a lead or a contact. Every `owner_id` resolves in `user`.

## Limits

- Each request counts against the org's API requests per 24 hours. A request returns at most 2,000 records, sometimes fewer, so a node takes one request per 2,000 changed records. Salesforce's allocation is 15,000 a day for Developer Edition, and 100,000 plus 1,000 per Salesforce license for Enterprise Edition. When the org runs out, Salesforce answers `REQUEST_LIMIT_EXCEEDED` and the run fails without retrying; it works again when the 24-hour total falls. On HTTP 429 or 503 the connector waits and tries again.
- The eleven dated nodes filter on `SystemModstamp`, the time of the last change, so an edit to an old record reaches the window of the day it was edited. A run does not need to reload past days to catch changes. One exception from Salesforce's documentation: a field that takes its value from another record can change without the record's `SystemModstamp` changing. Reload a longer window to refresh such fields.
- `queryAll` also returns deleted and merged records while they are in the Recycle Bin, with `is_deleted` = `true`, and archived tasks and events. After the Recycle Bin is emptied they no longer come back. Whether a deletion moves `SystemModstamp`, and so reaches the next run's window, is not confirmed in Salesforce's documentation.
- `opportunity_stage`, `user`, `product`, `pricebook` and `pricebook_entry` read every record on every run through the `query` resource, which leaves out deleted records. A record deleted in Salesforce stays in these tables.
- One connector reads one org, because the host is part of the manifest. For a second org, create a second connector with that org's host and its own Credential.
- The connector reads only the standard fields in its queries. Custom fields (`…__c`) need a change to the query and the fields of the node.
- `contact`, `lead` and `user` hold personal data: names, emails, phone numbers and addresses.

Salesforce's documentation: [QueryAll](https://developer.salesforce.com/docs/platform/api-rest/guide/resources-queryall.html), [API request limits and allocations](https://developer.salesforce.com/docs/platform/salesforce-app-limits-cheatsheet/guide/salesforce-app-limits-platform-api.html) and [System fields](https://developer.salesforce.com/docs/platform/object-reference/guide/system-fields.html).

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
