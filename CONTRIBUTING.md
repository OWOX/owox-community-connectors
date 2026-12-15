# Contributing

Thank you for sharing a connector. This file says what a connector folder must hold and how a pull request gets merged. AI agents: read [AGENTS.md](AGENTS.md) as well.

## What belongs here

A custom connector for OWOX Data Marts that:

- loads data from an HTTP API that has no [built-in OWOX connector](https://github.com/OWOX/owox-data-marts/tree/main/packages/connectors), or covers what the built-in one does not;
- is a declarative manifest that the [Connector Builder](https://docs.owox.com/docs/connectors/connector-builder/) accepts;
- has run on live data in OWOX Data Marts. An AI agent that cannot run it asks its user to, and the pull request names the nodes tested.

Search before you start: the folders in `connectors/`, the open pull requests and the built-in connectors. If this repository already has a connector to the same API, improve that one instead of adding a second: a new node, field or parameter is a new version of the existing connector.

A connector that needs code, such as an XML API or one that signs each request, belongs in owox-data-marts instead: see [Creating a Connector](https://github.com/OWOX/owox-data-marts/blob/main/packages/connectors/CREATING_CONNECTOR.md).

## Folder layout

```
connectors/<slug>/
  manifest.json   the connector, exported from the Connector Builder or written by hand
  README.md       made from connectors/_template/README.md
  CHANGELOG.md    made from connectors/_template/CHANGELOG.md
assets/icons/<slug>.svg   the source's logo, square, SVG without scripts
```

- `<slug>` is the source name in lower case with hyphens, such as `bing-webmaster-tools`.
- The manifest `name` is the same words in PascalCase, such as `BingWebmasterTools`: lower-cased word by word, it gives the folder name back.
- Add the source's logo as `assets/icons/<slug>.svg` and show it before the source's name in the root table and in the title of the connector's README. Give each icon `align="absmiddle"`, so it sits on the middle of the text line. Give every icon `align="absmiddle"`, so it sits on the middle of the text line. Reuse an icon that is already in `assets/icons/` when the service has one.
- Add the connector to the **Connectors** table in the root [README.md](README.md). Put `—` in the **Data model** column when the source has no bundle in OWOX/models yet.

## The manifest

Write it with the [Connector Manifest Reference](https://docs.owox.com/docs/connectors/manifest-reference/), or export it from the Connector Builder with **Export JSON**.

1. `version` is always `"1.0"`: it is the manifest format, not the connector's version.
2. Set `title`, `description` and `docUrl`. `docUrl` links to the API's own documentation.
3. `baseUrl` and every authentication URL use HTTPS and belong to the API's provider.
4. Every key, token or password is a parameter with `"attributes": ["SECRET"]` and no `default`. The authentication block refers to it as `{{ parameters.<Name> }}`. The validator treats a parameter as a key when the authentication block or a credential-like header (`Authorization`, `X-Api-Key`…) uses it, or its name looks like one: `ApiKey`, `AccessKey`, `Token`, `Secret`, `Password`. Name a parameter that is not a key so it does not look like one (`SortField`, not `SortKey`).
5. Remove everything specific to you or your client: account IDs, zone IDs, site addresses, customer names. A parameter default may hold only a value that suits everyone; in examples use `example.com`.
6. Give every node an `overview`, and every field whose meaning is not obvious from its name a `description`.
7. Give every node `uniqueKeys` that are among its fields: OWOX does not publish a node without them. Two nodes never write to the same `destinationName`.
8. A node `path` starts with one `/` and stays under `baseUrl`.
9. A dated node has `incremental` with a `strategy`. Its `request` block, which sends the date window as query parameters or body fields, is optional: leave it out when `{{ dateWindow.start }}` and `{{ dateWindow.end }}` already put the dates into the `path` or the body. Never send a parameter the API does not document.
10. If the data of a past day can still change, such as late events, approvals or reversals, add a `ReimportLookbackWindow` parameter (`requiredType` `number`) whose default covers that period: each run reloads that many days. Without it the engine reloads 2 days. List it in `## Parameters` and say in `## Limits` how many days a run reloads.
11. `manifestUrl` is the raw `main` URL of the connector's own `manifest.json`, the same as in the button: `https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/<slug>/manifest.json`. It is the address of the newest version of the manifest.

**A client's connector needs the client's consent.** Parameters, filters and field choices can reveal how a business is set up. Publish a connector built for a client only after they agree, and only after you have removed their values.

## The README

Copy [`connectors/_template/README.md`](connectors/_template/README.md) and fill it in. The validator checks the parts in bold below.

1. **Title**: `# `, the logo as `<img src="../../assets/icons/<slug>.svg" width="28" height="28" align="absmiddle" alt="">`, then the manifest `title`.
2. **Metadata table**, right under the title:

   | Version | Updated | Author |
   |---|---|---|
   | 1.0.0 | Dec 10, 2026 | Your Name · [GitHub](https://github.com/your-login) · [LinkedIn](https://www.linkedin.com/in/your-profile/) |

   - **Version** follows the rules in [Versions](#versions).
   - **Updated** is the date of the last change, written as `Mon D, YYYY`.
   - **Author** has a name and at least one profile link: GitHub, LinkedIn or both. When several people have worked on the connector, separate them with `;`.
3. **The button**, right under the metadata table, with only the slug changed:

   ```markdown
   [![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/<slug>/manifest.json)
   ```

4. **`## Tables`**: one row per node, with the node name in backticks, the table name, the primary key and what one row is.
5. **`## Parameters`**: every parameter of the manifest, what to enter and where to find it.
6. **`## Use this connector`**: the prompt from the template with the link to this connector's folder, and how to ask an assistant for a change later. Keep the template's wording; only the link changes.
7. **`## Get the credentials`**: step by step, for a person who has never opened the provider's settings:
   - where in the provider's interface the key or token is created;
   - which permissions or scopes it needs, and no more than that;
   - how long it lives, and how to renew it;
   - a link to the provider's documentation.

   If the API needs no key, keep the heading and write one line: `The API is public and needs no key.`
8. **`## Changelog`**: one line that links to [`CHANGELOG.md`](connectors/_template/CHANGELOG.md).
9. Links to `www.owox.com` carry `?utm_source=github&utm_medium=referral&utm_campaign=community-connectors`, so visits from this repository can be counted. Links to `docs.owox.com` need none.
10. Optional: `## Data model` (a link to the source's bundle in [OWOX/models](https://github.com/OWOX/models/tree/main/bundles/sources), when there is one) and `## Limits` (what the API does not give, quotas, things that can double-count).

Every claim in `## Get the credentials` and `## Limits`, such as a menu path, a permission, a quota or a cost, comes from the provider's documentation and links to the page that says it. Leave out what the documentation does not say and you have not seen yourself.

## Versions

A connector's version has three parts, `MAJOR.MINOR.PATCH`. Change it in the README metadata table and, in the same pull request, add an entry on top of the connector's `CHANGELOG.md`:

```
## 1.1.0 · Jan 5, 2027 · Your Name

- **Changed:** added the `campaign_id` field to `node_name`.
- **Why:** reports need to join this table to campaign costs.
```

**Changed** says what a Data Mart will see differently. **Why** says the reason: an API change, a field a report needs, a bug. Every entry but the first needs both. The validator checks the format and that the newest entry matches the README.

| Change | Raise | Why |
|---|---|---|
| A node, a field or a table removed or renamed; a primary key or a field type changed | MAJOR | Data Marts built on the old version break or load differently |
| A node, a field or a parameter added | MINOR | Existing Data Marts keep working |
| Descriptions, retries, rate limits | PATCH | Nothing a Data Mart reads changes |

A change to the README alone needs no new version.

## Check your work

```
npm ci
npm run validate
```

The validator parses each manifest with the OWOX connector engine and checks the rules above: secrets, defaults, hosts, keys, the README sections, the version and the date. In a pull request it also checks that a changed connector has a higher version than on `main`. CI runs the same command with the validator from `main`, not the one in the pull request. A pull request from outside OWOX that changes `.github/`, `scripts/`, the package files, `AGENTS.md`, `CONTRIBUTING.md`, `LICENSE` or `SECURITY.md` fails CI: propose such a change in an issue. The maintainer reads every changed line before merging, including the workflow.

The validator does not call the API: run every node on live data in OWOX before you open the pull request. The install is large, and the audit warnings come from the engine's dependencies; they do not affect the validator.

## Pull requests

1. One connector per pull request.
2. Fill in the pull request template: which nodes you tested on live data, and with which plan or account type of the provider. Keep the checklist items word for word. Tick only what is true; leave an item unticked and say why when it is not true or does not apply.
3. The maintainer reviews every pull request. Expect questions about hosts, permissions and anything that looks specific to one account.
4. By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
