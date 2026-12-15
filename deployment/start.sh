#!/bin/sh
# What the app container runs on every start (deployment/Dockerfile). Each step is safe to repeat: database updates
# that already ran are skipped, and so is the base data once it is in. The demo data is never loaded here: that is
# its own step, run by hand (deployment/README.md).
set -e

echo "Mata: bringing the database up to date"
node db/migrate.mjs

echo "Mata: loading the base data"
node db/seed.mjs

echo "Mata: starting on port ${PORT:-3000}"
exec node server.js
