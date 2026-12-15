# <img src="../../assets/icons/fibery.svg" width="28" height="28" align="absmiddle" alt=""> Fibery

| Version | Updated | Author |
|---|---|---|
| 1.0.1 | Dec 15, 2026 | Ievgen Krasovytskyi · [LinkedIn](https://www.linkedin.com/in/krasovytskyi/) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/fibery/manifest.json)

Users, databases and entities of one Fibery workspace from the [Fibery commands API](https://developers.fibery.com/guides/http-api/overview.md). One connector serves one workspace: its address is the connector's host. `users` and `databases` read everything on every run and update rows by key. `entities` loads one database per Data Mart: the entities created or changed in the run's date window, by Fibery's last-modified time.

Every workspace has its own databases and fields, so `entities` loads the fields every database has (id, public id, title, dates, author). For more fields of one database, ask your assistant to add them to that node (see [Use this connector](#use-this-connector)); the `databases` node lists each field's full name.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `users` | `fibery_users` | `id` | one user of the workspace, active or not |
| `databases` | `fibery_databases` | `id` | one database users work with, with its fields as JSON; Fibery's own system types are left out |
| `entities` | `fibery_entities` | `id` | one entity of the database in `DatabaseName`, created or changed in the window |

`entities.created_by_id` joins `users.id`. `entities.database` holds the `DatabaseName` value, so the entities of several databases can share one table.

## Parameters

| Parameter | What to enter |
|---|---|
| `ApiToken` | Secret. The API token from [Get the credentials](#get-the-credentials). |
| `DatabaseName` | For `entities` only. The database's full name, `Space/Database`, such as `Marketing/Task`: the `name` column of the `databases` node. |
| `TitleField` | For `entities` only. The full name of the database's title field, usually `Space/Name`, such as `Marketing/Name`: find it in the `fields` column of the database's row in `databases`. |

The connector's host is `example.fibery.io`. Before creating the connector, the assistant replaces it with your workspace address, such as `yourcompany.fibery.io`: the address you open Fibery at, which is also the host of the API ([Fibery API overview](https://developers.fibery.com/guides/http-api/overview.md)).

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/fibery in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses a Fibery API token.

1. Sign in to your Fibery workspace as a user who can see the databases you want to load.
2. Open the workspace menu and go to the **API Tokens** page. Generate a token there.
3. Copy the token. It has no scopes: it reads and changes whatever the user who created it can ([Fibery authentication](https://developers.fibery.com/guides/getting-started/authentication.md)). The connector only reads. To limit what it can see, create the token as a user with access to only the databases you need.
4. Enter it in the OWOX credential form, never in a chat or in the manifest.

Fibery allows 3 tokens per user. The documentation does not say that a token expires. To stop one, delete it on the **API Tokens** page; enter a new token in the Credential first.

Fibery's documentation: [Authentication](https://developers.fibery.com/guides/getting-started/authentication.md) and [HTTP API overview](https://developers.fibery.com/guides/http-api/overview.md).

## Limits

- Fibery allows 3 requests a second per token and 7 a second per workspace, and answers HTTP 429 above that ([request limits](https://developers.fibery.com/guides/getting-started/authentication.md#request-limits)). The connector sends at most 3 a second and, on a 429, waits as long as the `Retry-After` header says. Other tools using the same workspace share the workspace limit.
- `entities` sees changes, not deletions. An entity deleted in Fibery stays in the table from earlier runs.
- A token sees only what its user can read. A database the user cannot open returns nothing.
- `databases.fields` is JSON: `fibery/name`, `fibery/type` and `fibery/meta` of each field. Flatten it in SQL to list a database's fields.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
