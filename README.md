# Websites with Nuxt Studio (CMS)

Three websites in one repository, sharing one design system, one set of components and one form inbox. Each site has its own content, photos, colours and editor.

```
cmc/
├─ base/                 ← shared by every site: layout, pages, components, forms, inbox, Studio setup
│  ├─ app/               ← header, footer, homepage, programme/news/story pages, inbox
│  ├─ server/            ← form APIs, inbox API, sitemap, robots.txt
│  ├─ content.schema.ts  ← the content model (fields staff see in Studio)
│  └─ nuxt.config.ts
├─ joywo/                ← joywo.org
│  ├─ content/           ← JoyWo programmes, news, stories, pages, settings.yml
│  ├─ public/joywo/      ← JoyWo logo and photos
│  ├─ app/app.config.ts  ← name, logo, colours, menu
│  ├─ app/pages/         ← JoyWo-only pages (How to join)
│  └─ nuxt.config.ts     ← extends: ['../base'], site address, Studio folder
├─ site-2/               ← starter site: rename and fill in
└─ site-3/               ← starter site: rename and fill in
```

- **Server-rendered** (Nuxt 4), so Google, WhatsApp and Facebook see full pages.
- **Editor (CMS):** Nuxt Studio on every site at `/editor`. Each site's editor only sees that site's folder.
- **Inbox:** Join and Contact forms from all sites save to one MongoDB database, tagged by site. Each site's `/inbox` shows its own entries, with an *All websites* option.

## Run a site on your computer

```bash
npm install
cp .env.example joywo/.env        # fill in NUXT_MONGODB_URI, NUXT_INBOX_PASSWORD, NUXT_APP_SECRET
npm run dev:joywo                 # http://localhost:3000
npm run dev:site-2                # http://localhost:3002
npm run dev:site-3                # http://localhost:3003
```

**To open the editor (CMS):** click the small square button in the **bottom-left corner** of any page. The editor panel opens on the left with Programmes, News, Pages, Stories and Settings. On your computer, edits save straight into that site's `content/` folder, with no login.

## Set up site-2 and site-3 as real websites

For each starter site:

1. **Rename the folder** (e.g. `site-2` → `flama`) and update `package.json` scripts and `studio.repository.rootDir` in its `nuxt.config.ts` to match.
2. **`nuxt.config.ts`:** set `siteKey` (short id used in the inbox) and `siteUrl` (the real address).
3. **`app/app.config.ts`:** name, logo, favicon, colours, menu, main button and contact form topics.
4. **`public/<site>/`:** replace the placeholder logo, favicon and photos.
5. **Content:** open the editor and fill in Settings (homepage text, numbers, contact details), About, Privacy, programmes and news. Delete the example programme and news item.

A site can add its own pages in `<site>/app/pages/` (like JoyWo's How to join). A page there with the same name as one in `base/` replaces it for that site only.

## Where content lives (per site)

| What | File(s) | Notes |
|---|---|---|
| Homepage text, headline numbers, contact details, social links | `content/settings.yml` | Change a number once and it updates everywhere on that site |
| Programme pages | `content/programmes/*.yml` | `published: false` hides a page |
| News and events | `content/news/YYYY-MM-DD-title.md` | Newest first |
| Video stories | `content/stories/*.yml` | `published: false` hides a story |
| About, Privacy | `content/pages/*.md` | |
| Photos | `public/<site>/` | Upload new ones through Studio's Media tab |

## Going live: one-time setup

### 1. GitHub
Code lives in [victorkbuzes/cmc](https://github.com/victorkbuzes/cmc), with two branches: `main` (live) and `staging` (review).

### 2. MongoDB
One MongoDB Atlas database (or your own server) for all sites. Put its connection string in `NUXT_MONGODB_URI` on every deployment.

### 3. Hosting: two deployments per site
Use any Node.js host that redeploys automatically when GitHub changes (Render, Railway, or your own server with a deploy hook). Each site is built from the **repository root**:

| Setting | Staging (review) | Live |
|---|---|---|
| Branch | `staging` | `main` |
| Build command | `npm ci && npm run build:joywo` | same |
| Start command | `node joywo/.output/server/index.mjs` | same |
| `NUXT_PUBLIC_SITE_URL` | https://staging.joywo.org | https://joywo.org |
| `NUXT_PUBLIC_IS_STAGING` | `true` (yellow bar, hidden from Google) | `false` |
| `NUXT_PUBLIC_STUDIO_REPOSITORY_BRANCH` | `staging` | `main` |

Swap `joywo` for `site-2` or `site-3` for the other sites. The other values in `.env.example` are set on every deployment and can be the same for all sites. (Vercel and Netlify can also work, but a site in a subfolder needs their monorepo settings; test one site there first.)

### 4. Staff login for the editor (Google)
1. Google Cloud Console → APIs & Services → Credentials → **Create OAuth client** → Web application.
2. Add one authorised redirect URI per site: `https://staging.<site domain>/__nuxt_studio/auth/google`
3. Put the client ID and secret in `NUXT_STUDIO_AUTH_GOOGLE_CLIENT_ID` and `NUXT_STUDIO_AUTH_GOOGLE_CLIENT_SECRET`.
4. List who may edit **that site** in `NUXT_STUDIO_AUTH_GOOGLE_MODERATORS` on its deployment. Different sites can have different editors.
5. GitHub → Settings → Developer settings → **Fine-grained token** for `victorkbuzes/cmc`, permission *Contents: Read and write*, in `NUXT_STUDIO_GIT_GITHUB_TOKEN`.
6. Set `NUXT_STUDIO_AUTH_SESSION_SECRET` and `NUXT_APP_SECRET` to random strings (`openssl rand -base64 32`).

## Day-to-day workflow

1. **Edit:** go to `staging.<site>/editor`, sign in with Google, edit and watch the page update.
2. **Publish to staging:** Studio commits the change to `staging`, and the staging site rebuilds in a few minutes.
3. **Review:** send the staging link to whoever approves.
4. **Go live:** on GitHub, open a pull request from `staging` to `main` and merge it. Every site rebuilds, and only the site whose files changed looks different.

## Shared design changes
Edit `base/` once and every site picks it up on its next build. Colours per site are in each `app/app.config.ts`.

## JoyWo: still to confirm before launch
- Member count: `joywo/content/settings.yml` says **300,000+** (Energy Ministry brief, March 2026); the old site said 250,000.
- Water Access programme figures (hidden until confirmed).
- Counties for Mary Maclus, Rua Kiboni, Dina Maritim, Beatrice Naliaka and Francis and Tecla Tuei.
- Summaries for the 8 hidden member stories.
- Real logo, favicon and patron photo in `joywo/public/joywo/` (the logo and favicon are placeholders).
- Facebook and Instagram links, and the privacy policy wording.
