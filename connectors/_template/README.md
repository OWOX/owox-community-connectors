# <img src="../../assets/icons/source-name.svg" width="28" height="28" align="absmiddle" alt=""> Source Name

| Version | Updated | Author |
|---|---|---|
| 1.0.0 | Jan 1, 2027 | Your Name · [GitHub](https://github.com/your-login) · [LinkedIn](https://www.linkedin.com/in/your-profile/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/source-name/manifest.json)

One paragraph: what the connector loads, from which API, for how many accounts or sites per Data Mart, and how a run loads data (by date window, a full refresh, or a fixed window the API returns).

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `node_name` | `source_node_name` | `date`, `id` | one … per day |

## Parameters

| Parameter | What to enter |
|---|---|
| `ApiKey` | Secret. The API key from [Get the credentials](#get-the-credentials). |
| `AccountId` | Where to find it in the provider's interface. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/source-name in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

1. Sign in to … and open ….
2. Create … with these permissions: ….
3. Copy …. It is shown once / it expires after …; to renew it, ….
4. Enter it in the OWOX credential form, never in a chat or in the manifest.

Provider's documentation: [link](https://example.com/docs).

If the API needs no key, replace the steps above with one line: The API is public and needs no key.

## Data model

[Source Name in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/source-name/index.md#explore-this-model): what each table means and how the tables join. Delete this section if the source has no bundle yet.

## Limits

- What the API does not return.
- Quotas and how the connector stays under them.
- Anything that can count a row twice.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
