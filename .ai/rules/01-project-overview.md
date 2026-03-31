# Project Overview

**PPTAnalysis** — pptAnalysis

## Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Framework | React | — |
| Bundler | — | — |
| Language | JavaScript | — |
| UI Components | — | — |
| State Management | — | — |
| Styling | — | — |
| HTTP Client | — | — |
| Testing | — | — |
| Linter | — | — |
| Package Manager | npm | — |

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run test` | Run tests |
| `npm run lint` | Run linter |

## Directory Structure

```
src/
  assets/          # Static assets (images, SVGs)
  components/      # Shared/reusable components (includes Layout)
  hooks/           # Custom React hooks
  pages/           # Route-level page components (lazy-loaded)
  routes/          # Route configuration (createBrowserRouter)
  services/        # API functions & HTTP utilities
  stores/          # State management
  styles/          # Global styles & design tokens
  types/           # Shared TypeScript declarations
  utils/           # Pure utility functions
  main.tsx         # Entry point (RouterProvider)
```

## Environment Variables

- All client-side env vars **must** be prefixed with `VITE_`.
- Never commit `.env` files (they are gitignored).
