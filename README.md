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
3. Edits are saved to that site's own branch on GitLab (`staging-joywo`, `staging-site-2`, …), and only that site's staging copy updates within minutes. **Preview staging** shows the result.
4. A **publisher** clicks **Publish to live** on that site's card. Only that website is rebuilt and goes live; the other sites and their unfinished edits are untouched.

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

The code lives on **GitLab** and runs as **Docker containers on your own server**. Each website is edited, published and deployed **on its own**, and GitLab only rebuilds what changed:

| What happened | What GitLab rebuilds and redeploys |
|---|---|
| JoyWo's editor saved (branch `staging-joywo`) | JoyWo's staging copy only |
| **Publish to live** on JoyWo's card (merge `staging-joywo` → `main`) | JoyWo's live site only |
| A developer changed shared code (`base/`, `core/`) on `main` | All live sites, then every staging copy |
| A developer changed `dashboard/` on `main` | The dashboard only |

Every app is **checked before it's built**. If a check fails, that app isn't deployed and the running version stays live:

| Check | What it catches |
|---|---|
| Type check | Mistakes in the code (wrong names, missing values) |
| Build | Anything that stops the site from building |
| Smoke test | Starts the site and tests it like a visitor: every page in the sitemap loads, unknown pages are "not found", the live build has no editor, the Join and Contact forms reject bad input, the dashboard refuses visitors who aren't logged in |

Merge requests into `main` get the same checks (without deploying), so developers see a ✅ or ❌ before merging. Run the same checks on your computer:

```bash
npm run check -- joywo            # or site-2, site-3, dashboard
npm run check -- joywo staging    # the staging build, with the editor
```

Step-by-step setup (moving to GitLab, tokens, server, Nginx, HTTPS, pipeline variables, rollback) is in **[deploy/SERVER-SETUP.md](deploy/SERVER-SETUP.md)**.

| File | Purpose |
|---|---|
| `Dockerfile` | Builds any app into an image: `--build-arg APP=joywo` (or site-2, site-3, dashboard) |
| `.gitlab-ci.yml` | One check, build and deploy job per site, each running only when that site's files change. **Generated**: edit `scripts/generate-ci.py` |
| `scripts/check.mjs` | The checks: type check, build, smoke test |
| `deploy/docker-compose.yml` | The containers on the server, their ports and settings files |
| `deploy/nginx-websites.conf` | Domains → containers, staging password, HTTPS-ready |
| `compose.yaml` | Runs the live setup on your computer: `docker compose up --build` |

### Try the Docker setup on your computer

```bash
docker compose up --build
```

JoyWo as visitors see it at http://localhost:3000, and the dashboard at http://localhost:4000 (admin / admin). A local MongoDB container is included, so the forms and the inbox work. To **edit** content on your computer, use `npm run dev`: inside a container the editor needs Google sign-in.

## Set up site-2 and site-3 as real websites

1. Rename the folder (e.g. `site-2` → `flama`), and update `package.json` scripts, `studio.repository.rootDir` in its `nuxt.config.ts`, and its entry in `dashboard/sites.default.json`, `deploy/docker-compose.yml` and `SITES` in `scripts/generate-ci.py`.
2. In its `nuxt.config.ts`, set `siteKey` and `siteUrl`.
3. In `app/app.config.ts`, set the name, logo, colours, menu, main button and contact topics.
4. Replace the placeholder logo and photos in `public/<site>/`.
5. Fill in the content through the editor, and delete the example programme and news item.

## Editing like WordPress

Staff can add pages, news, programmes and stories, build pages from blocks (Hero, Numbers, Text and image, Cards, Video, Gallery, FAQ, Call to action, Latest news, Programmes list), change the menu and keep drafts hidden. **[Staff guide with screenshots](docs/STAFF-GUIDE.md)**.

For developers: styling is **Bootstrap 5** (`bootstrap` package, loaded in `base/nuxt.config.ts`), with a theme in `base/app/assets/main.css` that copies joywo.org's design system (Montserrat, colours, text sizes, 14px buttons and inputs, 20px cards, orange gradient banners, green pill labels, the form card and the light footer) and feeds each site's colours (from its `app.config.ts`) into Bootstrap's variables, so `btn-primary`, `bg-primary`, links and focus rings follow the site's brand. Use Bootstrap classes (`container`, `row`/`col-*`, `card`, `btn`, `form-control`…) for new pages and blocks; menus, accordions and modals are driven by Vue, so no Bootstrap JavaScript is loaded. Blocks are Vue components in `base/app/components/content/`. Each describes its editor fields with `defineStudioMeta()`; add a new block's name to `studio.editor.components.include` in `base/nuxt.config.ts` so it appears in the editor. The editor only offers blocks that are used somewhere in that site's content, so also add the new block to each site's `content/pages/example-page.md` (a hidden draft that uses every block).

## Where content lives (per site)

| What | File(s) |
|---|---|
| Menu, homepage text, headline numbers, contact details, social links | `content/settings.yml` |
| Any page (About, Privacy, new ones), built from text and blocks | `content/pages/*.md` → `/<file name>` |
| Programme pages (`published: false` hides one; address = file name) | `content/programmes/*.yml` |
| News and events | `content/news/YYYY-MM-DD-title.md` |
| Video stories | `content/stories/*.yml` |
| Photos | `public/<site>/` |

## JoyWo: still to confirm before launch
- Member count: `joywo/content/settings.yml` says **300,000+** (Energy Ministry brief, March 2026); the old site said 250,000.
- Water Access programme figures (hidden until confirmed).
- Counties for Mary Maclus, Rua Kiboni, Dina Maritim, Beatrice Naliaka and Francis and Tecla Tuei.
- Summaries for the 8 hidden member stories.
- A patron photo for the About page (add it as the page's **Header photo** in the editor).
- Facebook and Instagram links, and the privacy policy wording.
