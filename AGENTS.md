# AGENTS.md — Bun + Hono Boilerplate

> AI agent instructions for working on this project.  
> Read this BEFORE writing any code.

---

## 1. Project Overview

| Item | Detail |
|------|--------|
| Runtime | Bun |
| Framework | Hono (fast, minimal) |
| ORM | Drizzle ORM (PostgreSQL) |
| Validation | Zod + `@hono/zod-validator` |
| Linting | Biome |
| DI | Manual, explicit via `src/framework/containers/` |
| Module gen | Plop.js (`bun run generate:module:all <name>`) |
| Entry point | `src/index.ts` |
| Route root | `/api/v1/*` (`src/framework/routes/api.ts` mounts one sub-app per version, e.g. `v1.ts`) |

---

## 2. Architecture (IMPORTANT — read before any change)

```
HTTP Request
  → Middlewares (CORS, Security, Logging, Rate Limit)
    → routes/api.ts (`/api` + version mount) → routes/v1.ts (module route registration)
      → src/modules/<name>/route.ts (Hono endpoint, imports from container)
        → src/framework/containers/<name>.ts (DI composition root)
          → controller.ts (class, injected service)
            → service.ts (class, injected repository + optional clients)
              → repository.ts (class, injected Db)
                → schema.ts (Drizzle pgTable)
                  → PostgreSQL
```

### Layer Rules

| Layer | File | Can import from | Must NOT |
|-------|------|----------------|-----------|
| Route | `route.ts` | `@/framework/containers/<module>` | Never construct objects directly |
| Container | `src/framework/containers/<name>.ts` | `@/config/db`, `@/modules/<name>/*` | Only wiring, no logic |
| Controller | `controller.ts` | local `./service`, `@/shared/utils/*` | No DB access, no context in service |
| Service | `service.ts` | local `./repository`, other module's `client.ts` | No direct Hono Context usage |
| Repository | `repository.ts` | local `./schema`, `./types`, `@/config/db`, `@/shared/utils/*` | Only Drizzle queries |

### Dependency Injection Pattern

Every class uses constructor injection:

```ts
// ✅ CORRECT — all dependencies injected
export default class ProjectService {
    constructor(private readonly repository: ProjectRepository) {}
    async getAll(params: GetProjectsParams) { ... }
}

// ❌ WRONG — direct import of db or hardcoded instantiation
export class ProjectService {
    async getAll() {
        return db.select().from(projectsTable); // never do this
    }
}
```

### Container Pattern

Every module has a container at `src/framework/containers/<moduleName>.ts`:

```ts
import { db } from '@/config/db';
import ProjectController from '@/modules/project/controller';
import ProjectRepository from '@/modules/project/repository';
import ProjectService from '@/modules/project/service';

const projectRepository = new ProjectRepository(db);
const projectService = new ProjectService(projectRepository);
const projectController = new ProjectController(projectService);

export { projectController };
```

---

## 3. Module File Structure

Every module under `src/modules/<name>/` contains:

| File | Purpose | Required? |
|------|---------|-----------|
| `schema.ts` | Drizzle `pgTable` definition | Yes |
| `types.ts` | Domain types + param types | Yes |
| `validator.ts` | Zod schemas + validation middleware | Yes |
| `repository.ts` | `class <Name>Repository` — DB queries | Yes |
| `service.ts` | `class <Name>Service` — business logic | Yes |
| `controller.ts` | `class <Name>Controller` — request handlers | Yes |
| `client.ts` | `interface <Name>Client` — cross-module API | If consumed externally |
| `client.impl.ts` | `class Client<Name>Impl` — wraps service | If consumed externally |
| `route.ts` | Hono route definitions | Yes |

**No `index.ts` barrel exports.** Removed in current architecture.

---

## 4. Adding a New Module

### Using the generator (recommended):

```sh
bun run generate:module:all <moduleName>  # camelCase, e.g. product, orderItem
```

This creates:
- `src/modules/<name>/schema.ts` → auto-registered in `src/schemas/index.ts`
- `src/modules/<name>/types.ts`
- `src/modules/<name>/validator.ts`
- `src/modules/<name>/repository.ts`
- `src/modules/<name>/service.ts`
- `src/modules/<name>/controller.ts`
- `src/modules/<name>/client.ts`
- `src/modules/<name>/client.impl.ts`
- `src/modules/<name>/route.ts` → auto-registered in `src/framework/routes/v1.ts`
- `src/framework/containers/<name>.ts`

The generated files are formatted with Biome. To register files you wrote by hand, run `bun run generate:route <name>` or `bun run generate:schema <name>`.

New routes go to the version set by `API_VERSION` in `generators/register.js`.

Then generate and apply migrations:

```sh
bun db:generate --name=create-<name>-table
bun db:migrate
```

### Manually:

Follow the exact structure of `src/modules/project/`. Copy the patterns exactly.

---

## 5. Naming Conventions

### Files

| Rule | Example |
|------|---------|
| Module directory | `camelCase`: `product`, `orderItem` |
| Files within module | `lowercase.ts`: `schema.ts`, `service.ts` |

### Classes

| Rule | Example |
|------|---------|
| Controller | `PascalCaseController`: `ProjectController` |
| Service | `PascalCaseService`: `ProjectService` |
| Repository | `PascalCaseRepository`: `ProjectRepository` |
| Client interface | `PascalCaseClient`: `ProjectClient` |
| Client implementation | `ClientPascalCaseImpl`: `ClientProjectImpl` |

### Variables

| Rule | Example |
|------|---------|
| Route variable | `camelCaseRoute`: `projectRoute` |
| Controller instance | `camelCaseController`: `projectController` |
| Service instance | `camelCaseService`: `projectService` |
| Repository instance | `camelCaseRepository`: `projectRepository` |
| Table variable | `camelCaseTable`: `projectsTable`, `userTable` |
| List variables | plural `camelCase`: `projects`, `users` |

### Database

| Rule | Example |
|------|---------|
| Table name | `snakeCase` or plural: `'projects'`, `'user'` |
| Column name | `snake_case`: `user_id`, `created_at` |
| Index name | `table_column_idx`: `projects_name_idx` |
| Migration name | `kebab-case`: `create-tasks-table` |

### Validators

| Rule | Example |
|------|---------|
| Zod schema | `payload<Action><Name>Validator`: `payloadCreateProjectValidator` |
| Middleware wrapper | `zPayload<Action><Name>Validator`: `zPayloadCreateProjectValidator` |

---

## 6. Cross-Module Communication (CRITICAL)

### The Rule

**Module A can ONLY import from module B through these files:**

| Allowed | Reason |
|---------|--------|
| `client.ts` | Interface — dependency inversion |
| `types.ts` | Domain types |
| `schema.ts` | Table definitions (for relations) |

**Module A MUST NEVER import from module B's:**

| Forbidden | Why |
|-----------|-----|
| `service.ts` | Bypasses DI and client interface |
| `repository.ts` | Bypasses DI |
| `controller.ts` | Bypasses DI |
| `route.ts` | Bypasses all layers |
| `validator.ts` | Should be local |
| `client.impl.ts` | Implementation detail |

### Pattern

```ts
// ✅ users module importing from projects module
// modules/user/service.ts
import ProjectClient from '../project/client';    // interface — allowed
import type { Project } from '../project/types';   // domain type — allowed

// ❌ NEVER do this
import ProjectService from '../project/service';     // dependency-cruiser will ERROR
import ProjectRepository from '../project/repository'; // dependency-cruiser will ERROR
```

### Enforcement

`dependency-cruiser` enforces this at pre-commit:

```sh
bun run check:boundaries   # runs on every commit via Lefthook
```

Rule names in `.dependency-cruiser.cjs`:

- `no-cross-module-internals`: a module reaches another only through `client.ts`, `types.ts`, or `schema.ts`.
- `no-shared-to-modules`: `src/shared` and `src/config` never import from `src/modules`.

---

## 7. Code Conventions

### Imports

| Rule | Example |
|------|---------|
| Use path aliases for shared code | `from '@/config/db'`, `from '@/shared/utils/helpers/pagination'` |
| Use relative imports within module | `from './service'`, `from './types'` |
| Use relative for cross-module | `from '../project/client'` |
| Import type only when possible | `import type { Foo } from './types'` |

### Exports

| Rule | Example |
|------|---------|
| Classes, interfaces | `export default class` |
| Zod schemas, middleware wrappers | `export const` (named) |

### Constructor Injection

```ts
export default class ExampleService {
    constructor(
        private readonly repository: ExampleRepository,
        private readonly otherClient?: OtherClient,  // optional cross-module
    ) {}
}
```

- Always `private readonly` for injected dependencies.
- Cross-module clients are typed by their interface, not implementation.

### Controller Pattern

```ts
export default class ProjectController {
    constructor(private readonly service: ProjectService) {}

    getProjects() {  // method returns handler array
        return createHandlers(zPaginationParamsValidator, async (c) => {
            const pagination = getPaginationFromQuery(c);
            const { projects, total } = await this.service.getAll({ pagination });
            return c.json(successResponse({
                message: 'Success get all projects',
                data: { projects },
                meta: { pagination: generatePaginationMetaResponse(pagination, total) },
            }));
        });
    }
}
```

---

## 8. Error Handling

### Exception Hierarchy

```
Error
  └── ClientError (status 400, extends Error)
        ├── NotFoundError (404)
        ├── ConflictError (409)
        ├── ForbiddenError (403)
        ├── AuthenticationError (401)
        ├── AuthorizationError (403)
        ├── InvariantError (400)
        └── ValidationError (400, type VALIDATION, field messages)
```

Throw `new ValidationError({ field: 'Message' })` for field-level problems.

### Usage

```ts
// ✅ Throw, don't return
if (!user) {
    throw new NotFoundError('User not found');
}

// ✅ Use catchErrorDrizzle for unique violations
try {
    const project = await this.repository.create(payload);
    return project;
} catch (error) {
    catchErrorDrizzle(error, { conflict: { column: 'Project name' } });
    throw error;
}
```

### Never

```ts
// ❌ Returning errors instead of throwing
if (!user) {
    return new NotFoundError('User not found');  // BUG — error handler won't catch
}

// ❌ Empty catch blocks
try { ... } catch (error) {}  // never
```

---

## 9. Validation Pattern

```ts
// validator.ts
import { z } from 'zod';
import { validationMiddleware } from '@/framework/middlewares/validation';

export const payloadCreateProjectValidator = z.object({
    name: z.string().min(1).max(255),
});

export const zPayloadCreateProjectValidator = validationMiddleware(
    'json',
    payloadCreateProjectValidator,
);
```

Usage in controller:

```ts
createProject() {
    return createHandlers(zPayloadCreateProjectValidator, async (c) => {
        const payload = c.req.valid('json');
        // ...
    });
}
```

- `validationMiddleware` is generic, so `c.req.valid(...)` is typed from the Zod schema. Never cast its result.
- On failure it throws `ValidationError` with one message per field path; the first message wins.
- Always use `z` prefix for middleware-wrapped validators (e.g., `zPayloadCreateProjectValidator`).

---

## 10. Database (Drizzle)

### Schema

```ts
import { pgTable, uniqueIndex, varchar } from 'drizzle-orm/pg-core';
import { baseColumns } from '@/shared/utils/helpers/schema';

export const projectsTable = pgTable('projects', {
    ...baseColumns,  // id (uuid v7), createdAt, updatedAt
    name: varchar('name').notNull(),
    userId: varchar('user_id').notNull(),
}, (table) => [
    uniqueIndex('projects_name_idx').on(table.name),
]);
```

### Registration

New schemas must be exported via `src/schemas/index.ts` (auto-done by plop generator):

```ts
export * from '@/modules/project/schema';
export * from '@/modules/user/schema';
```

### Repository

```ts
export default class ProjectRepository {
    constructor(private readonly db: Db) {}

    async getAll(params: GetProjectsParams) {
        const [projects, total] = await Promise.all([
            this.db.query.projectsTable.findMany({
                limit: params.pagination.limit,
                offset: calculateOffset(params.pagination),
                orderBy: desc(projectsTable.createdAt),
            }),
            this.db.$count(projectsTable),
        ]);
        return { projects, total };
    }
}
```

- Use `this.db.query.<tableName>.findMany()` for relational queries.
- Use `this.db.$count(<table>)` for counts.
- Use `calculateOffset()` from `@/shared/utils/helpers/pagination` for offset calculation.

### Migrations

```sh
bun db:generate --name=<name>   # generates SQL in drizzle/
bun db:migrate                   # applies migrations
```

- Never edit existing migration SQL. Create a new migration instead.
- Migration names: `kebab-case` descriptions, e.g. `create-tasks-table`.

---

## 11. Pagination

```ts
import {
    getPaginationFromQuery,
    generatePaginationMetaResponse,
    calculateOffset,
} from '@/shared/utils/helpers/pagination';
import { zPaginationParamsValidator } from '@/shared/utils/validators/paginationParams';

// In controller:
return createHandlers(zPaginationParamsValidator, async (c) => {
    const pagination = getPaginationFromQuery(c);  // { page, limit }
    const { items, total } = await this.service.getAll({ pagination });
    return c.json(successResponse({
        message: 'Success get all items',
        data: { items },
        meta: { pagination: generatePaginationMetaResponse(pagination, total) },
    }));
});
```

---

## 12. Useful Commands

```sh
bun dev                    # Start dev server (hot reload)
bun run biome:check        # Format + lint
bun run typecheck          # Type check
bun test                   # Run unit tests
bun run check:boundaries   # Check module boundary violations
bun run generate:module:all <name>  # Scaffold new module
bun db:generate --name=<name>       # Generate migration
bun db:migrate                      # Apply migrations
bun db:seed                         # Seed database
```

---

### Tests

- Use `bun:test`. Put tests in a `__tests__` folder next to the code they cover.
- Test services through their constructor with small fakes. Never touch the database or the network in a unit test.

---

## 13. Common Pitfalls

| Don't | Do instead |
|-------|-----------|
| `import { db } from '@/config/db'` in service | Inject `Db` through Repository |
| `new ProjectService()` in controller | Use constructor injection |
| Import `service.ts` from another module | Import `client.ts` (interface) |
| `return new NotFoundError(...)` | `throw new NotFoundError(...)` |
| `catch (error) {}` (empty) | Handle or re-throw |
| `as any`, `@ts-ignore` | Fix the actual type |
| Edit existing migration SQL | Create new migration |
| Create `index.ts` barrel | Not needed — routes import from containers |
| Direct `.returning()` as single object | Destructure: `const [item] = await ...` |

---

## 14. Project-Specific Rules (For AI Agents)

1. **NEVER** import `db` directly in any module file except `framework/containers/` and `repository.ts`.
2. **ALWAYS** use the client interface pattern for cross-module communication.
3. **ALWAYS** run `bun run check:boundaries` after adding cross-module imports.
4. **ALWAYS** use `export default class` for Controllers, Services, Repositories, Clients.
5. **NEVER** create barrel `index.ts` files in modules.
6. **ALWAYS** register new schemas in `src/schemas/index.ts` and routes in `src/framework/routes/v1.ts`.
7. **ALWAYS** use the plop generator for new modules — it handles registration automatically.
8. **NEVER** throw generic `Error` — use the exception hierarchy (`NotFoundError`, `ConflictError`, etc.).
9. **ALWAYS** write Drizzle queries in `repository.ts` only, never in `service.ts` or `controller.ts`.
10. **ALWAYS** use `private readonly` for all constructor-injected dependencies.
