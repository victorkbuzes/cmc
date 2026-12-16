# Server and GitLab setup (Docker)

How the websites get from GitLab onto your own server, automatically, as Docker containers.

```
Editor (staging site) ── saves ──▶ GitLab "staging" ── pipeline: build images ──▶ server pulls ──▶ staging sites restart
Dashboard "Publish to live" ── merge staging → main ──▶ GitLab "main" ── pipeline: build images ──▶ server pulls ──▶ live sites + dashboard restart
```

- **GitLab builds** one Docker image per app (`Dockerfile`) and stores it in the project's **container registry**.
- **The server** only runs containers (`deploy/docker-compose.yml`). It never builds, so deploys don't slow the live sites down.
- **Nginx** on the server sends each domain to its container and adds HTTPS.

| Container | Port (127.0.0.1) | Domain | Built from |
|---|---|---|---|
| live-joywo | 3000 | joywo.org | main |
| live-site-2 / live-site-3 | 3002 / 3003 | their domains | main |
| live-dashboard | 4000 | admin.joywo.org | main |
| staging-joywo | 3100 | staging.joywo.org (password-protected) | staging |
| staging-site-2 / staging-site-3 | 3102 / 3103 | their staging domains | staging |

Image tags: `:live` and `:staging` are the current versions. `:live-<commit>` and `:staging-<commit>` are kept for rolling back.

---

## 1. Move the project to GitLab (once)

1. On gitlab.com, create an **empty** project (no README), for example `victorkbuzes/cmc`.
2. Copy everything across, including both branches:
   ```bash
   git clone --mirror https://github.com/victorkbuzes/cmc.git
   cd cmc.git
   git push --mirror https://gitlab.com/victorkbuzes/cmc.git
   ```
3. GitLab → **Settings → Repository → Protected branches**: protect `main` and `staging`. Allow **Maintainers** to merge, and allow **Maintainers** to push to `staging` (the editor saves there).
4. GitLab → **Settings → General → Visibility**: make sure **Container registry** is turned on.
5. From then on, work from GitLab: `git remote set-url origin https://gitlab.com/victorkbuzes/cmc.git`

The pipeline reads the GitLab path automatically. If it isn't `victorkbuzes/cmc`, also change `NUXT_GIT_REPO` in the dashboard's settings.

## 2. GitLab tokens (once)

| Token | Where to create it | Scopes | Used by |
|---|---|---|---|
| **Project access token** `websites` | Settings → Access tokens, role **Maintainer** | `api`, `write_repository` | the editor (`NUXT_STUDIO_GIT_GITLAB_TOKEN`) and the dashboard (`NUXT_GIT_TOKEN`) |
| **Deploy token** `server` | Settings → Repository → Deploy tokens | `read_registry` | the server, to download images |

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

4. Start the first deploys: in GitLab → **Build → Pipelines → Run pipeline**, run it once for `staging` and once for `main`.

From then on:
- every save in the editor → **build_staging** then **deploy_staging** → staging sites update
- every **Publish to live** in the dashboard → **build_live** then **deploy_live** → live sites and dashboard update

Follow each run in GitLab → **Build → Pipelines**. If a build fails, nothing is deployed and the current version keeps running.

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
