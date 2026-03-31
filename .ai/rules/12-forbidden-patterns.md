# Forbidden Patterns

The following are **not allowed** in this codebase:

| Pattern | Reason |
|---------|--------|
| Class components | Use functional components with hooks |
| `any` type | Use `unknown` + type guards |
| `var` keyword | Use `const` / `let` |
| Relative `../` imports | Use `@/` alias |
| Inline `style={}` props | Use CSS Modules |
| Committed `console.log` | Removed in production build; use proper logging |
| `// @ts-ignore` | Use `// @ts-expect-error` with explanation |
| Non-null assertion `!` (except DOM) | Use proper null checks |
| `enum` (runtime) without justification | Prefer `as const` objects or union types for simple cases |
| Barrel `index.ts` re-exporting everything | Only at component/page directory level |
