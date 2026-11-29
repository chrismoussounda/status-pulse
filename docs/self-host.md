# Self-hosting StatusPulse

On Vercel, an outside cron wakes the app every 5 minutes, and that keeps a serverless database
awake all day. On one small server, the app runs its own checks every minute instead, next to its
own Postgres. `deploy/compose.yaml` runs:

| Service    | What it does                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| `caddy`    | Optional (`COMPOSE_PROFILES=caddy`): HTTPS for `DOMAIN` (Let's Encrypt), for a server without a reverse proxy yet           |
| `app`      | The standalone Next.js server, with `RUN_SCHEDULER=true`: checks due monitors every minute and prunes old checks once a day |
| `postgres` | Postgres 18, reachable only by the other services                                                                           |
| `migrate`  | Applies pending Prisma migrations, then exits; the app waits for it                                                         |
| `backup`   | A compressed `pg_dump` every night in `BACKUP_DIR`, kept `BACKUP_KEEP_DAYS` (14)                                            |

`GET /api/healthz` answers 200 with the version when the app reaches its database, and 503 when it
can't. Point an outside monitor at it: StatusPulse can't warn you that StatusPulse is down.

## 1. The server

Any Linux machine with Docker and the Compose plugin. An Always Free Oracle A1 (arm64) is enough.

- **Firewall:** open TCP 80 and 443 (and UDP 443 for HTTP/3) in the cloud firewall (on Oracle,
  the subnet's security list). Oracle's Ubuntu images also reject them in iptables:

  ```sh
  sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
  sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
  sudo iptables -I INPUT 6 -m state --state NEW -p udp --dport 443 -j ACCEPT
  sudo netfilter-persistent save
  ```

- **Never publish Postgres:** the compose file has no port for it, keep it that way.

- **Reverse proxy:** the app joins the Docker network `PROXY_NETWORK` (`web` by default) as
  `status-pulse:3000`, so a proxy already on that network can serve it. With Caddy, add to its
  Caddyfile and reload it (`docker exec caddy caddy reload --config /etc/caddy/Caddyfile`):

  ```caddyfile
  status.chrismoussounda.com {
  	encode zstd gzip
  	reverse_proxy status-pulse:3000
  }
  ```

  A server without a proxy uses the bundled Caddy instead: create the network once
  (`docker network create web`) and set `COMPOSE_PROFILES=caddy` in `.env`. It takes ports 80
  and 443.

## 2. Configure and start

The release workflow expects the repository in `~/status-pulse`, for a user in the `docker` group.

```sh
git clone https://github.com/chrismoussounda/status-pulse.git ~/status-pulse && cd ~/status-pulse/deploy
cp .env.example .env   # fill in DOMAIN, POSTGRES_PASSWORD, NEXTAUTH_SECRET; the rest has defaults
docker compose up -d   # pulls the latest release image
docker compose ps      # app "healthy", migrate "exited (0)"
```

To run unreleased code instead, build the image here: `docker compose up -d --build`.

Until the DNS points here, the proxy can't get a certificate; check the app from the server with
`docker compose exec app node -e "fetch('http://127.0.0.1:3000/api/healthz').then(r=>r.text()).then(console.log)"`.

## 3. Move the data from Neon

Stop the outside cron first (cron-job.org), so no check lands in Neon after the dump. Then, with
Neon's **unpooled** connection string (`DATABASE_URL_UNPOOLED` in Vercel):

```sh
docker compose stop app
docker run --rm postgres:18 pg_dump "<neon unpooled url>" -Fc --no-owner --no-acl > neon.dump
docker compose exec -T postgres sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' < neon.dump
docker compose start app
```

The dump carries Prisma's migration history, so `migrate` finds nothing left to apply. Copying
`NEXTAUTH_SECRET` from Vercel keeps people signed in; a new one only signs them out.

## 4. Switch over

1. In the DNS, point `DOMAIN` at the server: an `A` record to its IP, DNS only (no proxy).
2. Once it answers with a valid certificate, remove the domain from the Vercel project, then
   delete or pause that project and the cron-job.org job.
3. Add an outside check on `https://<DOMAIN>/api/healthz` (cron-job.org can alert on failures).
4. Delete the Neon project once a few days of backups exist here.

## Backups

`BACKUP_DIR` (`deploy/backups/` by default) is on the same disk as the database, which only protects against mistakes, not
against losing the server. Copy the dumps elsewhere every day, for example with `rclone` to
Cloudflare R2 or Oracle Object Storage. Restore one to test it:

```sh
docker compose exec -T postgres sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' < backups/statuspulse-YYYY-MM-DD.dump
```

## Releases

Pushing a tag `vX.Y.Z` (the version in `package.json`) runs `.github/workflows/release.yml`:

1. It builds the image on an arm64 runner and publishes `ghcr.io/chrismoussounda/status-pulse:X.Y.Z`
   and `:latest`.
2. Over SSH, it checks out the tag in `~/status-pulse` and runs
   `STATUSPULSE_VERSION=X.Y.Z docker compose up -d --pull always --no-build`: `migrate` runs first,
   and the new app starts only if it succeeded.
3. It waits until `APP_URL/api/healthz` reports the new version, and fails the run otherwise.

It needs the repository secrets `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY` (a key only for
deploys) and `DEPLOY_KNOWN_HOSTS` (`ssh-keyscan <host>`), and the `APP_URL` variable. The first
published package is private: make it public in its GitHub settings, or `docker login ghcr.io` on
the server.

**Rolling back:** on the server, `STATUSPULSE_VERSION=<older version> docker compose up -d`. A
release whose migration changed the database may need its backup restored too.
