# AI Radar

A private, responsive, searchable site for the AI Radar intelligence feed. Notion is the source of truth; the browser never talks directly to Notion. The site shows the five most recently logged stories, a date-grouped archive of up to 500 entries, category filters, and source links. Labels such as **Reported** are preserved. It is a dashboard, not a replacement for the curated brief, its delivery schedule, or the full archive.

## Tests

Use Node.js 22 or later. No package installation or runtime dependencies are required.

```sh
npm test
```

The tests start the HTTP server and mock Notion. They verify access control, failure behavior, pagination, refresh, and rendering. They do not confirm access to the live database or hosting configuration.

## Configure the private site

1. In [Notion's integration setup](https://developers.notion.com/guides/connections-and-tokens/internal-connections), have a workspace owner create a dedicated internal Radar connection in the workspace that owns the database. Enable **Read content** only. Leave write, comment and user-data capabilities off. In the AI Radar database's **Connections** menu, add that connection to the Radar database only. Do not authorize a parent page or another database. Obtain the **data source ID** (different from the database page ID), and keep the integration token out of chat, GitHub, CI output and URLs.
2. In a hosting account approved for work use, create a service for the app. For [a Render Web Service](https://render.com/docs/web-services), connect GitHub with access to the **AI Radar repository only**. Select Node, the production branch, build command `npm test`, and start command `npm start`. Set `HOST=0.0.0.0`, use the host-provided `PORT`, and choose `/_health` as the health check. It is the only route that does not require credentials, and returns an empty response with no Radar content. TLS terminates at the hosting service; never expose the application over plain HTTP.
3. In the host's private runtime environment settings, set the following. Do not use client-exposed variable names or put credentials in GitHub even if the repo is private.

| Name | Value |
|---|---|
| `RADAR_USERNAME` | The username for the site; letters, digits, dots, hyphens or underscores |
| `RADAR_PASSWORD` | A unique, random URL-safe password, 32–256 characters. Generate and save it in a password manager, or generate it locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Never reuse an account password. |
| `NOTION_TOKEN` | The dedicated read-only Notion integration token, entered directly into the host's secret settings |
| `NOTION_DATA_SOURCE_ID` | The hyphenated data source UUID from Notion |
| `RADAR_NOTION_URL` | Optional HTTPS link to the archive |
| `RADAR_BRIEF_URL` | Optional HTTPS link to the existing curated brief |

4. Deploy and open the exact HTTPS URL in a private window. Cancel the login challenge and confirm no stories or data are visible; repeat on any other deployment/preview URLs. Then authenticate and verify that a known recent Notion story, status, and source match. Confirm a later ordinary sweep's new row appears after refresh without a GitHub push. Never use a public Pages deployment or remove the sign-in check to troubleshoot.

The application denies dashboard access without valid credentials, does not serve repository files or an unauthenticated data API, and prevents shared-cache storage. The server keeps a short, in-memory feed cache; new Notion changes are normally visible on refresh within 60 seconds. The credentials are required over HTTPS and the dashboard uses the browser's native username/password prompt. Close your private browser session to clear its login. For multi-user access, replace the shared credential with organization-managed identity before broadening access. Never publish the Notion database to make this work.

Routine news changes are made in Notion. Use GitHub PRs for code and design changes only.
