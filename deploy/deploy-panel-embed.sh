#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
SSH_HOST="tw-node-0.tjservice.org"
SSH_PORT="87"
SSH_KEY="${HOME}/.ssh/id_ed25519"
REMOTE="root@${SSH_HOST}"

command -v npm >/dev/null
command -v rsync >/dev/null
[[ -r "$SSH_KEY" ]]

cd "$APP_DIR"
npm run tsc -- --pretty false
npm run build
cat .next/static/css/*.css > public/panel-editor.css
node scripts/build-panel-embed.cjs
mkdir -p .next/standalone/.next/static
rsync -a --delete .next/static/ .next/standalone/.next/static/
if [[ -d public ]]; then
    mkdir -p .next/standalone/public
    rsync -a --delete public/ .next/standalone/public/
fi

rsync -a --delete -e "ssh -p ${SSH_PORT} -i ${SSH_KEY} -o BatchMode=yes" \
    .next/standalone/ "${REMOTE}:/opt/tj-outerbase-studio/"
rsync -a -e "ssh -p ${SSH_PORT} -i ${SSH_KEY} -o BatchMode=yes" \
    deploy/outerbase-studio.service "${REMOTE}:/etc/systemd/system/outerbase-studio.service"
rsync -a -e "ssh -p ${SSH_PORT} -i ${SSH_KEY} -o BatchMode=yes" \
    deploy/outerbase-studio.conf "${REMOTE}:/etc/nginx/snippets/outerbase-studio.conf"
rsync -a -e "ssh -p ${SSH_PORT} -i ${SSH_KEY} -o BatchMode=yes" \
    deploy/outerbase-disabled-site.conf "${REMOTE}:/etc/nginx/sites-available/outerbase-disabled.conf"

ssh -p "$SSH_PORT" -i "$SSH_KEY" -o BatchMode=yes "$REMOTE" '
set -Eeuo pipefail
if ! id -u tj-outerbase >/dev/null 2>&1; then
  useradd --system --user-group --home-dir /nonexistent --shell /usr/sbin/nologin tj-outerbase
fi
chown -R tj-outerbase:tj-outerbase /opt/tj-outerbase-studio
rm -f /etc/nginx/sites-enabled/outerbase-studio.conf /etc/nginx/sites-available/outerbase-studio.conf
ln -sfn /etc/nginx/sites-available/outerbase-disabled.conf /etc/nginx/sites-enabled/outerbase-disabled.conf
if ! grep -qF "include /etc/nginx/snippets/outerbase-studio.conf;" /etc/nginx/sites-enabled/pterodactyl.conf; then
  sed -i "/root \/var\/www\/pterodactyl\/public;/a\    include /etc/nginx/snippets/outerbase-studio.conf;" /etc/nginx/sites-enabled/pterodactyl.conf
fi
systemctl daemon-reload
systemctl enable --now outerbase-studio.service
systemctl restart outerbase-studio.service
nginx -t
systemctl reload nginx
systemctl --no-pager --full status outerbase-studio.service
'

echo "Outerbase Studio deployed for the Panel at /outerbase-studio/. The public hostname is disabled."
