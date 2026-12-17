# <img src="../../assets/icons/youtube-channel-data.svg" width="28" height="28" align="absmiddle" alt=""> YouTube Channel

| Version | Updated | Author |
|---|---|---|
| 1.1.0 | Dec 17, 2026 | Ruslan Obolonsky · [GitHub](https://github.com/obolonsky-owox) · [LinkedIn](https://www.linkedin.com/in/ruslan-obolonsky/); Ievgen Krasovytskyi · [GitHub](https://github.com/ikrasovytskyi) |

[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/youtube-channel-data/manifest.json)

The catalogue of one YouTube channel from the [YouTube Data API v3](https://developers.google.com/youtube/v3): the channel itself, every upload with its title, description, tags, category, duration, publish time, privacy, licence, made-for-kids flag and lifetime view, like and comment counts, the channel's playlists, and which video sits in which playlist. One Data Mart loads one channel. All four tables are snapshots: every run reads them again in full and updates rows by key.

Per-day numbers come from the companion [YouTube Channel Analytics](../youtube-channel-analytics/) connector, on the same credential. Its tables join `youtube_videos` on `video_id` and `youtube_channel` on `channel_id`.

## Tables

| Node | Table | Primary key | One row is |
|---|---|---|---|
| `channels` | `youtube_channel` | `channel_id` | the channel, as of the run |
| `videos` | `youtube_videos` | `video_id` | one upload, as of the run |
| `playlists` | `youtube_playlists` | `playlist_id` | one playlist of the channel, as of the run |
| `playlist_items` | `youtube_playlist_items` | `playlist_item_id` | one video placed in one playlist, as of the run |

`videos` is built from the channel's uploads playlist, which lists every upload. `playlist_items` is built from the list of the channel's playlists, so it joins `youtube_playlists` on `playlist_id` and `youtube_videos` on `video_id`.

## Parameters

| Parameter | What to enter |
|---|---|
| `ClientId` | Secret. The client ID of the OAuth client from [Get the credentials](#get-the-credentials). |
| `ClientSecret` | Secret. The client secret of the same OAuth client. |
| `RefreshToken` | Secret. The refresh token from [Get the credentials](#get-the-credentials). |
| `ChannelId` | The channel ID from YouTube Studio → **Settings** → **Channel** → **Advanced settings**. It starts with `UC` and has 24 characters. |
| `UploadsPlaylistId` | The channel ID with the leading `UC` replaced by `UU`: `UCabc…` becomes `UUabc…`. After the first run, `uploads_playlist_id` in `youtube_channel` shows it too. |

## Use this connector

Ask an AI assistant connected to the [OWOX MCP server](https://docs.owox.com/docs/getting-started/setup-guide/mcp/) to set it up. For example:

> Set up the custom connector from https://github.com/OWOX/owox-community-connectors/tree/main/connectors/youtube-channel-data in my OWOX Data Marts project. Read its README and AGENTS.md in the repository root first. Ask me which tables I need, have me enter the keys in the OWOX credential form, test it, and publish it only after I confirm.

The assistant creates the connector, tests it and creates the Data Marts. You only enter the key in the form it links to. Later, ask it to add a field or a table, or to load less: it changes, tests and republishes the connector. For what a change involves, see [Change a connector](../../README.md#change-a-connector-to-fit-your-needs).

## Get the credentials

The connector uses Google OAuth 2.0 with a refresh token: a client ID, a client secret and a refresh token with the scopes `youtube.readonly` and `yt-analytics.readonly`. This connector needs only the first scope. The second one lets the same three values serve the YouTube Channel Analytics connector too, so you do this once.

1. Open the [Google Cloud console](https://console.cloud.google.com/). Choose a project in the project picker at the top, or create one: **New project**, a name such as `OWOX Data Marts`, **Create**.
2. Go to **APIs & Services** → **Library**. Find **YouTube Data API v3** and click **Enable**. Do the same for **YouTube Analytics API**.
3. Open **Google Auth Platform** (in older consoles, **APIs & Services** → **OAuth consent screen**). If it asks, click **Get started** and enter an app name and a support email.
4. Choose the audience. **Internal** works when your Google account and the channel belong to one Google Workspace organization. Choose **External** in every other case, and always for a channel on a Brand Account.
5. A client in **Testing** gets refresh tokens that expire after 7 days. For External, open **Audience** and click **Publish app**, so the status reads **In production**.
6. Open **Clients** (in older consoles, **APIs & Services** → **Credentials**) and click **Create client**. Choose the application type **Web application**.
7. Under **Authorized redirect URIs**, add `https://developers.google.com/oauthplayground`. Click **Create**.
8. Copy the client ID and the client secret. Google shows the full secret only once, when it creates the client.
9. Open the [OAuth 2.0 Playground](https://developers.google.com/oauthplayground). Click the gear icon, tick **Use your own OAuth credentials**, and enter the client ID and the client secret. Without them, the Playground revokes the token after 24 hours.
10. In Step 1, type both scopes into the scope field, separated by a space: `https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly`. Click **Authorize APIs**.
11. Sign in with the Google account that owns the channel. A Manager added in YouTube Studio → Permissions gets an access error. If the channel is on a Brand Account, choose that channel when Google asks. Allow access. If Google warns that it has not verified the app, click **Advanced** and continue: the app is your own client.
12. In Step 2, click **Exchange authorization code for tokens** and copy the **Refresh token**.
13. Enter the client ID, the client secret and the refresh token in the OWOX credential form, never in a chat or in the manifest.

The connector exchanges the refresh token for a new access token on every run. The refresh token stays valid while the client is not in Testing, the account keeps access to the channel, and the token is used at least once in six months. Google also stops it when someone removes the app's access in the Google account. To renew it, repeat steps 9–12 and update the Credential. Both YouTube connectors stop until you do.

Google's documentation: [Using OAuth 2.0 to access Google APIs](https://developers.google.com/identity/protocols/oauth2), [Manage OAuth clients](https://support.google.com/cloud/answer/15549257) and the [YouTube Data API](https://developers.google.com/youtube/v3).

## Data model

[YouTube in OWOX/models](https://github.com/OWOX/models/blob/main/bundles/sources/youtube/index.md#explore-this-model): what each table of both YouTube connectors means and how they join. Every table but `playlist_items` joins `youtube_channel` on `channel_id`. `playlist_items` joins `youtube_playlists` on `playlist_id` and `youtube_videos` on `video_id`; a video of another channel in a playlist has no row in `youtube_videos`.

## Limits

- The counters are lifetime totals as of the run. Each run overwrites them, so the tables keep no history. For per-day numbers, use YouTube Channel Analytics.
- `subscriber_count` is rounded by YouTube to three significant figures above 1,000.
- `like_count` is empty when the likes are hidden. `comment_count` is empty when comments are off.
- No field says whether a video is a Short. A `duration` under `PT1M` usually is one.
- `tags` and `topic_categories` are JSON array strings.
- `favorite_count` is always 0: YouTube retired favourites in 2015 and keeps returning the field ([videos](https://developers.google.com/youtube/v3/docs/videos)).
- `playlists` includes private and unlisted playlists, because the connector asks as the channel owner ([playlists.list](https://developers.google.com/youtube/v3/docs/playlists/list)). A playlist can hold other channels' videos: `video_owner_channel_id` tells them apart, and such videos have no row in `youtube_videos`.
- Every request counts against the daily API quota of your Google Cloud project. `videos` sends one request per 50 uploads to read the playlist, then one per upload: 3,000 uploads take about 50 minutes, and about 9,800 use up the default quota of 10,000 units a day. `playlists` sends one request per 50 playlists, and `playlist_items` one per 50 videos of each playlist. The connector sends at most 60 requests a minute and retries a request that fails with 429 or a 5xx code up to 5 times.

## Changelog

What changed in each version and why: [CHANGELOG.md](CHANGELOG.md).
