#!/usr/bin/env bash
set -Eeuo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

for command in git yarn pm2; do
  if ! command -v "$command" >/dev/null 2>&1; then
    printf 'Required command is missing: %s\n' "$command" >&2
    exit 1
  fi
done

printf 'Updating repository to origin/master...\n'
git fetch origin master
git reset --hard origin/master

printf 'Installing dependencies...\n'
yarn install --frozen-lockfile --non-interactive --production=false

printf 'Testing the Telegram bot...\n'
yarn test:bot

printf 'Building the website...\n'
yarn build

printf 'Recreating website process...\n'
if pm2 describe website >/dev/null 2>&1; then
  pm2 delete website
fi

# The webhook inherits Next.js's env-loaded flag; the new website must read .env again.
env -u FREE_URL -u FREE_PASSWORD -u __NEXT_PROCESSED_ENV \
  pm2 start pm2.json --only website

printf 'Reloading Telegram bot...\n'
pm2 startOrReload pm2.json --only telegram-bot --update-env
pm2 save
pm2 ls
