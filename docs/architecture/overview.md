# Architecture Overview

## Status

Architecture Baseline: v1.0

Status: Approved architecture; implementation in progress.

## Architecture Style

Trackpro follows an event-driven microservices architecture
organized within a single pnpm monorepo.

Each business service represents a distinct responsibility,
owns its persistent data, and is independently deployable.

## Business Services

| Service             | Responsibility                                               | Owned Database |
| ------------------- | ------------------------------------------------------------ | -------------- |
| Identity and Tenant | Users, authentication, tenants, memberships, roles           | identity_db    |
| Commercial          | Advertisers, affiliates, offers, campaigns, commission terms | commercial_db  |
| Tracking            | Tracking links, click recording, attribution, redirects      | tracking_db    |
| Conversion          | Postback authentication, conversion validation and lifecycle | conversion_db  |
| Payout              | Commission ledger, reversals, payout management              | payout_db      |
| Analytics           | Reporting projections, aggregates, performance analytics     | analytics_db   |

## Supporting Components

- React web application for role-based dashboards.
- Nginx as the public reverse proxy.
- Express API Gateway for authenticated dashboard requests.
- PostgreSQL for durable service-owned data.
- Redis for sessions, caching, rate limiting, and ephemeral messaging.
- RabbitMQ for durable asynchronous business events.

## Communication

Synchronous REST communication is used when an immediate response
is required.

Asynchronous business events are used for workflows that do not
require an immediate response from downstream services.

Services must not directly access another service's database
or import another service's internal implementation.

## Data Ownership

The initial deployment uses one PostgreSQL instance with separate
logical databases and credentials for each business service.

Each service independently manages its database schema and migrations.

Cross-service database joins and foreign keys are prohibited.

## Multi-Tenancy

Users may belong to multiple tenants through tenant memberships.

Tenant-level roles include:

- OWNER
- ADMIN
- AFFILIATE
- ADVERTISER

Tenant context must be derived from authenticated and authorized
membership information.

Client-provided tenant identifiers must never be trusted without
server-side authorization.

## Authentication

Browser authentication uses server-managed sessions with opaque
session identifiers stored in secure HttpOnly cookies.

Redis stores active session data.

State-changing browser requests require appropriate CSRF protection.

Internal service communication uses authenticated service identities
and short-lived signed tokens where required.

## Tracking Reliability

Tracking requests must persist the minimal click record and its
transactional outbox event before returning a successful redirect.

Tracking maintains local offer and participation projections
to avoid synchronous Commercial Service calls on every click.

## Event Reliability

RabbitMQ provides durable asynchronous business messaging.

The reliability model includes:

- Transactional outbox.
- Publisher confirmations.
- Persistent messages and durable queues.
- At-least-once event delivery.
- Idempotent consumers.
- Bounded retries with backoff.
- Dead-letter queues.

Exactly-once delivery is not assumed.

## Financial Integrity

Commission terms are versioned and associated with click attribution.

Financial records use an immutable ledger with compensating entries
for reversals.

The initial MVP supports INR settlement and manual payout recording.

## Deployment Strategy

Local development uses Docker Compose.

The initial production deployment targets a VPS or managed
container environment.

Kubernetes and Terraform are deferred until operational requirements
justify their introduction.

## Engineering Principles

- Explicit service boundaries.
- Independent service data ownership.
- Secure tenant isolation.
- Reliable event processing.
- Automated testing.
- Reproducible dependency installation.
- Progressive observability.
- Incremental implementation and documentation.

## Implementation Status

The monorepo and shared engineering configuration are implemented.

Business services and infrastructure described in this document
represent the approved target architecture, not currently running services.
