# Self-hosting StatusPulse

On Vercel, an outside cron wakes the app every 5 minutes, and that keeps a serverless database
awake all day. On one small server, the app runs its own checks every minute instead, next to its
own Postgres. `deploy/compose.yaml` runs:

| Service    | What it does                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| `caddy`    | HTTPS for `DOMAIN` (Let's Encrypt), in front of the app                                                                     |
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

## 2. Configure and start

```sh
git clone https://github.com/chrismoussounda/status-pulse.git && cd status-pulse/deploy
cp .env.example .env   # fill in DOMAIN, POSTGRES_PASSWORD, NEXTAUTH_SECRET; the rest has defaults
GIT_COMMIT=$(git rev-parse --short HEAD) docker compose up -d --build
docker compose ps      # app "healthy", migrate "exited (0)"
```

Until the DNS points here, Caddy can't get a certificate; check the app from the server with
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

## Updating

```sh
git pull && GIT_COMMIT=$(git rev-parse --short HEAD) docker compose up -d --build
```
