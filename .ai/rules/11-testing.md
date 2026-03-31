# Testing — Vitest, MSW, Component Testing

- **Framework**: Vitest (Vite-native, zero-config with this setup).
- **Test files**: Co-located as `Xxx.test.tsx` next to the source file.
- **Pattern**: `describe` → `it` / `test` blocks.
- **API mocking**: Use MSW (Mock Service Worker) for intercepting network requests.
- **Component testing**: Use `@testing-library/react` for rendering and assertions.
- Name test cases descriptively: `it('should display error when API fails')`.
