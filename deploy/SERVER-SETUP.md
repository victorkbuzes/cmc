# Server and GitLab setup

How the websites get from GitLab onto your own server, automatically.

```
Editor (staging site) ── saves ──▶ GitLab branch "staging" ── pipeline ──▶ staging.joywo.org updated
Dashboard "Publish to live" ── merge request staging → main ──▶ GitLab "main" ── pipeline ──▶ joywo.org + admin.joywo.org updated
```

The pipeline (`.gitlab-ci.yml`) logs into the server over SSH and runs `scripts/deploy.sh`. The server pulls the code, builds it and restarts the apps with pm2. Nginx sends each domain to the right app.

| App (pm2 name) | Port | Domain | Branch |
|---|---|---|---|
| live-joywo | 3000 | joywo.org | main |
| live-site-2 / live-site-3 | 3002 / 3003 | their domains | main |
| live-dashboard | 4000 | admin.joywo.org | main |
| staging-joywo | 3100 | staging.joywo.org (password-protected) | staging |
| staging-site-2 / staging-site-3 | 3102 / 3103 | their staging domains | staging |

---

## 1. Move the project to GitLab (once)

1. On gitlab.com, create an **empty** project (no README), for example `victorkbuzes/cmc`.
2. Copy everything across, including both branches:
   ```bash
   git clone --mirror https://github.com/victorkbuzes/cmc.git
   cd cmc.git
   git push --mirror https://gitlab.com/victorkbuzes/cmc.git
   ```
3. In GitLab → **Settings → Repository → Protected branches**, protect `main` and `staging`. Allow **Maintainers** to merge, and allow **Maintainers** to push to `staging` (the editor saves there).
4. From then on, work from GitLab: `git remote set-url origin https://gitlab.com/victorkbuzes/cmc.git`

If the GitLab path is different from `victorkbuzes/cmc`, change it in `/srv/websites/deploy.env` (step 4) and in the dashboard's `NUXT_GIT_REPO`.

## 2. GitLab tokens (once)

**Project access token** (GitLab → project → Settings → Access tokens): name `websites`, role **Maintainer**, scopes **api** and **write_repository**. This one token is used:
- by the **editor**, to save edits to `staging` (`NUXT_STUDIO_GIT_GITLAB_TOKEN`)
- by the **dashboard**, to show what's waiting and publish (`NUXT_GIT_TOKEN`)

**Deploy token** (Settings → Repository → Deploy tokens): scope **read_repository**. The server uses it to pull the code.

## 3. Prepare the server (once)

Ubuntu 22.04 or 24.04, at least 2 GB RAM (builds need memory). As a sudo user:

```bash
# Node.js 22, pm2, Nginx, Certbot
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs nginx git build-essential python3 apache2-utils certbot python3-certbot-nginx
sudo npm install -g pm2

# A user just for deployments
sudo adduser --disabled-password --gecos "" deploy
sudo mkdir -p /srv/websites/env && sudo chown -R deploy:deploy /srv/websites
```

As the **deploy** user (`sudo -iu deploy`):

```bash
# Two copies of the code: one per environment (use the deploy token from step 2)
REPO=https://DEPLOY_TOKEN_USERNAME:DEPLOY_TOKEN@gitlab.com/victorkbuzes/cmc.git
git clone -b staging "$REPO" /srv/websites/staging/repo
git clone -b main    "$REPO" /srv/websites/live/repo

# pm2 starts the apps again after a reboot
pm2 startup systemd -u deploy --hp /home/deploy   # run the command it prints, with sudo
```

## 4. Settings files on the server (once)

These never go into Git. One file per app in `/srv/websites/env/`, named like the pm2 app:

| File | What goes in it (see `.env.example` and `dashboard/.env.example`) |
|---|---|
| `live-joywo.env` | `NUXT_PUBLIC_SITE_URL=https://joywo.org`, `NUXT_MONGODB_URI` |
| `staging-joywo.env` | `NUXT_PUBLIC_SITE_URL=https://staging.joywo.org`, `NUXT_MONGODB_URI`, `NUXT_PUBLIC_IS_STAGING=true`, and the editor settings: `NUXT_STUDIO_AUTH_GOOGLE_*`, `NUXT_STUDIO_GIT_GITLAB_TOKEN`, `NUXT_STUDIO_AUTH_SESSION_SECRET` |
| `live-dashboard.env` | everything in `dashboard/.env.example` |
| `live-site-2.env`, `staging-site-2.env`, … | the same as JoyWo, for the other sites |

`/srv/websites/deploy.env` holds the build settings shared by all apps:

```bash
WEBSITES_SITES="joywo site-2 site-3"      # which websites to build
STUDIO_REPOSITORY_PROVIDER=gitlab
STUDIO_REPOSITORY_OWNER=victorkbuzes      # GitLab group or username
STUDIO_REPOSITORY_REPO=cmc                # GitLab project name
```

Lock the folder down: `chmod 700 /srv/websites/env && chmod 600 /srv/websites/env/*`

## 5. First deploy by hand

```bash
sudo -iu deploy
bash /srv/websites/staging/repo/scripts/deploy.sh staging
bash /srv/websites/live/repo/scripts/deploy.sh live
pm2 status          # all apps should be "online"
```

## 6. Nginx and HTTPS

```bash
sudo cp /srv/websites/live/repo/deploy/websites-proxy.conf /etc/nginx/snippets/
sudo cp /srv/websites/live/repo/deploy/nginx-websites.conf /etc/nginx/sites-available/websites
sudo ln -s /etc/nginx/sites-available/websites /etc/nginx/sites-enabled/
sudo htpasswd -c /etc/nginx/.htpasswd-staging staff     # password for the staging sites
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d joywo.org -d www.joywo.org -d staging.joywo.org -d admin.joywo.org
```

Point each domain's DNS **A record** at the server's IP address first.

## 7. Connect the GitLab pipeline (once)

1. Make an SSH key just for deploys, on your computer:
   ```bash
   ssh-keygen -t ed25519 -N "" -f gitlab-deploy -C gitlab-deploy
   ```
2. Put `gitlab-deploy.pub` into `/home/deploy/.ssh/authorized_keys` on the server.
3. In GitLab → **Settings → CI/CD → Variables**, add (all **Protected**):

| Key | Value | Type |
|---|---|---|
| `DEPLOY_HOST` | the server's IP address | Variable |
| `DEPLOY_USER` | `deploy` | Variable |
| `SSH_PRIVATE_KEY` | contents of `gitlab-deploy` (the private key) | **File** |
| `SSH_KNOWN_HOSTS` | output of `ssh-keyscan <server IP>` | Variable |

From now on:
- every save in the editor → **deploy_staging** runs → staging updates
- every **Publish to live** in the dashboard → **deploy_live** runs → live sites and the dashboard update

You can follow each run in GitLab → **Build → Pipelines**. If a build fails, the old version keeps running, because the script only switches once every build has worked.

## Google sign-in redirect addresses

- Dashboard: `https://admin.joywo.org/auth/google`
- Editor on each staging site: `https://staging.joywo.org/__nuxt_studio/auth/google`

## Everyday checks

```bash
pm2 status                       # are the apps running?
pm2 logs live-joywo --lines 50   # recent log lines of one app
bash /srv/websites/live/repo/scripts/deploy.sh live   # redeploy by hand
```
