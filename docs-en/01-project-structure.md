# Project Structure

This document explains the folder layout, the role of each area, and where to put new code when building features.

---

## 1. Overview

The project is a **React + Vite + TypeScript** app organized with **Clean Architecture** and **CQRS** (write/read split via Command Bus and Query Bus).

```text
clean-architecture-react/
├── docs-vi/                 # Vietnamese docs
├── docs-en/                 # English docs
├── public/                  # Static assets (favicon, MSW worker, locales, ...)
├── src/
│   ├── app/                 # App layer: router, bus, composition root, providers
│   ├── features/            # Feature slices by domain (auth, users, ...)
│   ├── shared/              # Shared UI, libs, utils, types
│   ├── config/              # Runtime/config helpers
│   ├── mocks/               # MSW handlers (dev + test)
│   ├── test/                # Vitest global setup
│   ├── styles/              # Global styles
│   ├── assets/              # Images, icons, media
│   └── main.tsx             # Entry: bootstrap + MSW + React render
├── vite.config.ts
├── tsconfig*.json
└── package.json
```

---

## 2. `src/app/`

| Path | Responsibility |
|------|----------------|
| `app/router/` | App routes: `routes.tsx`, `ProtectedRoute`, `PermissionRoute` |
| `app/bus/` | `CommandBus`, `QueryBus`, pipeline behaviors, public exports |
| `app/composition/` | Composition root: bootstrap, dependency wiring, bus module registration |
| `app/providers/` | React providers: Query, i18n, theme, app wrapper |

Rule of thumb: domain/use case code should not depend on `app/` internals (except injected contracts). Presentation hooks can call `commandBus`/`queryBus` from `@/app/bus`.

---

## 3. `src/features/<feature-name>/`

Recommended feature slice layout:

```text
features/users/
├── application/
│   ├── commands/
│   ├── queries/
│   └── dtos/
├── domain/
│   ├── entities/
│   └── repositories/        # Ports/interfaces
├── infrastructure/
│   ├── repositories/        # API adapters
│   └── store/               # Optional local store
├── presentation/
│   ├── pages/
│   ├── components/
│   └── hooks/
└── bus.module.ts            # Registers command/query handlers
```

If a feature is simple UI-only (for example a static dashboard), `bus.module.ts` is optional until command/query use cases are needed.

---

## 4. `src/shared/`

- `shared/components/`: reusable layout/feedback/common components.
- `shared/lib/`: shared infrastructure (`axios`, `queryClient`, theme setup).
- `shared/hooks`, `shared/utils`, `shared/types`: generic reusable logic only.

---

## 5. `src/mocks/` (MSW)

- `handlers.ts`: HTTP handlers.
- `browser.ts`: MSW worker for browser/dev.
- `server.ts`: MSW server for tests.

Enable MSW in dev via environment variables (`.env.development`).

---

## 6. Where to place new code

| Task | Location |
|------|----------|
| New feature screen | `features/<x>/presentation/pages/` |
| Business write/read flow | `application/commands` or `application/queries` + `bus.module.ts` |
| Repository contract | `domain/repositories/` |
| Concrete HTTP adapter | `infrastructure/repositories/` |
| Route guards | `app/router/routes.tsx` + `ProtectedRoute` / `PermissionRoute` |
| Dependency injection wiring | `app/composition/types.ts` and `app/composition/AppModule.ts` |

---

## 7. Import aliases

- `@/` -> `src/`
- `@app/*` -> `src/app/*`
- `@features/*` -> `src/features/*`
- `@shared/*` -> `src/shared/*`

---

## 8. Layer dependency summary

```mermaid
flowchart TB
  subgraph presentation [Presentation]
    Pages[Pages / Hooks]
  end
  subgraph application [Application]
    Cmd[Commands / Queries]
  end
  subgraph domain [Domain]
    Ent[Entities / Ports]
  end
  subgraph infra [Infrastructure]
    Repo[Repositories / Store]
  end
  subgraph app_layer [App shell]
    Bus[CommandBus / QueryBus]
  end
  Pages --> Bus
  Bus --> Cmd
  Cmd --> Ent
  Cmd --> Repo
  Repo --> Ent
```

For detailed bus and pipeline flow, see `docs-en/02-bus-pipeline-and-application.md`.
