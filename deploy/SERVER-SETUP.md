# Server and GitLab setup (Docker)

How the websites get from GitLab onto your own server, automatically, as Docker containers.

Each website is edited, published and deployed **on its own**, and only what changed is rebuilt:

```
JoyWo editor ── saves ──▶ branch "staging-joywo" ── pipeline: build JoyWo only ──▶ staging.joywo.org restarts
Dashboard "Publish to live" on JoyWo ── merge staging-joywo → main ── pipeline: build JoyWo only ──▶ joywo.org restarts
```

| What changed | What gets rebuilt and redeployed |
|---|---|
| One site's content (its editor saved) | That site's **staging** copy only |
| One site published from the dashboard | That site's **live** container only |
| Shared code (`base/`, `core/`, packages, Dockerfile) on main | All live sites, then every staging branch is updated and rebuilt |
| `dashboard/` on main | The dashboard only |
| Anything else (README, docs) | Nothing |

- **GitLab builds** one Docker image per app (`Dockerfile`) and stores it in the project's **container registry**.
- **The server** only runs containers (`deploy/docker-compose.yml`). It never builds, so deploys don't slow the live sites down.
- **Nginx** on the server sends each domain to its container and adds HTTPS.

| Container | Port (127.0.0.1) | Domain | Built from branch |
|---|---|---|---|
| live-joywo | 3000 | joywo.org | main |
| live-site-2 / live-site-3 | 3002 / 3003 | their domains | main |
| live-dashboard | 4000 | admin.joywo.org | main |
| staging-joywo | 3100 | staging.joywo.org (password-protected) | staging-joywo |
| staging-site-2 / staging-site-3 | 3102 / 3103 | their staging domains | staging-site-2 / staging-site-3 |

Image tags: `:live` and `:staging` are the current versions. `:live-<commit>` and `:staging-<commit>` are kept for rolling back.

---

## 1. Move the project to GitLab (once)

1. On gitlab.com, create an **empty** project (no README), for example `victorkbuzes/cmc`.
2. Copy everything across, including all branches:
   ```bash
   git clone --mirror https://github.com/victorkbuzes/cmc.git
   cd cmc.git
   git push --mirror https://gitlab.com/victorkbuzes/cmc.git
   ```
3. GitLab → **Settings → Repository → Protected branches**: protect `main`, and protect `staging-*` (one wildcard rule covers every site's staging branch). Allow **Maintainers** to merge and to push (the editors and the pipeline save to the staging branches).
4. GitLab → **Settings → General → Visibility**: make sure **Container registry** is turned on.
5. From then on, work from GitLab: `git remote set-url origin https://gitlab.com/victorkbuzes/cmc.git`

The pipeline reads the GitLab path automatically. If it isn't `victorkbuzes/cmc`, also change `NUXT_GIT_REPO` in the dashboard's settings.

## 2. GitLab tokens (once)

| Token | Where to create it | Scopes | Used by |
|---|---|---|---|
| **Project access token** `websites` | Settings → Access tokens, role **Maintainer** | `api`, `write_repository` | the editor (`NUXT_STUDIO_GIT_GITLAB_TOKEN`) and the dashboard (`NUXT_GIT_TOKEN`) |
| **Deploy token** `server` | Settings → Repository → Deploy tokens | `read_registry` | the server, to download images |

The project access token is also added to the pipeline as `SYNC_TOKEN` (step 6). It lets the pipeline bring every staging branch up to date after a shared-code change.

## 3. Prepare the server (once)

Ubuntu 22.04 or 24.04, 1 GB RAM or more (builds happen on GitLab, not here). As a sudo user:

```bash
# Docker (official install script), Nginx, Certbot
curl -fsSL https://get.docker.com | sudo sh
sudo apt-get install -y nginx apache2-utils certbot python3-certbot-nginx

# A user just for deployments, allowed to run Docker
sudo adduser --disabled-password --gecos "" deploy
sudo usermod -aG docker deploy
sudo mkdir -p /srv/websites/env && sudo chown -R deploy:deploy /srv/websites
```

As the **deploy** user (`sudo -iu deploy`), log in to the GitLab registry once, with the deploy token from step 2:

```bash
docker login registry.gitlab.com -u <deploy token username>     # paste the deploy token as the password
echo "REGISTRY_IMAGE=registry.gitlab.com/victorkbuzes/cmc" > /srv/websites/.env
```

## 4. Settings files on the server (once)

These never go into Git. One file per container in `/srv/websites/env/`:

| File | What goes in it (see `.env.example` and `dashboard/.env.example`) |
|---|---|
| `live-joywo.env` | `NUXT_PUBLIC_SITE_URL=https://joywo.org`, `NUXT_MONGODB_URI` |
| `staging-joywo.env` | `NUXT_PUBLIC_SITE_URL=https://staging.joywo.org`, `NUXT_MONGODB_URI`, `NUXT_PUBLIC_IS_STAGING=true`, plus the editor settings: `NUXT_STUDIO_AUTH_GOOGLE_*`, `NUXT_STUDIO_GIT_GITLAB_TOKEN`, `NUXT_STUDIO_AUTH_SESSION_SECRET` |
| `live-dashboard.env` | everything in `dashboard/.env.example` |
| `live-site-2.env`, `staging-site-2.env`, … | the same as JoyWo, for the other sites |

Lock the folder: `chmod 700 /srv/websites/env && chmod 600 /srv/websites/env/*`

For the database, use MongoDB Atlas, or add a `mongo` container to `docker-compose.yml` and use `mongodb://mongo:27017/websites`.

## 5. Nginx and HTTPS

Copy `deploy/nginx-websites.conf` and `deploy/websites-proxy.conf` to the server, then:

```bash
sudo cp websites-proxy.conf /etc/nginx/snippets/
sudo cp nginx-websites.conf /etc/nginx/sites-available/websites
sudo ln -s /etc/nginx/sites-available/websites /etc/nginx/sites-enabled/
sudo htpasswd -c /etc/nginx/.htpasswd-staging staff     # password for the staging sites
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d joywo.org -d www.joywo.org -d staging.joywo.org -d admin.joywo.org
```

Point each domain's DNS **A record** at the server's IP address first.

## 6. Connect the GitLab pipeline (once)

1. Make an SSH key just for deploys, on your computer:
   ```bash
   ssh-keygen -t ed25519 -N "" -f gitlab-deploy -C gitlab-deploy
   ```
2. Put `gitlab-deploy.pub` into `/home/deploy/.ssh/authorized_keys` on the server.
3. GitLab → **Settings → CI/CD → Variables**, add (all **Protected**):

| Key | Value | Type |
|---|---|---|
| `DEPLOY_HOST` | the server's IP address | Variable |
| `DEPLOY_USER` | `deploy` | Variable |
| `SSH_PRIVATE_KEY` | contents of `gitlab-deploy` (the private key) | **File** |
| `SSH_KNOWN_HOSTS` | output of `ssh-keyscan <server IP>` | Variable |
| `SYNC_TOKEN` | the project access token from step 2 | Variable, **Masked** |

4. Start the first deploys: in GitLab → **Build → Pipelines → Run pipeline**, run it once for `main` and once for each of `staging-joywo`, `staging-site-2` and `staging-site-3`. A pipeline started by hand builds everything on that branch.

From then on each site is independent:
- JoyWo's editor saves → **build_staging_joywo** → **deploy_staging_joywo**. Only staging.joywo.org restarts.
- **Publish to live** on JoyWo's card → **build_live_joywo** → **deploy_live_joywo**. Only joywo.org restarts.
- Site 2 and Site 3 work the same way, with their own jobs.

Follow each run in GitLab → **Build → Pipelines**. Each app goes **check → build → deploy**. If its check or build fails, that app isn't deployed and the current version keeps running. Click the failed job to see exactly which check failed (for example `✗ Every page in the sitemap loads (8/9): /about → 404`).

### Adding a website later
Add it to `SITES` in `scripts/generate-ci.py` and run `python3 scripts/generate-ci.py`. Then add its containers to `deploy/docker-compose.yml`, its entry to `dashboard/sites.default.json`, and its Nginx blocks.

## Google sign-in redirect addresses

- Dashboard: `https://admin.joywo.org/auth/google`
- Editor on each staging site: `https://staging.joywo.org/__nuxt_studio/auth/google`

## Everyday commands on the server

```bash
cd /srv/websites
docker compose ps                              # what's running, and whether it's healthy
docker compose logs --tail 50 live-joywo       # recent log lines of one site
docker compose restart live-joywo              # restart one site

# Roll back the live sites to an earlier version (the commit is shown in GitLab's pipeline list)
export LIVE_TAG=live-1a2b3c4d
docker compose pull live-joywo live-site-2 live-site-3 live-dashboard
docker compose up -d live-joywo live-site-2 live-site-3 live-dashboard
# Return to the latest version
unset LIVE_TAG
docker compose pull live-joywo live-site-2 live-site-3 live-dashboard
docker compose up -d live-joywo live-site-2 live-site-3 live-dashboard
```
