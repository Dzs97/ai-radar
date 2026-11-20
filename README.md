# AI Radar

A private, responsive, searchable view of AI industry news. GitHub sign-in grants access only to the configured owner. The dashboard reads a bundled public-source news snapshot; it has no connection to Notion and does not use a separate site password. This is not a replacement for the existing brief or its schedule.

## Test and run

Use Node.js 22 or later. No runtime packages are required.

```sh
npm test
npm start
```

The tests cover feed validation, authentication, and rendering. Production OAuth and hosting must still be verified in a browser.

## Run the owner-only pilot

1. Register a dedicated [GitHub OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app). For the current pilot use homepage `https://ai-radar-1n3d.onrender.com` and callback URL `https://ai-radar-1n3d.onrender.com/auth/callback`. The application requests no repository or private GitHub scopes.
2. Use the approved [Render web service](https://render.com/docs/web-services), connected to this repository only. Select Node and the intended deployment branch. Set the build command to `npm test`, the start command to `npm start`, `HOST=0.0.0.0`, and the health check path to `/_health`. The host provides `PORT` and terminates TLS. The probe provides no story or configuration data.
3. Supply the GitHub app settings in Render's environment configuration. Never commit secrets or paste them into a chat or URL.

| Name | Value |
|---|---|
| `GITHUB_CLIENT_ID` | Client ID of the dedicated OAuth App |
| `GITHUB_CLIENT_SECRET` | Client secret from GitHub, entered directly in Render |
| `GITHUB_OWNER_ID` | Numeric, immutable GitHub ID of the account permitted to sign in |

4. Inspect the deployment and build tests. In a private browser window visit the HTTPS site and verify no stories appear without login. Sign in as the owner and verify a public headline, status, and source. Confirm non-owner accounts are denied before widening access. Do not disable the sign-in gate to troubleshoot.

## Refresh the feed

`radar-feed.json` is the only data artifact. Existing Radar sweeps continue independently. For a deployment refresh, replace this file with the newly curated public-source snapshot, run `npm test`, commit the data-only change to the selected branch, and deploy that revision. This works with a sleeping or restarted Render instance because the snapshot is in the release, not written to temporary runtime storage. Until the publishing connector and Render redeploy settings are configured and verified, file refreshes are not automatic.

The format is `{"version":1,"publishedAt":"2026-11-20T01:00:00Z","stories":[]}`. Include at least one story and at most 250, with each story carrying exactly:

- `title` — concise plain-text headline.
- `date` — publication day, `YYYY-MM-DD`.
- `source` — one verified public HTTPS article or announcement link; remove secret-bearing parameters.
- `category` — Funding, People, Deals, Models & tools, Policy, Markets, Compute, Hiring signal, Robotics, Security, or Startups.
- `status` — Announced, Reported, Proposed, Published, Preview, Completed, or Opening. Distinguish reports from confirmed events.
- `summary` — plain-text public-source facts, without internal commentary.

Order same-day stories by priority and update `publishedAt` only with a real snapshot refresh. The service rejects malformed snapshots, duplicate entries, unsupported fields, known workspace links, and unsafe URL forms. Validation does not authorize private data sharing: never add internal notes, recruiting or candidate records, workspace links, or credentials, even though the repository and site are private.
