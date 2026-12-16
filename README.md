# joywo.org: Nuxt website with Nuxt Studio

- **Website:** Nuxt 4, server-rendered, so Google, WhatsApp and Facebook see full pages.
- **Editor for staff:** Nuxt Studio at `/editor`. Programmes, news, stories, About and site settings are files in `content/`, and every edit is a Git commit.
- **Form inbox:** Join and Contact forms save to MongoDB; staff work through them at `/inbox`.

## Run it on your computer

```bash
npm install
cp .env.example .env        # fill in NUXT_MONGODB_URI, NUXT_INBOX_PASSWORD, NUXT_APP_SECRET
npm run dev                 # http://localhost:3000
```

**To open the editor (CMS):** click the small square button in the **bottom-left corner** of any page. The editor panel opens on the left with Programmes, News, Pages, Stories and Settings. Edits save straight to the files in `content/` (no login needed on your own computer).

On the live site, go to `/editor` (e.g. `staging.joywo.org/editor`), sign in with Google, and the same button appears.

**Copy from your current project before going live:** `public/joywo/logo.png`, `favicon.png` and `patron.jpg` (the logo and favicon here are placeholders).

## Where content lives

| What | File(s) | Notes |
|---|---|---|
| Members, counties, phone, homepage text and numbers | `content/settings.yml` | Change the member count once and it updates everywhere |
| Programme pages | `content/programmes/*.yml` | `published: false` hides a page. Water Access is hidden until real figures are added |
| News and events | `content/news/YYYY-MM-DD-title.md` | Newest first |
| Member video stories | `content/stories/*.yml` | Stories with no summary yet are hidden. Watch the video, write a line, set `published: true` |
| About, Privacy | `content/pages/*.md` | Privacy policy is a draft for your data protection officer |
| Photos | `public/joywo/programmes/` | Upload new ones through Studio's media library |

## Going live: one-time setup

### 1. GitHub
The code lives in [victorkbuzes/cmc](https://github.com/victorkbuzes/cmc). Studio needs two branches: `main` (live) and `staging` (review). Create `staging` once:

```bash
git clone https://github.com/victorkbuzes/cmc.git && cd cmc
git checkout -b staging && git push -u origin staging
```

### 2. MongoDB
Use MongoDB Atlas (or your own server). Create a database user, then copy the connection string into `NUXT_MONGODB_URI`.

### 3. Hosting: two deployments of the same repository
Use any host that rebuilds automatically when GitHub changes and runs Nuxt as a server (not a static export). Vercel and Netlify both work with no extra config, and Studio detects the repository on them automatically.

| | Staging (for review) | Live |
|---|---|---|
| Domain | staging.joywo.org | joywo.org |
| Builds from branch | `staging` | `main` |
| `NUXT_PUBLIC_SITE_URL` | https://staging.joywo.org | https://joywo.org |
| `NUXT_PUBLIC_IS_STAGING` | `true` (yellow bar, hidden from Google) | `false` |
| `NUXT_PUBLIC_STUDIO_REPOSITORY_BRANCH` | `staging` | `main` |
| Who edits here | Comms staff | Nobody: it changes only when staging is approved |

All the other variables in `.env.example` are set on both. Protect staging with the host's password protection if you don't want the public to find it.

### 4. Staff login for the editor (Google)
1. Google Cloud Console → APIs & Services → Credentials → **Create OAuth client** → Web application.
2. Authorised redirect URI: `https://staging.joywo.org/__nuxt_studio/auth/google`
3. Copy the client ID and secret into `NUXT_STUDIO_AUTH_GOOGLE_CLIENT_ID` and `NUXT_STUDIO_AUTH_GOOGLE_CLIENT_SECRET`.
4. List the staff emails allowed to edit in `NUXT_STUDIO_AUTH_GOOGLE_MODERATORS`.
5. GitHub → Settings → Developer settings → **Fine-grained token**, limited to `victorkbuzes/cmc`, permission *Contents: Read and write*. Put it in `NUXT_STUDIO_GIT_GITHUB_TOKEN`. Studio uses it to save staff edits as commits.
6. Set `NUXT_STUDIO_AUTH_SESSION_SECRET` and `NUXT_APP_SECRET` to random strings (`openssl rand -base64 32`).

## Day-to-day workflow

1. **Edit:** staff go to `staging.joywo.org/editor`, sign in with Google, edit a page and see the change live in the preview.
2. **Publish to staging:** Studio commits to the `staging` branch, and staging.joywo.org rebuilds in a few minutes.
3. **Review:** send the staging link to whoever approves.
4. **Go live:** on GitHub, open a pull request from `staging` to `main` and merge it. joywo.org rebuilds with the approved changes.

## Form inbox

- `joywo.org/inbox`: log in with your name and `NUXT_INBOX_PASSWORD`.
- Filter join requests by status and county, call or WhatsApp straight from the record, add notes, and mark them *contacted*, *registered* or *closed*.
- **Download join requests (CSV)** to share with county coordinators.
- Forms check Kenyan phone numbers, require consent, block bots with a hidden field and limit repeated submissions.

## What else is included

- Each page has its own title, description and share image for Google and WhatsApp.
- `sitemap.xml`, `robots.txt`, and a real "Page not found" page.
- Old addresses redirect: `/?p=634` → About, `/?p=1200` → How to join, `/about-us` → About, and old programme slugs such as `/projects/clean-cooking` → the current page.

## Still to confirm before launch

- Member count: `settings.yml` says **300,000+** (Energy Ministry brief, March 2026). The old site said 250,000.
- Water Access programme figures, which are hidden until confirmed.
- County details for Mary Maclus, Rua Kiboni, Dina Maritim, Beatrice Naliaka and Francis and Tecla Tuei.
- Summaries for the 8 hidden member stories.
- Facebook and Instagram links in `settings.yml`.
- The privacy policy wording.
