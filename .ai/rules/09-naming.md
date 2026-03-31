# Naming Conventions

| Target | Convention | Example |
|--------|-----------|---------|
| Component files | PascalCase | `UserProfile.tsx` |
| Component directories | PascalCase | `UserProfile/` |
| Hook files | camelCase, `use` prefix | `useAuth.ts` |
| Utility files | camelCase | `formatDate.ts` |
| API service files | camelCase, `Api` suffix | `userApi.ts` |
| Store files | camelCase, `Store` suffix | `authStore.ts` |
| Style modules | PascalCase, `.module.scss` | `UserProfile.module.scss` |
| Test files | Match source + `.test` | `UserProfile.test.tsx` |
| Variables & functions | camelCase | `const userName = ...` |
| Constants | UPPER_SNAKE_CASE | `const MAX_RETRY = 3` |
| Types | PascalCase | `type UserRole = ...` |
| Interfaces | PascalCase | `interface UserProps {}` |
| Enums | PascalCase (members too) | `enum Status { Active }` |
| CSS class names | camelCase (via CSS Modules) | `styles.cardWrapper` |

## Anti-Patterns

- **No Hungarian notation**: Don't prefix with type indicators
- **No obscure abbreviations**: Use `info` not `inf`
- **No single-letter variables**: Except `i`, `j`, `k` in loops
- **No numbered suffixes**: Don't use `data2`, `handleClick2`
