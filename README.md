# OWOX Community Connectors

Community Connectors are [custom connectors](https://www.owox.com/features/custom-connectors) that their authors chose to share. Use one as it is, or build your own custom connector in the [Connector Builder](https://docs.owox.com/docs/connectors/connector-builder/) without writing code.

Free connectors for [OWOX Data Marts](https://github.com/OWOX/owox-data-marts), open to anyone. Each one loads data from an HTTP API into the data warehouse you choose, and each is one JSON manifest: there is no connector code to write, run or host. You can change any of them to fit your account.

If you have built a connector in the Connector Builder for a source that is missing here, add it. The next person who needs reliable data from that source then starts from a manifest that already runs, not from an empty one. See [Add or improve a connector](#add-or-improve-a-connector).

## Connectors

| Connector | What it loads | Data model |
|---|---|---|
| <img src="assets/icons/ahrefs-site-explorer.svg" width="16" height="16" align="absmiddle" alt=""> [Ahrefs Site Explorer](connectors/ahrefs-site-explorer/) | Monthly estimated organic traffic and traffic cost, ranking keywords by position bucket and live referring domains of one or more domains | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/ahrefs-site-explorer/index.md#explore-this-model) |
| <img src="assets/icons/bigcommerce.svg" width="16" height="16" align="absmiddle" alt=""> [BigCommerce](connectors/bigcommerce/) | Orders with line items, coupons, payment transactions, shipping addresses and shipments, refunds, customers, products, variants, categories, brands, coupons, channels and settings of one store | — |
| <img src="assets/icons/bing-webmaster-tools.svg" width="16" height="16" align="absmiddle" alt=""> [Bing Webmaster Tools](connectors/bing-webmaster-tools/) | Clicks, impressions and positions of one site in Bing search: top queries, top pages and the queries of each page by week, site totals by day | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/bing-webmaster-tools/index.md#explore-this-model) |
| <img src="assets/icons/chatgpt.svg" width="16" height="16" align="absmiddle" alt=""> [ChatGPT Ads](connectors/chatgpt-ads/) | Daily spend, impressions, clicks and conversions per campaign of one ChatGPT Ads ad account | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/chatgpt-ads/index.md#explore-this-model) |
| <img src="assets/icons/cloudflare-analytics.svg" width="16" height="16" align="absmiddle" alt=""> [Cloudflare Analytics](connectors/cloudflare-analytics/) | Traffic of one Cloudflare zone: bot and AI crawler requests by page, daily and hourly totals, daily splits, security events, Workers and their redirects | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/cloudflare-analytics/index.md#explore-this-model) |
| <img src="assets/icons/fibery.svg" width="16" height="16" align="absmiddle" alt=""> [Fibery](connectors/fibery/) | Users, databases with their fields, and the entities of one database of a Fibery workspace, created or changed by date | — |
| <img src="assets/icons/google-analytics-4.svg" width="16" height="16" align="absmiddle" alt=""> [Google Analytics 4](connectors/google-analytics-4/) | Daily sessions, users, events, key events and revenue of one GA4 property by channel, source, medium and campaign, and one row per purchase transaction | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/google-analytics-4/index.md#explore-this-model) |
| <img src="assets/icons/google-search-console.svg" width="16" height="16" align="absmiddle" alt=""> [Google Search Console](connectors/google-search-console/) | Daily clicks, impressions, CTR and position of one property by query, page, country and device, performance in AI Overviews and AI Mode, sitemaps and the index status of chosen URLs | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/google-search-console/index.md#explore-this-model) |
| <img src="assets/icons/hubspot.svg" width="16" height="16" align="absmiddle" alt=""> [HubSpot](connectors/hubspot/) | Contacts, companies, deals, tickets, owners, pipelines and stages, products, line items, the links between records, sales activities and marketing e-mail statistics of one account | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/hubspot/index.md#explore-this-model) |
| <img src="assets/icons/impact-com.svg" width="16" height="16" align="absmiddle" alt=""> [Impact.com](connectors/impact-com/) | Daily cost and results per media partner and one row per action (conversion) with attribution details, of one impact.com program | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/impact-com/index.md#explore-this-model) |
| <img src="assets/icons/klaviyo.svg" width="16" height="16" align="absmiddle" alt=""> [Klaviyo](connectors/klaviyo/) | Campaigns, flows and metrics of one Klaviyo account, and daily campaign and flow performance from the Reporting API | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/klaviyo/index.md#explore-this-model) |
| <img src="assets/icons/paypal.svg" width="16" height="16" align="absmiddle" alt=""> [PayPal](connectors/paypal/) | Transactions with fees and running balance, daily balances per currency, disputes with details, invoices, subscription billing plans and catalog products of one business account | — |
| <img src="assets/icons/peec-ai.svg" width="16" height="16" align="absmiddle" alt=""> [Peec AI](connectors/peec-ai/) | AI search visibility of one Peec AI project: brand visibility, share of voice, sentiment and position by day and AI model channel, and the domains and pages AI answers cite | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/peec-ai/index.md#explore-this-model) |
| <img src="assets/icons/quickbooks-online.svg" width="16" height="16" align="absmiddle" alt=""> [QuickBooks Online](connectors/quickbooks-online/) | Chart of accounts, customers, vendors, items, sales and purchase transactions, journal entries and snapshots of the main financial reports of one company | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/quickbooks/index.md#explore-this-model) |
| <img src="assets/icons/salesforce.svg" width="16" height="16" align="absmiddle" alt=""> [Salesforce](connectors/salesforce/) | Accounts, contacts, leads, opportunities with line items and stage history, campaigns and members, cases, tasks, events, users, products and price books of one org | — |
| <img src="assets/icons/stripe.svg" width="16" height="16" align="absmiddle" alt=""> [Stripe](connectors/stripe/) | Balance transactions, charges, refunds, disputes, payouts, customers, invoices with line items, subscriptions with items, products, prices, payment intents and events of one account | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/stripe/index.md#explore-this-model) |
| <img src="assets/icons/youtube-channel-data.svg" width="16" height="16" align="absmiddle" alt=""> [YouTube Channel](connectors/youtube-channel-data/) | The channel, every upload with its title, description, duration and lifetime views, likes and comments, and the channel's playlists with the videos in each | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/youtube/index.md#explore-this-model) |
| <img src="assets/icons/youtube-channel-analytics.svg" width="16" height="16" align="absmiddle" alt=""> [YouTube Channel Analytics](connectors/youtube-channel-analytics/) | Daily views and watch time of one channel: by traffic source, by video, by video and traffic source, by country, by device, the audience by age and gender, the YouTube search terms and external sites that brought viewers, and estimated revenue | [bundle](https://github.com/OWOX/models/blob/main/bundles/sources/youtube/index.md#explore-this-model) |

Each connector folder holds `manifest.json`, a `README.md` with its version, last update, author, tables, the parameters to fill in and how to get the credentials, and a `CHANGELOG.md` with every change and the reason for it. Use connectors only from links under `github.com/OWOX/owox-community-connectors`.

The connectors built into OWOX Data Marts live in [owox-data-marts](https://github.com/OWOX/owox-data-marts/tree/main/packages/connectors). This repository holds connectors built in the Connector Builder for sources that have no built-in connector.

## Where the data goes

A connector loads into a [Storage](https://docs.owox.com/docs/storages/): your own data warehouse, or one OWOX hosts for you. The data stays there, under your control, next to the data from your other sources.

- <img src="assets/icons/bigquery.svg" width="16" height="16" align="absmiddle" alt=""> [Google BigQuery](https://docs.owox.com/docs/storages/supported-storages/google-bigquery/)
- <img src="assets/icons/snowflake.svg" width="16" height="16" align="absmiddle" alt=""> [Snowflake](https://docs.owox.com/docs/storages/supported-storages/snowflake/)
- <img src="assets/icons/databricks.svg" width="16" height="16" align="absmiddle" alt=""> [Databricks](https://docs.owox.com/docs/storages/supported-storages/databricks/)
- <img src="assets/icons/aws-redshift.svg" width="16" height="16" align="absmiddle" alt=""> [AWS Redshift](https://docs.owox.com/docs/storages/supported-storages/aws-redshift/)
- <img src="assets/icons/aws-athena.svg" width="16" height="16" align="absmiddle" alt=""> [AWS Athena](https://docs.owox.com/docs/storages/supported-storages/aws-athena/)
- <img src="assets/icons/duckdb.svg" width="16" height="16" align="absmiddle" alt=""> [DuckDB](https://docs.owox.com/docs/storages/supported-storages/duckdb/) (self-managed)
- <img src="assets/icons/owox.svg" width="16" height="16" align="absmiddle" alt=""> [OWOX Storage](https://docs.owox.com/docs/storages/supported-storages/owox-storage/) (OWOX Cloud)

**No data warehouse yet?** In OWOX Cloud, load into OWOX Storage: OWOX hosts it in the US or the EU, and it needs no cloud account, key or setup of your own. It works like any other Storage: Data Marts, SQL, joins and reports all run on it.

## Where people get the data

On top of the loaded tables, a Data Owner defines [Data Marts](https://docs.owox.com/docs/data-marts/). Reports then deliver each Data Mart to the tools your team already uses, by hand or on a schedule:

- <img src="assets/icons/google-sheets.svg" width="16" height="16" align="absmiddle" alt=""> [Google Sheets](https://docs.owox.com/docs/destinations/supported-destinations/google-sheets/)
- <img src="assets/icons/excel.svg" width="16" height="16" align="absmiddle" alt=""> [Microsoft Excel](https://docs.owox.com/docs/destinations/supported-destinations/microsoft-excel/)
- <img src="assets/icons/data-studio.svg" width="16" height="16" align="absmiddle" alt=""> [Data Studio](https://docs.owox.com/docs/destinations/supported-destinations/data-studio/)
- <img src="assets/icons/email.svg" width="16" height="16" align="absmiddle" alt=""> [Email](https://docs.owox.com/docs/destinations/supported-destinations/email/)
- <img src="assets/icons/slack.svg" width="16" height="16" align="absmiddle" alt=""> [Slack](https://docs.owox.com/docs/destinations/supported-destinations/slack/)
- <img src="assets/icons/microsoft-teams.svg" width="16" height="16" align="absmiddle" alt=""> [Microsoft Teams](https://docs.owox.com/docs/destinations/supported-destinations/microsoft-teams/)
- <img src="assets/icons/google-chat.svg" width="16" height="16" align="absmiddle" alt=""> [Google Chat](https://docs.owox.com/docs/destinations/supported-destinations/google-chat/)
- <img src="assets/icons/claude.svg" width="16" height="16" align="absmiddle" alt=""> Claude, <img src="assets/icons/chatgpt.svg" width="16" height="16" align="absmiddle" alt=""> ChatGPT, <img src="assets/icons/grok.svg" width="16" height="16" align="absmiddle" alt=""> Grok, <img src="assets/icons/microsoft-copilot.svg" width="16" height="16" align="absmiddle" alt=""> Microsoft Copilot and other AI assistants, through the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/)

## More than a table in your data warehouse

A connector gives you raw tables. Most sources here also have a data model in [OWOX/models](https://github.com/OWOX/models/tree/main/bundles/sources): what one row of each table is, which fields are keys and how the tables join. The model lets the same tables serve many reports:

- **Joins are defined, not guessed.** A Data Owner sets which Data Marts join and on which keys. A Bing page row joins its queries, a Cloudflare bot request joins the totals of its hour, and every report joins them the same way.
- **Sources combine.** Search, traffic, ads, CRM and payment data sit in one Storage and join through shared keys such as date, page or campaign, so one report can read across them.
- **An AI assistant reads what a person defined.** Connected through the MCP server, it asks for Data Marts and fields. It does not write SQL of its own: OWOX builds the query from the Data Marts and the joins a Data Owner set.

## Keys in one place

Keys for every source, Storage and Destination live in the project's [Credentials](https://docs.owox.com/docs/project/credentials/), not in a manifest or a chat:

- A key is saved once and used by every Data Mart that needs it. Its value is write-only: it can be replaced, never read back.
- A Credential belongs to the project, not to the person who saved it, so a Data Mart keeps running when that person leaves.
- Owners decide who may use or maintain each Credential. Disabling it stops every consumer at once.
- A custom connector's Credential sends its keys only to the hosts it holds.

## What it costs

- **Self-managed:** the [Community edition](https://docs.owox.com/docs/editions/self-managed-editions/) is free. It runs on your own infrastructure, and loading data with connectors is not metered. The platform is source-available (ELv2), the connectors are open source (MIT). Delivering reports to destinations needs a license key from an OWOX Cloud project and is billed to that project.
- **OWOX Cloud:** [sign up free](https://www.owox.com/app-signup?utm_source=github&utm_medium=referral&utm_campaign=community-connectors&utm_content=sign-up). A new project starts with free one-time runs; connector runs and report runs count against them. Current amounts are on [owox.com/pricing](https://www.owox.com/pricing?utm_source=github&utm_medium=referral&utm_campaign=community-connectors&utm_content=pricing#credits).

## Use a connector

To use a connector with the fewest steps, open its page in the table above and click **Add to OWOX Data Marts**. The button opens the Connector Builder in OWOX Cloud (app.owox.com) with the connector filled in. Click **Publish**. Then add the key in Credentials and create the Data Marts. For self-managed OWOX Data Marts, download the connector's `manifest.json` and use **Import JSON** in the Connector Builder.

Or let an AI assistant do it. An AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) does the whole setup: it creates the connector, tests it, publishes it, creates the Data Marts and schedules them. The one thing you do yourself is enter the key in the OWOX credential form, so it never passes through the chat. In ChatGPT you also run the test: it sends you a test link and reads the result you paste back.

1. Connect your assistant (<img src="assets/icons/claude.svg" width="16" height="16" align="absmiddle" alt=""> Claude, <img src="assets/icons/chatgpt.svg" width="16" height="16" align="absmiddle" alt=""> ChatGPT, <img src="assets/icons/grok.svg" width="16" height="16" align="absmiddle" alt=""> Grok, <img src="assets/icons/microsoft-copilot.svg" width="16" height="16" align="absmiddle" alt=""> Microsoft Copilot or another MCP client) to the OWOX MCP server. Your assistant's plan must allow MCP connectors: in Claude and ChatGPT that may be a paid plan.
2. Tell it what you need, for example:

   > Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/bing-webmaster-tools in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

3. Open the credential form the assistant sends you. Get the key as the connector's README describes and enter it there.
4. Confirm the publish when the assistant shows you sample rows. It then creates a Data Mart for each table you need, with a trigger so the data loads on a schedule.

Later changes work the same way: ask the assistant to add a field, a table or a filter, and it edits, tests and republishes the connector. [AGENTS.md](AGENTS.md) tells it how to do each step.

## No connector for your source?

Build a [custom connector](https://www.owox.com/features/custom-connectors) of your own in the [Connector Builder](https://docs.owox.com/docs/connectors/connector-builder/), without writing code. [Custom Connectors](https://docs.owox.com/docs/connectors/custom-connectors/) in the OWOX docs explains how one works.

Or let your assistant build one. Give it two links: how OWOX custom connectors work, and the documentation of the API you need. For example:

> Build an OWOX Data Marts custom connector for the <source name> API and set it up in my project through the OWOX MCP server. Read how custom connectors work at https://docs.owox.com/docs/connectors/custom-connectors/ and the manifest reference at https://docs.owox.com/docs/connectors/manifest-reference.llms.txt. The API documentation is at <link>. Before you write the manifest, check https://github.com/OWOX/owox-community-connectors for a connector to start from. Tell me which key to create and with which permissions, and have me enter it in the OWOX credential form. Test every table on live data and publish only after I confirm.

The assistant writes the manifest, tests it against the API and tells you what to do on your side. When the connector works, please add it here (see below): the next person who needs that source starts from your manifest.

## Change a connector to fit your needs

A manifest is a description of the API, so changing a connector means editing JSON: add a field the API returns, add a node for another endpoint, or change what a parameter defaults to. Your assistant can make the change and test it through the MCP server.

The [Connector Manifest Reference](https://docs.owox.com/docs/connectors/manifest-reference/) describes every key. For an AI assistant there is a [version written for models](https://docs.owox.com/docs/connectors/manifest-reference.llms.txt). Keys always go into parameters marked `SECRET`, and their values into a Credential, never into the manifest.

## Add or improve a connector

Pull requests are welcome: a new source, a missing field, a fix after an API change. If the source is already here, improve its connector rather than adding a second one; each change goes into the connector's `CHANGELOG.md` with the reason for it. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Every pull request is checked by `npm run validate` and reviewed by the maintainer before it is merged. Not on GitHub? [Propose a connector](https://github.com/OWOX/owox-community-connectors/issues/new?template=propose-connector.yml) in an issue.

## License

[MIT](LICENSE). By contributing, you agree that your contribution is licensed under the same terms. Service names and logos belong to their owners, are not covered by the MIT license and appear here only to name the services: see [assets/icons/NOTICE.md](assets/icons/NOTICE.md). Found a security problem, such as a connector that sends data where it should not? See [SECURITY.md](SECURITY.md).
