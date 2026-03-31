# React — Components, Hooks, Error Handling, Performance

## Component Patterns

- **Functional components only** — no class components.
- Props defined via `interface XxxProps {}` above the component.
- **Pages** (route-level): `export default function XxxPage()` — default export.
- **Shared components**: named export — `export function Button()`.
- Co-locate styles as `Xxx.module.scss` in the same directory.
- Co-locate tests as `Xxx.test.tsx` in the same directory.
- Use `index.ts` barrel files only at the component/page directory level.

```tsx
// src/components/UserCard/UserCard.tsx
import styles from './UserCard.module.scss';

interface UserCardProps {
  name: string;
  avatar: string;
}

export function UserCard({ name, avatar }: UserCardProps) {
  return (
    <div className={styles.wrapper}>
      <img src={avatar} alt={name} />
      <span>{name}</span>
    </div>
  );
}
```

## Hooks

- Name: always `useXxx`.
- Place reusable hooks in `src/hooks/`.
- Component-specific hooks can live in the component file if small, or in a dedicated `useXxx.ts` alongside the component.
- Always specify dependency arrays for `useEffect`, `useMemo`, `useCallback`.
- Always return cleanup functions from `useEffect` when subscribing to events, timers, or external resources.

## Event Handler Naming

| Type | Prefix | Example |
|------|--------|---------|
| Internal handler | `handle` | `handleClick`, `handleSubmit` |
| Prop callback | `on` | `onClick`, `onSubmit` |

## Error Handling

- Wrap route-level components with `ErrorBoundary`.
- Use `try-catch` in all async service calls.
- **Never swallow errors silently** — at minimum, log to a monitoring service or re-throw.
- Display user-friendly error messages via Ant Design's `message` or `notification` components.

## Performance

- **Route splitting**: All page components must be lazy-loaded via `React.lazy()` in `src/routes/index.tsx`. The root `Layout` provides `<Suspense>` fallback automatically.
- Use `useMemo` / `useCallback` only when there is a measured performance need — do not apply prematurely.
- Avoid creating new object/array literals in JSX props (causes unnecessary re-renders).
- Images: prefer SVG for icons (via `vite-plugin-svgr`), use WebP/AVIF for photos with fallback.
