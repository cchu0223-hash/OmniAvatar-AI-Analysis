# Architecture

## Overview

**PPTAnalysis** is a React single-page application built with Vite.

## Routing

Client-side routing via **react-router-dom** (`createBrowserRouter`).

- Route configuration centralized in `src/routes/index.tsx`.
- All page components are **lazy-loaded** via `React.lazy()`.
- Root layout (`src/components/Layout/index.tsx`) wraps `<Suspense>` + `<Outlet>` for code splitting.
- Add new routes by adding a `lazy()` import and a route entry in `src/routes/index.tsx`.

## API Services — Axios Wrapper & Typing

- All HTTP requests go through the Axios wrapper at `src/services/http.ts`.
- Domain-specific API functions go in `src/services/xxxApi.ts` (e.g., `userApi.ts`, `orderApi.ts`).
- Always type request parameters and response data:

```tsx
// src/services/userApi.ts
import http from '@/services/http';

interface UserListParams {
  page: number;
  pageSize: number;
}

interface UserListResponse {
  list: User[];
  total: number;
}

export function getUserList(params: UserListParams) {
  return http.get<UserListResponse>('/users', { params });
}
```

## State Management

- **Zustand** (recommended) for global state.
- **React Context** acceptable for small-scale, component-tree-scoped state.
- Store files go in `src/stores/` with `xxxStore.ts` naming.
