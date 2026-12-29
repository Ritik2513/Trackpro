# ADR-001: Monorepo and Engineering Tooling

## Status

Accepted

## Date

2026-12-29

## Context

Trackpro consists of multiple independently deployable
microservices, a frontend application, an API Gateway,
and reusable internal packages.

The project requires consistent dependency management,
reproducible installations, shared engineering standards,
and efficient development across multiple applications.

The initial development team consists of a single developer.

Engineering tooling should minimize operational complexity
while preserving future scalability.

## Alternatives Considered

### Polyrepo Architecture

Maintain a separate Git repository for each service.

Advantages:

- Strong repository-level isolation.
- Independent repository permissions.
- Separate release workflows.

Disadvantages:

- Increased repository management overhead.
- More complex shared package distribution.
- Difficult cross-service contract changes.
- Additional CI/CD configuration.

### npm Workspaces

Use npm for monorepo package management.

Advantages:

- Included with Node.js.
- Native workspace support.
- Familiar ecosystem.

Disadvantages:

- Different dependency storage and isolation characteristics.
- Less convenient for our selected workspace dependency workflow.

### pnpm Workspaces

Use pnpm for monorepo package management.

Advantages:

- Efficient content-addressable dependency storage.
- Explicit workspace dependency protocol.
- Package filtering.
- Shared lockfile.
- Isolated dependency layout.

Disadvantages:

- Requires an additional package manager.
- Some third-party tools may assume a flat dependency layout.
- Developers must understand workspace linking.

### Advanced Monorepo Orchestration

Introduce Nx or Turborepo from the beginning.

Advantages:

- Advanced task orchestration.
- Build caching.
- Improved optimization for larger repositories.

Disadvantages:

- Additional configuration and learning overhead.
- Premature complexity for the initial project size.

## Decision

Trackpro will use a single Git monorepo managed with pnpm workspaces.

The initial engineering baseline includes:

- Node.js 24 LTS.
- pnpm 10.34.7.
- TypeScript with strict compiler settings.
- ES Modules for backend applications.
- NodeNext module resolution for backend applications.
- Bundler module resolution for frontend applications.
- ESLint flat configuration.
- Prettier for automated formatting.
- EditorConfig and Git attributes for file consistency.
- Exact direct dependency versions.
- A shared pnpm lockfile.
- Native pnpm workspace scripts.
- Internal packages under the @offerly namespace.

Shared engineering configurations are maintained in
packages/config and exposed through explicit package exports.

Application runtime dependencies must be declared in the
applications that use them.

Shared packages must not contain service-specific business logic.

Nx and Turborepo are deferred until justified by measured
engineering requirements.

## Consequences

### Positive

- Consistent engineering standards across applications.
- Reproducible dependency resolution.
- Efficient local package linking.
- Simplified repository management.
- Atomic changes across shared contracts and consumers.
- Independent application build and deployment boundaries.

### Negative

- Shared configuration changes can affect multiple applications.
- CI/CD must account for workspace dependency relationships.
- Repository growth may increase build and validation times.
- Shared packages require disciplined ownership boundaries.

## Verification

The engineering foundation was verified locally using:

- Workspace discovery and package filtering.
- Local workspace dependency resolution.
- Shared TypeScript configuration inheritance.
- TypeScript compilation.
- Node.js ESM execution.
- ESLint rule enforcement.
- Prettier formatting.
- Workspace script execution.
- Failure propagation.
- Frozen-lockfile installation.
- Git ignore rule verification.

Temporary verification applications were removed after testing.

## Reconsideration Criteria

Revisit the tooling strategy if:

- CI execution times become excessive.
- Build caching becomes necessary.
- Workspace dependency graphs become difficult to manage.
- Independent team ownership requires stronger repository isolation.
- Current tooling no longer receives appropriate maintenance.
