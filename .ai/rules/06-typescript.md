# TypeScript

## Compiler Configuration

| Setting | Value | Notes |
|---------|-------|-------|
| `strict` | `true` | All strict checks enabled |
| `target` | `ESNext` | Vite handles transpilation |

## Strict Rules

- **Strict mode** is enabled — respect all strict checks.
- Prefer `interface` for object shapes; use `type` for unions, intersections, and mapped types.
- **Never use `any`** — use `unknown` and narrow with type guards.
- No non-null assertion (`!`) except for `document.getElementById()` where the element is guaranteed.
- Always type function parameters and return types for exported functions.
- Use `as const` for literal tuples and fixed arrays.
- No `// @ts-ignore` — use `// @ts-expect-error` with an explanation comment if absolutely necessary.

## Interface vs Type

| Use Case | Keyword |
|----------|---------|
| Object shapes, component props | `interface` |
| Union types, mapped types, primitives | `type` |

## `any` Strategy

- **Never use `any`** in new code.
- Use `unknown` + type guards, generics, or specific types.
