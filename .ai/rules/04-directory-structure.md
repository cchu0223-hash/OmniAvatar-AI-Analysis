# Directory Structure

```
PPTAnalysis/
├── src/
│   ├── assets/
│   │   └── images/            # Static image assets (SVG, PNG, etc.)
│   ├── components/            # Shared UI components (PascalCase dirs)
│   │   ├── Layout/
│   │   │   └── index.tsx      # Root layout (Suspense + Outlet)
│   │   └── UserCard/
│   │       ├── UserCard.tsx
│   │       └── UserCard.module.scss
│   ├── hooks/                 # Custom React hooks (useXxx.ts)
│   ├── pages/                 # Route-level components (PascalCase dirs, lazy-loaded)
│   │   ├── Home/
│   │   │   └── index.tsx
│   │   └── NotFound/
│   │       └── index.tsx
│   ├── routes/                # Route configuration
│   │   └── index.tsx          # createBrowserRouter + lazy imports
│   ├── services/              # API layer
│   │   ├── http.ts            # Axios wrapper (base instance, interceptors)
│   │   └── xxxApi.ts          # Domain-specific API functions
│   ├── stores/                # State management
│   │   └── xxxStore.ts        # Zustand/Redux store slices
│   ├── styles/                # Global styles
│   │   ├── global.scss        # Global resets and base styles
│   │   └── _variables.scss    # SCSS variables (auto-injected via Vite)
│   ├── types/                 # Shared TypeScript declarations
│   ├── utils/                 # Pure utility functions
│   ├── config/                # App configuration
│   │   └── env.ts             # Typed environment variable access
│   └── main.tsx               # Entry point (RouterProvider)
├── public/                    # Static assets served as-is
├── index.html                 # HTML entry point (Vite)
├── vite.config.ts             # Vite configuration
├── tsconfig.json              # TypeScript config
└── package.json
```

## Key Files

| File | Purpose |
|------|---------|
| `src/main.tsx` | Application entry point (mounts RouterProvider) |
| `src/routes/index.tsx` | Route configuration with lazy-loaded pages |
| `src/components/Layout/index.tsx` | Root layout with Suspense and Outlet |
| `src/services/http.ts` | Axios instance with interceptors |
| `src/config/env.ts` | Typed access to environment variables |
| `vite.config.ts` | Build configuration, path aliases, plugins |

## Component Colocation

Each component lives in its own PascalCase directory with colocated styles:

```
components/UserCard/
├── UserCard.tsx              # Component implementation
├── UserCard.module.scss      # Scoped CSS Module styles
├── UserCard.test.tsx         # Component tests (if applicable)
└── index.ts                  # Re-export (optional barrel)
```

## Path Alias Convention

All imports from `src/` use the `@/` alias. Relative `./` imports are only for files within the same directory.
