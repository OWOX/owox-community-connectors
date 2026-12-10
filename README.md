# OWOX Community Connectors

Custom connectors for [OWOX Data Marts](https://github.com/OWOX/owox-data-marts) that load data from HTTP APIs into your data warehouse. Each connector is one JSON manifest: there is no connector code to write, run or host. Take one as it is, or change it to fit your account, and load it on a schedule.

The connectors built into OWOX Data Marts live in [owox-data-marts](https://github.com/OWOX/owox-data-marts/tree/main/packages/connectors). This repository holds the ones built in the [Connector Builder](https://docs.owox.com/docs/connectors/connector-builder/) for sources that have no built-in connector. They are shared so the next person does not have to start from an empty manifest.

## Connectors

| Connector | What it loads | Data model |
|---|---|---|
| [Bing Webmaster Tools](connectors/bing-webmaster-tools/) | Clicks, impressions and positions of one site in Bing search: top queries, top pages and the queries of each page by week, site totals by day | [bundle](https://github.com/OWOX/models/tree/main/bundles/sources/bing-webmaster-tools) |
| [Cloudflare Analytics](connectors/cloudflare-analytics/) | Traffic of one Cloudflare zone: bot and AI crawler requests by page, daily and hourly totals, daily splits, security events, Workers and their redirects | [bundle](https://github.com/OWOX/models/tree/main/bundles/sources/cloudflare-analytics) |

Each connector folder holds `manifest.json` and a `README.md` with its version, last update, author, tables, the parameters to fill in and how to get the credentials.

## More than a table in your data warehouse

A connector gives you raw tables. In OWOX Data Marts, each source also has a data model in [OWOX/models](https://github.com/OWOX/models/tree/main/bundles/sources): what one row of each table is, which fields are keys and how the tables join. The model is what lets these tables work for more than one report:

- **Joins are defined, not guessed.** A Data Owner sets which Data Marts join and on which keys. A Bing page row joins its queries, a Cloudflare bot request joins the totals of its hour, and every report joins them the same way.
- **Sources combine.** Search, traffic, ads, CRM and payment data sit in one data warehouse and join through shared keys such as date, page or campaign, so one report can read across them.
- **People get the data where they work.** Business users read Data Marts in Google Sheets, Data Studio or an AI assistant. An assistant connected through the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) asks for Data Marts and fields. It does not write SQL of its own: OWOX builds the query from the Data Marts and the joins a person defined.

## What it costs

- **Self-managed:** the [Community edition](https://docs.owox.com/docs/editions/self-managed-editions/) is free. It runs on your own infrastructure, and loading data with connectors is not metered. The platform is source-available (ELv2), the connectors are open source (MIT). Delivering reports to destinations such as Google Sheets needs a license key from an OWOX Cloud project and is billed to that project.
- **OWOX Cloud:** [sign up free](https://www.owox.com/app-signup). A new project starts with free one-time runs; connector runs and report runs count against them. Current amounts are on [owox.com/pricing](https://www.owox.com/pricing#credits).

An OWOX Data Marts project connects to an AI assistant through the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/), so the assistant can set a connector up for you.

## Use a connector

### With an AI assistant (through the OWOX MCP server)

1. Connect your assistant (Claude, ChatGPT or another MCP client) to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/).
2. Give it the connector folder and say what you need, for example:

   > Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/bing-webmaster-tools in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

3. Enter the keys in the OWOX form the assistant opens. Never paste them into the chat.

[AGENTS.md](AGENTS.md) tells the assistant how to do the rest.

### By hand

1. Get the credentials as the connector's README describes.
2. In OWOX Data Marts, open **Connectors**, click **New connector** and switch to the **Code** tab.
3. Paste `manifest.json`. Click **Test**, open **Test settings**, pick a node, enter the parameter values and run the test on live data.
4. Click **Publish**.
5. Create a [connector-based Data Mart](https://docs.owox.com/docs/getting-started/setup-guide/connector-data-mart/) with the connector: pick a node, save the key in a [Credential](https://docs.owox.com/docs/project/credentials/), run it, and add a trigger so it loads on a schedule.

## Change a connector to fit your needs

A manifest is a description of the API, so changing a connector means editing JSON:

- add a field the API returns, or a node for another endpoint;
- change what a parameter defaults to.

The [Connector Manifest Reference](https://docs.owox.com/docs/connectors/manifest-reference/) describes every key. For an AI assistant there is a [version written for models](https://docs.owox.com/docs/connectors/manifest-reference.llms.txt). Keys and tokens always go into parameters marked `SECRET`, and their values into an OWOX [Credential](https://docs.owox.com/docs/project/credentials/), never into the manifest.

## Add or improve a connector

Pull requests are welcome: a new source, a missing field, a fix after an API change. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Every pull request is checked by `npm run validate` and reviewed by the maintainer before it is merged.

## License

[MIT](LICENSE). By contributing, you agree that your contribution is licensed under the same terms.
