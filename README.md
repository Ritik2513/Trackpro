# Trackpro

A multi-tenant affiliate tracking and performance marketing SaaS
platform built using an event-driven microservices architecture.

## Overview

Trackpro enables affiliate networks and marketing agencies to manage
advertisers, affiliates, offers, tracking links, conversions,
commissions, payouts, and performance analytics.

The platform is designed around tenant isolation, reliable conversion
attribution, independent service deployment, and scalable event processing.

## Architecture

The platform consists of six planned business microservices:

- Identity and Tenant Service
- Commercial Service
- Tracking Service
- Conversion Service
- Payout Service
- Analytics Service

Supporting components include a React web application, an API Gateway,
Nginx, PostgreSQL, Redis, and RabbitMQ.

Each business service owns its data and communicates through explicit
REST APIs and asynchronous business events.

See [Architecture Overview](docs/architecture/overview.md) for more details.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- TanStack Query
- Zustand
- Recharts

### Backend

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- Zod

### Infrastructure

- PostgreSQL
- Redis
- RabbitMQ
- Docker
- Docker Compose
- Nginx

### Engineering

- pnpm Workspaces
- ESLint
- Prettier
- Vitest
- Supertest
- Testcontainers
- GitHub Actions
- GitHub Container Registry
- OpenAPI
- AsyncAPI

## Prerequisites

- Node.js 24.24.0 or a compatible newer Node.js 24 release
- pnpm 10.34.7
- Git
- Docker with Docker Compose for infrastructure development

## Getting Started

Clone the repository or open an existing local checkout.

Install workspace dependencies:

```bash
pnpm install --frozen-lockfile
```

Verify the engineering configuration:

```bash
pnpm format:check
pnpm lint
```

## Repository Structure

```text
trackpro/
├── apps/                 # Deployable applications
├── packages/             # Shared internal packages
│   └── config/           # Shared engineering configurations
├── infrastructure/       # Infrastructure configuration
├── docs/                 # Technical documentation
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── tsconfig.base.json
├── eslint.config.mjs
└── README.md
```

Empty directories may not exist in a fresh Git checkout until their
first tracked files are introduced.

## Development Commands

| Command             | Description                               |
| ------------------- | ----------------------------------------- |
| `pnpm install`      | Install workspace dependencies            |
| `pnpm format`       | Format repository files                   |
| `pnpm format:check` | Verify formatting                         |
| `pnpm lint`         | Run repository-wide linting               |
| `pnpm lint:fix`     | Fix supported lint issues                 |
| `pnpm typecheck`    | Run workspace type checks                 |
| `pnpm build`        | Build workspace packages                  |
| `pnpm test`         | Run workspace tests                       |
| `pnpm dev`          | Start applicable development applications |
| `pnpm check`        | Run formatting, linting, and type checks  |

Application-specific commands become operational as executable
workspace applications are introduced.

## Architecture Decisions

Engineering and architectural decisions are documented using
Architecture Decision Records (ADRs).

See [Decision Index](docs/decisions/README.md).

## Development Status

The monorepo engineering foundation has been established.

Application services, infrastructure, and production deployment
are under development.

Current milestone: Project initialization.

Next milestone: Local infrastructure setup.

## Local Development Infrastructure

See [Local Infrastructure](docs/deployment/local-infrastructure.md)
for setup instructions, infrastructure commands and configuration.

## Backend Development

Start local infrastructure:

    pnpm infra:up

Start the Identity and Tenant Service:

    pnpm --filter @trackpro/identity-tenant-service dev

Health endpoints:

- GET http://127.0.0.1:4001/health/live
- GET http://127.0.0.1:4001/health/ready

Run workspace tests:

    pnpm test

Run engineering quality checks:

    pnpm check
    pnpm test
    pnpm build

## License

No open-source license has been granted.
