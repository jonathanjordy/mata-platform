#!/bin/sh
# What the app container runs on every start (deployment/Dockerfile). It is safe to repeat: the tables are
# created and the base data loaded only when they aren't there yet. The demo data is never loaded here: that is its
# own step, run by hand (deployment/README.md).
set -e

echo "Mata: setting up the database"
node db/seed.mjs

# Without a SESSION_SECRET, make a random one and keep it in the container, so a restart doesn't sign everyone out.
# A new container, such as after an upgrade, makes a new one.
if [ -z "$SESSION_SECRET" ]; then
  secret_file="$HOME/session-secret"
  [ -s "$secret_file" ] || (umask 077 && node -p "require('crypto').randomBytes(32).toString('hex')" > "$secret_file")
  SESSION_SECRET=$(cat "$secret_file")
  export SESSION_SECRET
fi

echo "Mata: starting on port ${PORT:-3000}"
exec node server.js
