# Coding Conventions

## Path Aliases

- **`@/` alias is mandatory** for all `src/` imports — never use relative `../` paths.
- Relative `./` is allowed only within the same component directory (e.g., `./UserCard.module.scss`).

## Import Order

Auto-sorted by import organizer:

1. `react` / `react-dom`
2. Third-party libraries (`antd`, `axios`, `zustand`, etc.)
3. `@/` aliased imports
4. Relative imports (`./`)
5. Style / asset imports

## API Request Pattern

Use the Axios wrapper at `src/services/http.ts`. Never use raw `axios` or `fetch`.

Domain-specific API functions go in `src/services/xxxApi.ts`.

## Internationalization

If applicable, use `react-i18next` with `useTranslation()` hook. Never hardcode user-facing strings.
