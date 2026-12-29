<div align="center">

# Bun + Hono Boilerplate

Lightweight, modular REST API starter built on the Bun runtime, the Hono framework, Drizzle ORM (PostgreSQL), Zod validation, and a clean service/controller pattern. Includes pagination, structured error handling, logging, secure headers, CORS, and formatting/linting via Biome with optional Git hooks via Lefthook.

</div>

## Table of Contents
1. Overview
2. Tech Stack & Features
3. Directory Structure
4. Architecture
5. Getting Started
6. Environment Variables
7. Scripts
8. Database & Migrations (Drizzle)
9. HTTP Lifecycle & Middlewares
10. Validation Pattern (Zod)
11. Error Handling & Response Format
12. Pagination
13. Module Generator
14. Manual Module Creation
15. Logging
16. Roadmap / Next Steps
17. Contributing

---

## 1. Overview
This boilerplate is designed to help you build APIs quickly with type safety and clear separation of concerns:

**Layered architecture with manual DI:**
- **Route layer** — Hono route definitions, imports controller from the DI container.
- **Container layer** (`src/framework/containers/`) — Manual DI composition root. Wires `db → repository → service → controller` for each module. No framework, explicit instantiation.
- **Controller layer** — Request handling, validation, response formatting. Class-based with constructor injection.
- **Service layer** — Business logic orchestration. Depends on repository and optionally on client interfaces from other modules.
- **Repository layer** — Data access via Drizzle ORM. Injected with `Db` type.
- **Client layer** — Interface + implementation pattern for cross-module communication. Modules depend on interfaces, not concrete implementations.

**Key patterns:**
- Every module is self-contained under `src/modules/<name>/`.
- Dependency injection is manual and explicit — no magic, no framework.
- Cross-module dependencies use interfaces (`client.ts`) so modules stay decoupled and testable.
- Plop.js generator scaffolds a complete module with one command.

## 2. Tech Stack & Features
- Runtime: Bun
- Framework: Hono (fast, minimal)
- ORM: Drizzle ORM (PostgreSQL) + generated SQL migrations
- Validation: Zod + `@hono/zod-validator`
- Database Pool: `pg`
- Formatting/Linting: Biome
- Git Hooks (optional): Lefthook (`prepare:install` script)
- Dependency Injection: Manual, explicit DI via containers (`src/framework/containers/`) — no framework overhead
- Error Handling: Custom error classes (`ClientError`, `ConflictError`, etc.) + unified handler
- Pagination: Query param validator + meta generator
- Security: `secure-headers`, CORS configuration
- Logging: Simple per-request timing & metadata

## 3. Directory Structure

```
.
├── drizzle/                # Generated SQL migrations & metadata
├── generators/             # Plop.js templates for module scaffolding
├── src/                    # Application source code
│   ├── config/             # Runtime/service configs (db, app)
│   ├── shared/             # Shared cross-cutting concerns
│   │   ├── constants/       #   Static constant maps (errors, etc.)
│   │   ├── exceptions/      #   Custom error classes (ClientError, NotFoundError, etc.)
│   │   ├── types/           #   Shared types (database, error)
│   │   └── utils/           #   Helpers (pagination, response, database)
│   │       ├── helpers/     #     pagination.ts, response.ts, schema.ts, database.ts
│   │       └── validators/  #     paginationParams.ts (shared validators)
│   ├── framework/           # Hono infrastructure
│   │   ├── containers/      #   DI composition root (one file per module)
│   │   │   ├── project.ts   #     db → ProjectRepo → ProjectSvc → ProjectCtrl
│   │   │   └── user.ts      #     db → UserRepo → (UserSvc + ProjectClient) → UserCtrl
│   │   ├── middlewares/     #   Global/request middlewares (CORS, log, rate-limit, validation)
│   │   └── routes/          #   API composition layer (registers module routes)
│   ├── modules/             # Feature modules (domain isolated)
│   │   ├── project/        #   Example: projects module
│   │   │   ├── schema.ts         # Drizzle table definition
│   │   │   ├── types.ts          # Domain types (Project, GetProjectsParams)
│   │   │   ├── validator.ts      # Zod payload/query validators
│   │   │   ├── repository.ts     # Data access (injected with Db)
│   │   │   ├── service.ts        # Business logic (injected with Repository)
│   │   │   ├── controller.ts     # Request handlers (injected with Service)
│   │   │   ├── client.ts         # Interface for cross-module consumption
│   │   │   ├── client.impl.ts    # Implementation wrapping the service
│   │   │   └── route.ts          # Hono route bindings (imports from container)
│   │   └── user/           #   Example: users module (depends on project client)
│   │       └── ...               # Same structure as project module
│   ├── schemas/            # Re-export all table schemas for Drizzle
│   ├── seed/               # Database seeding scripts
│   └── index.ts            # Hono app setup & export
├── .env.example            # Template of required env vars
├── biome.json              # Biome formatter/linter config
├── docker-compose.yml      # Optional service orchestration
├── Dockerfile              # Container image definition
├── drizzle.config.ts       # Drizzle migration generation config
├── lefthook.yml            # Git hooks configuration
├── package.json            # Dependencies & scripts
├── plopfile.js             # Module generator configuration
└── tsconfig.json           # TypeScript compiler options
```

## Architecture

### Request Flow

```mermaid
flowchart TB
    subgraph IN["Incoming"]
        REQ["HTTP Request /api/v1/projects"]
    end

    subgraph APP["Hono App Layer"]
        MW["Middlewares"]
        RTR["framework/routes/v1.ts\nModule Route Registration"]
    end

    subgraph CONTAINER["src/framework/containers/ — DI Composition Root"]
        CT["framework/containers/project.ts\n\nconst repo = new ProjectRepository(db)\nconst svc  = new ProjectService(repo)\nconst ctrl = new ProjectController(svc)\n\nexport { ctrl as projectController }"]
    end

    subgraph MODULE["src/modules/project/ — Module Internals"]
        direction TB
        RT["route.ts\nimport { projectController }\nfrom @/framework/containers/project"]
        CO["controller.ts\nclass ProjectController\nconstructor(service: ProjectService)"]
        SV["service.ts\nclass ProjectService\nconstructor(repo: ProjectRepository)"]
        RP["repository.ts\nclass ProjectRepository\nconstructor(db: Db)"]
    end

    subgraph DATA["Data Layer"]
        SC["schema.ts\nDrizzle pgTable definition"]
        SCH_REG["schemas/index.ts\nRe-exports all table schemas"]
        DB[("PostgreSQL\nvia Drizzle ORM")]
    end

    REQ --> MW --> RTR
    RTR --> RT
    RT --> CT
    CT --> CO --> SV --> RP
    RP --> DB
    SC --> SCH_REG --> DB
```

### Cross-Module Communication

```mermaid
flowchart LR
    subgraph MOD_A["Module: user"]
        U_SVC["UserService\nconstructor(repo, projectClient)"]
        U_REPO["UserRepository"]
    end

    subgraph CLIENT["Client Interface Pattern"]
        PCI["ProjectClient\n(interface in project/client.ts)\n\ngetAll(params): Promise<...>"]
        PCIM["ClientProjectImpl\n(implements ProjectClient)\n\nwraps ProjectService"]
    end

    subgraph MOD_B["Module: project"]
        P_SVC["ProjectService"]
        P_REPO["ProjectRepository"]
    end

    U_SVC -->|"owns"| U_REPO
    U_SVC -->|"depends on"| PCI
    PCIM -->|"implements"| PCI
    PCIM -->|"delegates to"| P_SVC
    P_SVC --> P_REPO

    style PCI fill:#2196F3,stroke:#333,stroke-width:2px
    style PCIM fill:#2196F3,stroke:#333,stroke-width:2px
```

**Key insight:** `UserService` depends on `ProjectClient` (interface), never on `ProjectService` (concrete). The DI container wires `ClientProjectImpl`, which wraps `ProjectService`. This keeps modules decoupled — you can swap the implementation for tests, mocks, or a different data source without touching `UserService`.

### Layer Responsibilities

| Layer | File | Responsibility |
|-------|------|----------------|
| Route | `route.ts` | Hono endpoint definitions. Imports controller from container. **No logic.** |
| Container | `src/framework/containers/<module>.ts` | Manual DI wiring. Instantiates and wires the full dependency chain. |
| Controller | `controller.ts` | HTTP concerns: validation, request parsing, response formatting. Delegates to service. |
| Service | `service.ts` | Business logic orchestration. Depends on repository + optional clients from other modules. |
| Repository | `repository.ts` | Data access via Drizzle. Injected with `Db` type. Returns domain types. |
| Client | `client.ts` / `client.impl.ts` | Interface + implementation for cross-module access. Enables dependency inversion. |
| Types | `types.ts` | Domain types (`InferSelectModel`), param types, payload types. |
| Schema | `schema.ts` | Drizzle `pgTable` definition. Re-exported via `src/schemas/index.ts`. |
| Validator | `validator.ts` | Zod schemas + `validationMiddleware` wrappers. |

## 5. Getting Started
Prerequisites:
- Bun installed: https://bun.sh
- PostgreSQL 18+ running locally (or via Docker); ids use the native `uuidv7()`.

Install dependencies:
```sh
bun install
```

Run development server (hot reload & `.env` loading):
```sh
bun dev
```
Default port fallback is `5000` if `PORT` is not set. Open: `http://localhost:<PORT>/api/v1/projects`.

## 6. Environment Variables
Create a `.env` file in the project root (same level as `package.json`). Required variables used in code:
```
PORT=5000
DATABASE_URL=postgres://your_user:your_password@localhost:5432/your_database
ALLOWED_CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```
Adjust CORS origins as needed. Empty `ALLOWED_CORS_ORIGINS` allows none.

Behind a proxy, set `CLIENT_IP_HEADER` (e.g. `x-forwarded-for`) and `TRUSTED_PROXY_HOPS`. Otherwise every visitor shares the proxy's IP and one rate limit.

`docker-compose.yml` also reads `PG_USER`, `PG_PASSWORD`, `PG_DATABASE` and `PG_PORT` (host port, default `5432`). If a local PostgreSQL already uses 5432, set another `PG_PORT` and use the same port in `DATABASE_URL`.

## 7. Scripts
From `package.json`:
| Script | Purpose |
|--------|---------|
| `dev` | Start dev server with hot reload |
| `prepare:install` | Install Lefthook git hooks |
| `biome:format` | Format code (in-place) |
| `biome:lint` | Lint and auto-fix |
| `biome:check` | Combined checks |
| `typecheck` | Type check with TypeScript |
| `test` | Run unit tests |
| `db:generate` | Generate migrations from schema changes |
| `db:migrate` | Apply pending migrations to the database |
| `db:seed` | Seed the database |
| `generate` | Interactive module generator (Plop) |
| `generate:module:all` | Generate module with all files (non-interactive) |
| `generate:route` | Register the route of an existing module |
| `generate:schema` | Register the schema of an existing module |

## 8. Database & Migrations (Drizzle)
Workflow:
1. Define / modify table schemas in `src/modules/<module>/schema.ts` using `pgTable`.
2. Ensure schema is exported via `src/schemas/index.ts` (re-export new table).
3. Generate SQL migration: `bun run db:generate --name=<name-of-migration>` (writes files under `drizzle/`).
4. Apply migration: `bun run db:migrate`.
5. Use `db` from `src/config/db.ts` inside services.

Drizzle folder note:
The `drizzle/` directory included in this boilerplate is only an example snapshot (initial migration + meta). If you are starting a brand‑new project you can safely remove it and regenerate fresh migrations.

Then recreate after defining your schemas:
```sh
bun run db:generate --name=init
bun run db:migrate
```
Drizzle will rebuild the folder with new migration SQL and metadata. Avoid manually editing files inside `drizzle/`; always regenerate via the CLI for consistency.

Helper snippets:
```ts
// Example base columns from helpers/schema.ts
export const baseColumns = {
  ...timestamps,
  id: uuid('id').default(sql`uuidv7()`).primaryKey()
};
```

## 9. HTTP Lifecycle & Middlewares
Global middlewares in `src/index.ts`:
- `secureHeaders()` sets common security headers.
- `trimTrailingSlash()` normalizes URL paths.
- `logMiddleware` logs request meta & duration.
Error handling:
- `notFound` -> returns standardized 404 JSON.
- `onError` -> delegates to `errorHandler` (client vs server errors).

## 10. Validation Pattern (Zod)
- Use Zod schemas + `validationMiddleware(target, schema)` wrapper (`middlewares/validation.ts`).
- Attach validators in controllers via `createFactory().createHandlers(<validator>, async (c) => { ... })`.
- Example pagination query validator (`utils/validators/paginationParams.ts`) transforms strings to numbers and enforces positivity.
- On failure, a `ValidationError` with type `VALIDATION` is thrown and serialized.

## 11. Error Handling & Response Format
Error classes under `src/shared/exceptions/` unify patterns (e.g., `ConflictError`, `NotFoundError`).
`errorHandler` distinguishes:
- Client-side known errors (status + type + optional `validations`).
- Server errors (hidden stack in production).

Response helpers in `utils/helpers/response.ts`:
```jsonc
// successResponse
{
	"success": true,
	"message": "Success create project",
	"data": { "project": { /* ... */ } },
	"meta": { "pagination": { /* optional */ } }
}
// clientErrorResponse
{
	"success": false,
	"message": "Validation error",
	"type": "VALIDATION",
	"validations": { "name": "Required" }
}
```

## 12. Pagination
- Validator: `zPaginationParamsValidator` (query params `page`, `limit` default to 1 / 10).
- Helper `getPaginationFromQuery(c)` returns `{ page, limit }`.
- Meta via `generatePaginationMetaResponse` -> `{ page, limit, total, totalPages }`.
Usage in controller:
```ts
const pagination = getPaginationFromQuery(c); // derived from validated query
```

## 13. Module Generator
Generate a complete module with all files using Plop.js.

### Commands
```sh
# Interactive mode (select files to generate)
bun run generate

# Non-interactive mode (generates all files)
bun run generate:module:all <name>

# Examples
bun run generate:module:all user
bun run generate:module:all productCategory
```

### Generated Structure
For `bun run generate:module:all user`, creates:
```
src/framework/containers/
└── user.ts                # DI wiring (db → repo → svc → ctrl)
src/modules/user/
├── schema.ts              # Drizzle table (auto-exported to schemas/)
├── types.ts               # User type + GetUsersParams
├── validator.ts           # payloadCreateUserValidator
├── repository.ts          # UserRepository(db) — data access
├── service.ts             # UserService(repository) — business logic
├── controller.ts          # UserController(service) — request handlers
├── client.ts              # UserClient interface
├── client.impl.ts         # ClientUserImpl — wraps service
└── route.ts               # GET / endpoint (auto-registered in routes/v1.ts)
```

### After Generation
Routes and schemas are auto-registered! Just generate migration:
```sh
bun db:generate --name=create-user-table
bun db:migrate
```

## 14. Manual Module Creation (Alternative)
If you prefer to create modules manually, see the pattern in `src/modules/project/`.

## 15. Logging
`logMiddleware` logs each request: timestamp, IP, method, path, status, duration, user agent, referer. Replace or extend with structured logging (e.g., pino) as needed.

## 16. Roadmap / Next Steps
- Add authentication/authorization layers (middleware + JWT helpers).
- Introduce OpenAPI spec generation.
- Add integration tests against a test database (unit tests run with `bun test`).
- Containerize Postgres + service with `docker-compose.yml`.
- Add caching (Redis) or rate limiting.

## 17. Contributing
Follow these guidelines to keep the codebase consistent and maintainable.

Core Principles:
- Keep modules isolated: a module folder encapsulates schema, types, validator, repository, service, controller, client, and route.
- Use constructor injection everywhere — services receive repositories, controllers receive services. Never instantiate dependencies inside a class.
- Cross-module communication uses client interfaces (`client.ts`), not direct service imports.
- Wire dependencies in `src/framework/containers/<module>.ts` — routes import from containers, never construct objects themselves.
- Reuse shared helpers (`utils/helpers`) instead of duplicating logic.

Development Workflow:
1. Fork or create a feature branch from `main` (e.g. `feature/tasks-module`).
2. Run `bun install` then `bun biome:check` to ensure formatting & linting passes.
3. Generate a new module: `bun run generate:module:all <name>` — or create files manually following the project module pattern.
4. Export new schemas via `src/schemas/index.ts` (auto-done by generator).
5. Create the DI container at `src/framework/containers/<name>.ts` (auto-done by generator).
6. Generate & apply migrations:
	```sh
	bun db:generate --name=<short-migration-name>
	bun db:migrate
	```
7. Update README if you introduce new conventions or environment variables.
8. Run `bun test`. Put new tests in the module's `__tests__/` folder.
9. Open a Pull Request with a clear summary and checklist.

Commit Message Convention:
- Use concise present tense: `add tasks module pagination`, `fix conflict error mapping`.
- Prefix optional scopes: `feat(tasks): add create endpoint` / `fix(db): handle unique violation`.

Branch Naming:
- `feat/<module>-<short-desc>` for new features.
- `fix/<issue-ref>` for bug fixes.
- `chore/<task>` for maintenance (deps, formatting).

Code Style:
- Run `bun biome:check` before committing.
- Avoid large, multi-purpose commits; keep changes focused.
- Prefer explicit function and variable names; avoid one-letter identifiers.

Error Handling:
- Throw specific custom errors (`ConflictError`, `NotFoundError`, etc.) rather than generic `Error` for predictable responses.
- Validation errors must use the `validationMiddleware` pattern to ensure consistent JSON structure.

Migrations:
- Never edit existing migration SQL after it has been committed; create a new one instead.
- Use descriptive names (`add-tasks-table`, `add-index-projects-name`).

Security & Secrets:
- Do not commit `.env`; update `.env.example` when adding required variables.
- Sanitize logs (avoid dumping credentials) — current logger is simple; extend when needed.

Pull Request Template (suggested):
```
## Summary
Short description of the change.

## Changes
- List key modifications.

## New Migrations
- <file-name.sql>

## Validation
- [ ] biome:check passes
- [ ] migrations applied locally
- [ ] endpoints manually tested

## Screenshots / Logs (optional)

## Follow-up
Any next steps or related TODOs.
```

Need Help?
- Open an issue describing the problem or enhancement with context and expected outcome.

## Quick Reference
```sh
# Install deps
bun install
# Run dev server
bun dev
# Format & lint
bun biome:check
# Generate & apply migrations
bun db:generate
bun db:migrate
# Generate new module
bun run generate:module:all <name>
```

---
Feel free to tailor sections further to project-specific needs.
