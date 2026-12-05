# Docker Compose deployment

This project deploys the existing Spring services, MySQL, and the React frontend with Docker Compose. Kubernetes is not required.

## Prepare the server

Use a Linux VPS with Docker Engine and the Docker Compose plugin installed. Point a domain's DNS A/AAAA record at the server. Allow inbound TCP ports 80 and 443 for HTTPS, and allow SSH only from addresses you trust. Keep the database and backend service ports private; Compose does not publish them to the host.

## Configure secrets

In the project directory, copy `.env.example` to `.env` and set unique, strong values for `DB_PASSWORD`, `APP_JWT_SECRET`, and `ADMIN_PASSWORD`. Keep `APP_JWT_SECRET` stable after launch: all token-verifying services use it, and changing it invalidates existing login tokens. `.env` is ignored by Git and must stay private.

Set `APP_DOMAIN` to the DNS name pointing at your server, set `APP_PORT=8088` (or another free host port), and leave `APP_BIND=127.0.0.1`. The frontend is bound to loopback. The included Caddy Compose override terminates HTTPS and obtains/renews certificates automatically when the domain points to the server and inbound ports 80/443 are open.

## Start the application

```sh
docker compose config --quiet
docker compose -f docker-compose.yml -f docker-compose.https.yml config --quiet
docker compose -f docker-compose.yml -f docker-compose.https.yml up --build -d
docker compose -f docker-compose.yml -f docker-compose.https.yml ps
docker compose -f docker-compose.yml -f docker-compose.https.yml logs --tail=100
```

Wait for MySQL to report healthy and all application containers to remain running. Open `https://YOUR_DOMAIN` and check `https://YOUR_DOMAIN/api/pets` to verify the frontend and API through the TLS proxy. For local-only runs without Caddy, use `docker compose up --build -d` and visit `http://localhost:8088`.

For a routine restart or code update:

```sh
docker compose -f docker-compose.yml -f docker-compose.https.yml up --build -d
```

To stop the application without deleting stored data:

```sh
docker compose -f docker-compose.yml -f docker-compose.https.yml down
```

The `mysql-data`, `caddy-data`, and `caddy-config` volumes contain database or certificate state and are retained by `docker compose down`. **Do not use `docker compose down -v`** unless you intend to permanently delete that state.

## Existing database volumes

MySQL records its root password when the data volume is first initialized. Changing `DB_PASSWORD` in `.env` later does not change the password stored inside that volume. Use the original password for that existing volume, or perform an intentional MySQL password change while connected with valid current credentials. Never delete the volume just to resolve an access-denied error.

The services currently use the MySQL root account on the private Compose network to preserve the project's existing database setup. MySQL itself has no published host port. For a higher-security production environment, migrate the services to a dedicated database account with privileges limited to the six application schemas.

## Database backups

Back up MySQL regularly and store backups outside the VPS. Example (prompts for the root password without putting it in the command line):

```sh
docker compose -f docker-compose.yml -f docker-compose.https.yml exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump -uroot --all-databases' > pet-adoption-backup.sql
```

Test restoring a backup on a separate database before relying on it.
