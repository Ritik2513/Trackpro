# Local Infrastructure

Trackpro uses Docker Compose to provide reproducible local development infrastructure.

## Components

| Component  | Image                   | Purpose                                             |
| ---------- | ----------------------- | --------------------------------------------------- |
| PostgreSQL | postgres:17-bookworm    | Service-owned business databases                    |
| Redis      | redis:7.4-bookworm      | Sessions, caching and background job infrastructure |
| RabbitMQ   | rabbitmq:4.2-management | Asynchronous business event delivery                |

## Setup

1. Copy `.env.example` to `.env`.
2. Replace all password placeholders with secure local credentials.
3. Run `pnpm install --frozen-lockfile`.
4. Run `pnpm infra:setup`.
5. Run `pnpm infra:ps` to verify infrastructure health.

## Infrastructure Commands

| Command                   | Description                                          |
| ------------------------- | ---------------------------------------------------- |
| `pnpm infra:setup`        | Start infrastructure and provision service databases |
| `pnpm infra:up`           | Start infrastructure and wait for health checks      |
| `pnpm infra:down`         | Remove containers while preserving named volumes     |
| `pnpm infra:stop`         | Stop infrastructure                                  |
| `pnpm infra:ps`           | Display container status                             |
| `pnpm infra:logs`         | Follow infrastructure logs                           |
| `pnpm infra:config`       | Validate Compose configuration                       |
| `pnpm infra:db:provision` | Provision and reconcile service databases            |

## Database Ownership

Each business microservice owns a dedicated PostgreSQL database and login role. Cross-service database access is prohibited.

## Networking

Infrastructure containers communicate through the Trackpro Docker bridge network. Applications running directly on the host use published loopback ports. Containerized applications use Compose service names.

## RabbitMQ

The local management interface is available at http://localhost:15672 by default. The development virtual host is `trackpro`.

## Persistence

PostgreSQL, Redis and RabbitMQ use named Docker volumes. Container replacement does not normally delete these volumes.

Never execute `docker compose down -v` unless intentional data deletion is required.

## Security

- Actual credentials are stored in ignored local environment files.
- Infrastructure ports are bound to the host loopback interface.
- Application services must not use PostgreSQL administrator credentials.
- Production secrets, TLS, restricted broker credentials, backups and high availability require additional configuration.

## Limitations

The local infrastructure is intended for development. It does not provide production high availability, automated backups or disaster recovery guarantees.
