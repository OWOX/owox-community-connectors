# <img src="../../assets/icons/source-name.svg" width="28" height="28" alt=""> Source Name

| Version | Updated | Author |
|---|---|---|
| 1.0.0 | Jan 1, 2027 | Your Name · [GitHub](https://github.com/your-login) · [LinkedIn](https://www.linkedin.com/in/your-profile/) |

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

## Get the credentials

1. Sign in to … and open ….
2. Create … with these permissions: ….
3. Copy …. It is shown once / it expires after …; to renew it, ….
4. Enter it in the OWOX credential form, never in a chat or in the manifest.

Provider's documentation: [link](https://example.com/docs).

If the API needs no key, replace the steps above with one line: The API is public and needs no key.

## Data model

[Source Name in OWOX/models](https://github.com/OWOX/models/tree/main/bundles/sources/source-name): what each table means and how the tables join. Delete this section if the source has no bundle yet.

## Limits

- What the API does not return.
- Quotas and how the connector stays under them.
- Anything that can count a row twice.

## Changelog

- 1.0.0 · Jan 1, 2027 · First version.
