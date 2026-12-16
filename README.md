# Websites and staff dashboard

Three public websites and one private staff dashboard in one repository.

- **Public websites** (joywo.org and two more): read-only. They contain **no editing code and no login**, so nobody can change them from the website.
- **Staff dashboard** (e.g. `admin.joywo.org`): the only way in. Staff log in, edit content, check it on a private staging copy, publish it to the live sites, and handle form entries.

```
cmc/
├─ core/          ← shared by everything: database model, form checks
├─ base/          ← shared by the 3 websites: design, pages, components, forms
├─ joywo/         ← joywo.org: content, photos, logo, colours, How to join page
├─ site-2/        ← starter website (rename and fill in)
├─ site-3/        ← starter website (rename and fill in)
└─ dashboard/     ← staff dashboard: login, websites, publish, inbox
```

## How editing works

1. A staff member goes to the **dashboard** and logs in (Google, or the admin password).
2. On a website's card they click **Edit content**. This opens the editor on that site's **private staging copy** (it needs its own Google sign-in, and the staging site is password-protected by the host).
3. Edits are saved to the `staging` branch on GitHub, and the staging copy updates within minutes. **Preview staging** shows the result.
4. A **publisher** clicks **Publish to live** on the dashboard. The live websites rebuild with the changes.

The live websites are built **without** the editor. Their `/editor`, login and inbox addresses don't exist.

| Role | Can do |
|---|---|
| Editor (`NUXT_DASHBOARD_EDITORS`) | Log in, edit content on staging, read and update the inbox |
| Publisher (`NUXT_DASHBOARD_PUBLISHERS`) | Everything an editor can, plus **Publish to live** |

## Run on your computer

```bash
npm install
npm run dev
```

That one command starts both:

| Address | What it is |
|---|---|
| **http://localhost:4000** | The staff dashboard. Log in with username **admin**, password **admin** |
| **http://localhost:3000** | The JoyWo website, with the editor button in the bottom-left corner |

On the dashboard, **Edit content**, **Preview staging** and **View live** open your local copy. Edits save straight into `joywo/content/`. Stop both with Ctrl+C.

The **admin / admin** login only exists on your computer. A deployed dashboard refuses it: there, staff use Google sign-in, or the administrator logs in with `NUXT_DASHBOARD_USERNAME` and `NUXT_DASHBOARD_PASSWORD` from its settings.

| Other commands | |
|---|---|
| `npm run dev -- site-2` | Dashboard + site-2 (localhost:3002) instead of JoyWo |
| `npm run dev:joywo` | JoyWo only, as visitors see it (no editor) |
| `npm run dev:dashboard` | Dashboard only |

Form entries need a database: copy `.env.example` to `joywo/.env` and `dashboard/.env.example` to `dashboard/.env`, then set `NUXT_MONGODB_URI` in both.

## Going live

### Deployments

Build everything from the **repository root**, on a Node.js host that redeploys when GitHub changes (Render, Railway, or your own server).

| Deployment | Branch | Build command | Start command | Key settings |
|---|---|---|---|---|
| **joywo.org** (live) | `main` | `npm ci && npm run build:joywo` | `node joywo/.output/server/index.mjs` | `NUXT_PUBLIC_SITE_URL`, `NUXT_MONGODB_URI` |
| **staging.joywo.org** (private) | `staging` | `npm ci && npm run build:joywo` | `node joywo/.output/server/index.mjs` | same, plus `ENABLE_EDITOR=true`, `NUXT_PUBLIC_IS_STAGING=true` and the Studio settings; turn on the host's password protection |
| **admin.joywo.org** (dashboard) | `main` | `npm ci && npm run build:dashboard` | `node dashboard/.output/server/index.mjs` | everything in `dashboard/.env.example` |

Repeat the first two rows for each other website (`site-2`, `site-3`). The settings for each are in `.env.example` (websites) and `dashboard/.env.example` (dashboard).

### Google sign-in
Create one Google OAuth client (Google Cloud Console → Credentials → OAuth client, type Web application) and add these redirect URIs:
- Dashboard: `https://admin.joywo.org/auth/google`
- Editor on each staging site: `https://staging.joywo.org/__nuxt_studio/auth/google`

### GitHub token
Create one fine-grained token for `victorkbuzes/cmc` with **Contents: Read and write**. Use it as `NUXT_GITHUB_TOKEN` on the dashboard (to show and publish changes) and `NUXT_STUDIO_GIT_GITHUB_TOKEN` on the staging sites (to save edits). Visitors' browsers never see it.

## Set up site-2 and site-3 as real websites

1. Rename the folder (e.g. `site-2` → `flama`), and update `package.json` scripts, `studio.repository.rootDir` in its `nuxt.config.ts`, and its entry in `dashboard/sites.default.json`.
2. In its `nuxt.config.ts`, set `siteKey` and `siteUrl`.
3. In `app/app.config.ts`, set the name, logo, colours, menu, main button and contact topics.
4. Replace the placeholder logo and photos in `public/<site>/`.
5. Fill in the content through the editor, and delete the example programme and news item.

## Where content lives (per site)

| What | File(s) |
|---|---|
| Homepage text, headline numbers, contact details, social links | `content/settings.yml` |
| Programme pages (`published: false` hides one) | `content/programmes/*.yml` |
| News and events | `content/news/YYYY-MM-DD-title.md` |
| Video stories | `content/stories/*.yml` |
| About, Privacy | `content/pages/*.md` |
| Photos | `public/<site>/` |

## JoyWo: still to confirm before launch
- Member count: `joywo/content/settings.yml` says **300,000+** (Energy Ministry brief, March 2026); the old site said 250,000.
- Water Access programme figures (hidden until confirmed).
- Counties for Mary Maclus, Rua Kiboni, Dina Maritim, Beatrice Naliaka and Francis and Tecla Tuei.
- Summaries for the 8 hidden member stories.
- Real logo, favicon and patron photo in `joywo/public/joywo/` (the logo and favicon are placeholders).
- Facebook and Instagram links, and the privacy policy wording.
