# Running Mata with Docker

`compose.yaml` runs two services: `db`, PostgreSQL 18, and `app`, Mata itself. The data lives in the `mata-db` volume, so it survives restarts and new versions of Mata.

```
deployment/
├── compose.yaml               the two services
├── .env.example               their settings: copy it to .env
├── Dockerfile                 the app image
├── Dockerfile.dockerignore    what stays out of the image, .env files included
└── start.sh                   what the app runs on every start
```

Every page but the Data Catalog and the Data Marketplace reads and writes the database. Those two show sample data that isn't stored (docs/TODO.md). The catalog's one link into the repository points at a dataset of the sample company (below).

## Installing

On the server, from the repo root:

```bash
cp deployment/.env.example deployment/.env
```

Set `POSTGRES_PASSWORD` in `deployment/.env`, using only letters, digits, `-` and `_`. Then:

```bash
docker compose -f deployment/compose.yaml up -d --build
```

Mata is on port 3000, or `MATA_PORT`. Every time the app starts, it:

1. waits until the database answers,
2. applies the database updates that haven't run (`db/migrations/`),
3. loads the base data if it isn't there: the fixed roles and lists, and the `admin` user,
4. starts serving.

Steps 2 and 3 skip what is already done, so restarting or upgrading never loads anything twice.

## The sample company

A new install starts empty. To try Mata with the sample company, load it right after installing, before anyone adds records:

```bash
docker compose -f deployment/compose.yaml exec app npm run db:seed -- --demo
```

It is refused once the database holds records of its own, so it never mixes with real data. To go back to an empty install later, or to the sample company again, see Starting over in `db/README.md`. In the container these commands run as `docker compose -f deployment/compose.yaml exec app npm run db:reset`, `db:backups` and `db:restore`.

## Upgrading

```bash
git pull
docker compose -f deployment/compose.yaml up -d --build
```

The new app applies its database updates when it starts.

## Developing

Run only the database in Docker, and Mata with `npm run dev`:

```bash
docker compose -f deployment/compose.yaml up -d db
```

Keep the `db` at the end: without it, Compose starts the app container too, which takes port 3000 from `npm run dev`. The app's own settings are in `.env` at the repo root (see `.env.example` there).

## Not covered yet

- **Backups against losing the server.** The backup schemas a reset keeps live in the same database. Copying the database elsewhere on a schedule (`pg_dump`) is still to do.
- **HTTPS.** Mata serves plain HTTP on its port. Put it behind the organization's reverse proxy or load balancer for HTTPS.
