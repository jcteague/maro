# CLAUDE.md

Maro lets you create a REST API through configuration and extend it through plugins. New API behavior should be expressible as configuration; anything beyond that should be possible from a plugin without changing core.

**The REST API must be secure by default.** A service with no security configuration should be locked down, and opening it up should take an explicit setting. See [Security](#security).

## Layout

pnpm + turbo monorepo, TypeScript, ESM.

- `packages/api` (`@maro/api`): the framework. Fastify 5, Drizzle, Postgres.
- `packages/tsconfig`: shared TypeScript config.
- `examples/plugin-sample`: a sample app that consumes `@maro/api` and loads a plugin.

## Commands

From the repo root:

```bash
pnpm install
pnpm build
pnpm dev
pnpm format-and-lint        # Biome check; add :fix to write changes
```

From `packages/api`:

```bash
npx tsc --noEmit                      # type check
npx vitest run                        # all tests, once (`pnpm test` watches in a terminal)
npx vitest run path/to/file.test.ts   # one file
npx vitest run -t "test name"         # by name
pnpm migrate up                       # apply migrations, using ley.config.js
```

Tests need Docker running: they start a Postgres container and create a separate migrated database for each test file.

The sample app imports `@maro/api` from `dist`, so build `packages/api` before running it.

## Architecture

**Configuration is stored in Postgres**, not in files:

- A *service* has a name, an optional `urlPrefix`, and settings (Helmet and CORS).
- A *resource* belongs to a service and has a name, a JSON Schema, and optional references to other resources (`has_one`, `has_many`, `belongs_to`).
- A *submission* is a stored record of a resource. Creating a resource also creates its `<singular_name>_submissions` table, with the record in a JSONB `data` column.

**Startup** (`packages/api/src/app.ts`, `buildApp`): load env, connect the database and repositories, register the API service, then register the admin service.

- `services/admin-service`: endpoints to manage services and resources (`/service`, `/resource`). Validates with Zod.
- `services/api-service`: loads plugins, reads every service and resource, and generates their routes. Validates with JSON Schema.

Generated routes, under the service's `urlPrefix`:

- `GET`, `DELETE` `/<resource>/:id`
- `POST`, `PUT` `/<resource>` (for PUT, the id goes in the body)
- `GET` `/<plural>`
- `GET` `/<resource>/:parentId/<routeName>` for references

Routes are generated only at startup, so configuration changes need a restart.

## Plugins

`PLUGIN_FOLDER` is the path to the plugin module itself (not a folder), resolved from the working directory. Its default export is the result of `registerPlugins(...)`. See `examples/plugin-sample/src/plugins/index.mjs`.

| Builder | Targets |
|---|---|
| `apiPlugin` | the whole API |
| `servicePlugin` | services, by name |
| `resourcePlugin` | resources, by service and resource name |
| `routePlugin` | routes, by HTTP method plus service and resource, or a `routeMatches` function |

**Intended behavior:** plugins act like Fastify hooks. They attach to existing generated routes and can change their behavior, as well as add new routes.

**Current gap:** plugins can add routes, but their hooks don't run on generated routes. `PluginRegistry` registers each plugin in its own encapsulated Fastify scope, beside the routes it targets. Plugin tests should send a request and check the effect, not just that `initialize` was called.

## Security

Rules for new work:

- Defaults are the restrictive option. Loosening one (public access, a CORS origin, a disabled header) is an explicit choice in configuration.
- Fail closed. If security configuration is invalid or a plugin fails to load, don't serve the affected routes.
- Treat configuration values as untrusted input: validate names, and never put them into SQL unescaped.
- Test the default, not just the configured case: a service with no settings should reject what it is meant to reject.

Authentication design (decided, not built yet):

- Generated routes reject every request with a 401 unless a plugin authenticates it, or the service or route is explicitly marked public in configuration.
- Authentication comes from plugins. Core enforces the default rejection but isn't tied to a method such as JWT or API keys.
- Admin endpoints use their own built-in credential and don't depend on a plugin.
- Auth plugins need their hooks to run on generated routes, so the plugin scoping gap above has to be fixed first.

Where the code doesn't meet this yet:

- No authentication or authorization, on generated routes or on the admin endpoints.
- `resourceName` and `reference.field` go into raw SQL unescaped (`resource-repository.ts`, `api-repository.ts`).
- CORS allows every origin (`*`) when a service has no `cors` setting.
- `loadPlugins` logs plugin load failures and starts the API anyway.
- Helmet and CORS are registered on the root app, so one service's settings can affect others.
- `@fastify/rate-limit` is a dependency but is never registered.

Helmet's default headers are already applied when a service has no settings.

## Conventions

- Import with the `~/` alias for `packages/api/src`, and use `.js` extensions in import paths.
- Biome formatting: tabs, single quotes, 100-character lines, no parentheses around single arrow function parameters.
- IDs are xids generated by Postgres, not UUIDs or integers.
- Handlers are factories that take `(service, resource)` and return a Fastify handler. Database access goes through repositories, which for submissions return `{ success, data }` or `{ success, errorCode }`.
- Migrations are hand-written `ley` files in `packages/api/migrations`. When you change a table, update `src/db/pg/schema.ts` to match.
