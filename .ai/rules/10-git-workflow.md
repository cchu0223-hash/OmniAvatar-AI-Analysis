# Git Workflow

- **Branch naming**: `feat/xxx`, `fix/xxx`, `chore/xxx`, `refactor/xxx`, `docs/xxx`
- **Commit messages**: Conventional Commits enforced by commitlint.
  - Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- **Pull requests**: Squash merge into `main`.
- **Before pushing**: Ensure `npm run lint`, `npm run lint:css`, and `npm run build` all pass.
