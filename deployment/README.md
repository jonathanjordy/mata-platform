# Running Mata with Docker

`compose.yaml` runs two services: `db`, PostgreSQL 18, and `app`, Mata itself. The data lives in the `mata-db` volume, so it survives restarts and new versions of Mata.

```
deployment/
├── compose.yaml               the two services
├── .env.example               their settings, all optional: copy it to .env to change one
├── Dockerfile                 the app image
├── Dockerfile.dockerignore    what stays out of the image, .env files included
└── start.sh                   what the app runs on every start
```

Every page but the Data Catalog and the Data Marketplace reads and writes the database. Those two show sample data that isn't stored (see Still on sample data in `db/README.md`). The catalog's one link into the repository points at a dataset of the sample company (below).

## Installing

On the server, from the repo root:

```bash
docker compose -f deployment/compose.yaml up -d --build
```

Mata is on port 3000, or `MATA_PORT`. Every time the app starts, it:

1. waits until the database answers,
2. creates the tables if there are none yet (`db/tables/`),
3. loads the base data if it isn't there: the fixed roles and lists, and the `admin` user,
4. starts serving.

Sign in as `admin@mata.com`, password `admin`. Do it right away: Mata then asks for a new password, and until that is done anyone who reaches this page can sign in.

Steps 2 and 3 skip what is already done, so restarting or upgrading never loads anything twice.

### On a real server

Every setting has a default, so Mata runs without any setup. The default database password is public, though, so set your own **before the first start**:

```bash
cp deployment/.env.example deployment/.env
```

- **`POSTGRES_PASSWORD`**: letters, digits, `-` and `_` only. PostgreSQL keeps the password its database was created with, so changing only this setting later stops Mata from connecting.
- **`SESSION_SECRET`**: signs the cookie that keeps people signed in. Left empty, the app makes a random one, and everyone signs in again after an upgrade. To avoid that, set any long random text, such as the output of `openssl rand -hex 32`.

## The sample company

A new install starts empty. To try Mata with the sample company, load it right after installing, before anyone adds records:

```bash
docker compose -f deployment/compose.yaml exec app npm run db:seed -- --demo
```

It is refused once the database holds records of its own, so it never mixes with real data. To go back to an empty install later, or to the sample company again, see Starting over in `db/README.md`. In the container these commands run as `docker compose -f deployment/compose.yaml exec app npm run db:reset`.

## Upgrading

```bash
git pull
docker compose -f deployment/compose.yaml up -d --build
```

This doesn't change the tables of a database that already has them: there are no database updates until Mata is published (docs/TODO.md). When a version changes a file in `db/tables/`, rebuild the database with `npm run db:reset`, which deletes every record (see `db/README.md`).

## Developing

Run only the database in Docker, and Mata with `npm run dev`:

```bash
docker compose -f deployment/compose.yaml up -d db
```

Keep the `db` at the end: without it, Compose starts the app container too, which takes port 3000 from `npm run dev`. The app's own settings are in `.env` at the repo root (see `.env.example` there).

## Not covered yet

- **Backups.** Mata keeps no copy of its database. Copying it elsewhere on a schedule (`pg_dump`) is still to do (docs/TODO.md).
- **HTTPS.** Mata serves plain HTTP on its port. Put it behind the organization's reverse proxy or load balancer for HTTPS.
