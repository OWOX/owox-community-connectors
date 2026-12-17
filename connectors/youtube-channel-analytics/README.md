# <img src="../../assets/icons/youtube-channel-analytics.svg" width="28" height="28" align="absmiddle" alt=""> YouTube Channel Analytics

| Version | Updated | Author |
|---|---|---|
| 1.1.0 | Dec 17, 2026 | Ruslan Obolonsky · [GitHub](https://github.com/obolonsky-owox) · [LinkedIn](https://www.linkedin.com/in/ruslan-obolonsky/); Ievgen Krasovytskyi · [GitHub](https://github.com/ikrasovytskyi) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/youtube-channel-analytics/manifest.json)

Daily reach of one YouTube channel from the [YouTube Analytics API v2](https://developers.google.com/youtube/analytics): views, watch time and engagement for the whole channel and per video, views by traffic source for the channel and per video, views per country and per device, the audience by age and gender, the YouTube search terms that led viewers to the channel, the external sites and apps its views came from, Google Search included, and the estimated revenue of a channel in the YouTube Partner Program. One Data Mart loads one channel. Runs load by date window and stop 3 days before today, so only settled days land. Rows are updated by key.

`video_id` joins the `youtube_videos` table of the companion [YouTube Channel](../youtube-channel-data/) connector, which loads titles, durations and lifetime counters. Both connectors use the same credential.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `channel_daily` | `youtube_channel_daily` | `channel_id`, `day` | the whole channel on one day |
| `video_daily` | `youtube_video_daily` | `channel_id`, `day`, `video_id` | one video on one day |
| `traffic_sources_daily` | `youtube_traffic_sources_daily` | `channel_id`, `day`, `traffic_source_type` | one traffic source type of the channel on one day |
| `video_traffic_sources_daily` | `youtube_video_traffic_sources_daily` | `channel_id`, `day`, `video_id`, `traffic_source_type` | one traffic source type of one video on one day |
| `search_terms_daily` | `youtube_search_terms_daily` | `channel_id`, `day`, `search_term` | one YouTube search term on one day |
| `geography_daily` | `youtube_geography_daily` | `channel_id`, `day`, `country` | one viewer country on one day |
| `devices_daily` | `youtube_devices_daily` | `channel_id`, `day`, `device_type`, `operating_system` | one device type and operating system on one day |
| `demographics_daily` | `youtube_demographics_daily` | `channel_id`, `day`, `age_group`, `gender` | one age group and gender on one day, as a share of the day's logged-in viewers |
| `revenue_daily` | `youtube_revenue_daily` | `channel_id`, `day` | the channel's estimated revenue on one day (Partner Program channels only) |
| `embed_sites_daily` | `youtube_embed_sites_daily` | `channel_id`, `day`, `embed_site` | views that came from a link on one external site or app on one day (YouTube's `EXT_URL` traffic): `Google Search`, a domain such as `example.com`, or an app id. Despite the name, not plays of embedded videos |

`day` is a day in Pacific Time, as YouTube Analytics reports it. `channel_daily` is the reference series: the other tables can be checked against it.

## Parameters

| Parameter | What to enter |
|---|---|
| `ClientId` | Secret. The client ID of the OAuth client from [Get the credentials](#get-the-credentials). |
| `ClientSecret` | Secret. The client secret of the same OAuth client. |
| `RefreshToken` | Secret. The refresh token from [Get the credentials](#get-the-credentials). |
| `ChannelId` | The channel ID from YouTube Studio → **Settings** → **Channel** → **Advanced settings**. It starts with `UC` and has 24 characters. Every row carries it as `channel_id`. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/youtube-channel-analytics in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses Google OAuth 2.0 with a refresh token: a client ID, a client secret and a refresh token with the scopes `youtube.readonly` and `yt-analytics.readonly`. `revenue_daily` also needs `yt-analytics-monetary.readonly`: add it in step 10 only if the channel is in the YouTube Partner Program and you want its revenue. The same three values serve both YouTube connectors, so you do this once.

1. Open the [Google Cloud console](https://console.cloud.google.com/). Choose a project in the project picker at the top, or create one: **New project**, a name such as `OWOX Data Marts`, **Create**.
2. Go to **APIs & Services** → **Library**. Find **YouTube Data API v3** and click **Enable**. Do the same for **YouTube Analytics API**.
3. Open **Google Auth Platform** (in older consoles, **APIs & Services** → **OAuth consent screen**). If it asks, click **Get started** and enter an app name and a support email.
4. Choose the audience. **Internal** works when your Google account and the channel belong to one Google Workspace organization. Choose **External** in every other case, and always for a channel on a Brand Account.
5. A client in **Testing** gets refresh tokens that expire after 7 days. For External, open **Audience** and click **Publish app**, so the status reads **In production**.
6. Open **Clients** (in older consoles, **APIs & Services** → **Credentials**) and click **Create client**. Choose the application type **Web application**.
7. Under **Authorized redirect URIs**, add `https://developers.google.com/oauthplayground`. Click **Create**.
8. Copy the client ID and the client secret. Google shows the full secret only once, when it creates the client.
9. Open the [OAuth 2.0 Playground](https://developers.google.com/oauthplayground). Click the gear icon, tick **Use your own OAuth credentials**, and enter the client ID and the client secret. Without them, the Playground revokes the token after 24 hours.
10. In Step 1, type both scopes into the scope field, separated by a space: `https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly`. For `revenue_daily`, add a third: `https://www.googleapis.com/auth/yt-analytics-monetary.readonly`. Click **Authorize APIs**.
11. Sign in with the Google account that owns the channel. A Manager added in YouTube Studio → Permissions gets an access error. If the channel is on a Brand Account, choose that channel when Google asks. Allow access. If Google warns that it has not verified the app, click **Advanced** and continue: the app is your own client.
12. In Step 2, click **Exchange authorization code for tokens** and copy the **Refresh token**.
13. Enter the client ID, the client secret and the refresh token in the OWOX credential form, never in a chat or in the manifest.

The connector exchanges the refresh token for a new access token on every run, with every scope the token was granted. Since version 1.1.0 it no longer asks for one fixed scope, so a token issued for an earlier version keeps working for every table but `revenue_daily`. To add revenue to an existing setup, repeat steps 9–12 with the third scope and update the Credential. The refresh token stays valid while the client is not in Testing, the account keeps access to the channel, and the token is used at least once in six months. Google also stops it when someone removes the app's access in the Google account. To renew it, repeat steps 9–12 and update the Credential. Both YouTube connectors stop until you do.

Google's documentation: [Using OAuth 2.0 to access Google APIs](https://developers.google.com/identity/protocols/oauth2), [the YouTube Analytics scopes](https://developers.google.com/youtube/analytics/reference/reports/query), [Manage OAuth clients](https://support.google.com/cloud/answer/15549257) and the [YouTube Analytics API](https://developers.google.com/youtube/analytics).

## Data model

[YouTube in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/youtube/index.md#explore-this-model): what each table of both YouTube connectors means and how they join. Every table but `channel_daily` joins it on `channel_id` and `day`: `channel_daily` is the day's total the other tables split. `video_daily` and `video_traffic_sources_daily` join `youtube_videos` of the [YouTube Channel](../youtube-channel-data/) connector on `video_id`.

## Limits

- Runs stop 3 days before today, so only settled days land and the last 3 days appear later.
- Days are in Pacific Time. They do not line up with sources that report in UTC or in your own time zone.
- `video_daily` holds the day's 200 most-viewed videos, YouTube's cap. A channel with more than 200 viewed videos on a day is incomplete there, and its sums are lower than `channel_daily`.
- `video_traffic_sources_daily` covers only the channel's 200 most-viewed videos of all time. The connector asks once per video, so it stops at 200 videos. A video outside that list is counted in `traffic_sources_daily` and `video_daily`, not here.
- `search_terms_daily` and `embed_sites_daily` hold the day's top 25 terms and sites, YouTube's limit. Their sums can be lower than the `YT_SEARCH` and `EXT_URL` rows of `traffic_sources_daily`.
- `geography_daily` and `demographics_daily` send one request per day: YouTube does not combine `country`, `ageGroup` or `gender` with `day` ([channel reports](https://developers.google.com/youtube/analytics/channel_reports)). The day is stamped from the request window.
- `viewer_percentage` in `demographics_daily` is the share of the day's logged-in viewers ([metrics](https://developers.google.com/youtube/analytics/metrics)), not of all views or of watch time. Weight it by `channel_daily.views` to aggregate over weeks.
- `revenue_daily` needs a channel in the YouTube Partner Program and the `yt-analytics-monetary.readonly` scope; otherwise YouTube answers `403 Forbidden` ([channel reports](https://developers.google.com/youtube/analytics/channel_reports)). Amounts are in USD, the default currency of these metrics ([reports.query](https://developers.google.com/youtube/analytics/reference/reports/query)).
- `likes` is net: likes added minus likes removed. A day can be negative. `dislikes` counts only dislikes added.
- `embed_sites_daily` counts views from links on other sites, not plays of videos embedded there. YouTube reports embedded plays only as a total (`NO_LINK_EMBEDDED` in `traffic_sources_daily`), with no breakdown by site.
- In `embed_sites_daily`, `Google Search` is reach from Google. Links from your own site are views on your site, not new reach.
- Every request counts against the daily API quota of your Google Cloud project. `video_daily`, `geography_daily`, `demographics_daily`, `search_terms_daily` and `embed_sites_daily` send one request per day of the window. `video_traffic_sources_daily` sends one per video, up to 200. The connector sends at most 60 requests a minute and retries a request that fails with 429 or a 5xx code up to 5 times.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
