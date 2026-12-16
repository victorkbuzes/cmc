// pm2 process list for the server. Each app reads its settings from /srv/websites/env/<name>.env
// Ports: Nginx (deploy/nginx-websites.conf) sends each domain to one of these.
const ROOT = process.env.WEBSITES_ROOT || '/srv/websites'

const apps = [
  // name            target     app          port
  ['live-joywo', 'live', 'joywo', 3000],
  ['live-site-2', 'live', 'site-2', 3002],
  ['live-site-3', 'live', 'site-3', 3003],
  ['live-dashboard', 'live', 'dashboard', 4000],
  ['staging-joywo', 'staging', 'joywo', 3100],
  ['staging-site-2', 'staging', 'site-2', 3102],
  ['staging-site-3', 'staging', 'site-3', 3103],
]

module.exports = {
  apps: apps.map(([name, target, app, port]) => ({
    name,
    cwd: `${ROOT}/${target}/run/${app}`,
    script: 'server/index.mjs',
    node_args: `--env-file=${ROOT}/env/${name}.env`,
    env: { PORT: String(port), HOST: '127.0.0.1', NODE_ENV: 'production' },
    max_memory_restart: '400M',
    time: true,
  })),
}
