# smela

This starter kit is a ready-to-use template for full-stack web applications.
Copy it and build your business features on top of authentication,
multi-tenancy, role-based access control, and permission-based access.

## What Makes It Special

- **Architecture first**: The project prioritizes clear architectural decisions
  that simplify future development, extension, and maintenance. Its modular
  design helps new business features grow without unnecessary complexity.

## Project Structure

### Apps

- `apps/api` — Bun/Hono backend (see [apps/api/AGENTS.md](apps/api/AGENTS.md))
- `apps/web` — React/Vite frontend (see
  [apps/web/AGENTS.md](apps/web/AGENTS.md))
- `apps/admin` — Admin interface (see
  [apps/admin/AGENTS.md](apps/admin/AGENTS.md))

### Infrastructure

- `infra` — OpenTofu, one root per component with its own state (see
  [infra/README.md](infra/README.md))

### Packages

- `packages/contracts` — Shared API/web contracts (roles, user statuses,
  validation constraints)
- `packages/e2e` — E2E testing utilities (see
  [packages/e2e/README.md](packages/e2e/README.md))
- `packages/emails` — Email templates, renderers, and providers (React Email)
- `packages/eslint` — ESLint configurations
- `packages/i18n` — Internationalization utilities
- `packages/ui` — Shared UI components

## Prerequisites

- [Git](https://git-scm.com/)
- [Bun](https://bun.sh/) (see [.bun-version](.bun-version))
- [Node.js](https://nodejs.org/) (see [.nvmrc](.nvmrc)) — required by Vitest
  (`packages/ui`) and the `react-email` dev server (`packages/emails`)
- [tmux](https://github.com/tmux/tmux/wiki)
- [Docker](https://www.docker.com/) for running PostgreSQL
- [OpenTofu](https://opentofu.org/) (optional) — only for managing cloud
  infrastructure in `infra/`
- [jq](https://jqlang.org/) (optional) — only for `bun run db:migrate:prod`

## Coding Standards

### Comment Formatting

Prefer descriptive names for variables, functions, and classes instead of
comments. When a comment is necessary:

- **Trailing comments**: keep short, no uppercase letter at beginning, no dot at
  end

  ```typescript
  const timeout = 5000 // milliseconds
  ```

- **Full-line comments (single sentence)**: start with uppercase letter, no dot
  at end

  ```typescript
  // Validate user permissions before processing request
  const hasPermission = await checkUserRole(userId)
  ```

- **Full-line comments (multiple sentences)**: start with uppercase letter, use
  dots between sentences but not at the end

  ```typescript
  // Initialize database connection pool. This ensures optimal performance
  // for concurrent requests. The pool size is configured via environment variables
  const pool = createConnectionPool()
  ```

### File Naming

Do not use two or more dots in a file name (no `match.adapter.js`). Name the
file after its role inside a feature folder instead (`adapter.js`). Exceptions:

- Tool configs (`vite.config.js`, `eslint.config.js`)
- Tests (`*.test.js`), mocks (`*.mock.js`), and Storybook (`*.stories.jsx`)

### Web Platform

These rules apply with or without the optional
[Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance)
plugin. If it's installed, its suggestions must follow them.

- This project's Baseline target is Baseline Widely available.
- For dialogs, popovers, and menus, keep Radix/shadcn primitives in
  `packages/ui`; don't replace them with native equivalents.

## Dev Notes

- The Privacy Policy and Terms of Service text (`privacyPolicy` and
  `termsOfService` in `packages/i18n/src/resources`) is starter content for
  smela. It names the product, the contact email, and the services in use.
  Replace it when you copy the kit.

- Keep the React version in sync across `packages/ui`, `packages/emails`,
  `apps/web`, and `apps/admin`. When upgrading React, update all of them
  together, then update the `version` field in `packages/eslint/src/react.js` →
  `settings.react.version`.
