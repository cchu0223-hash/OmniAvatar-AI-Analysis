---
name: antd-best-practices
description: Review and enforce Ant Design + Pro Components + SCSS Modules best practices for React admin/dashboard projects. Use when building CRUD pages, form pages, dashboard pages, reviewing Ant Design component usage, or checking ProTable/ProForm configurations.
---

# Ant Design Best Practices — Architecture Review & Enforcement

Review and enforce Ant Design + Pro Components + SCSS Modules best practices for React mid-office / admin / dashboard projects.

## When to Use

- Building CRUD list pages, form pages, detail pages, dashboard pages
- Reviewing existing Ant Design component usage
- Setting up theming or design tokens
- Optimizing ProTable/ProForm configurations
- Checking SCSS Modules compliance

## Review Checklist

### Component Usage (CRITICAL)

- [ ] All imports are named imports from `antd` — no full library import
- [ ] Icon imports from `@ant-design/icons` — no iconfont CDN
- [ ] `Table` has `rowKey` specified — never omitted
- [ ] `Modal` uses `open` prop — not deprecated `visible`
- [ ] `Form` uses `Form.useForm()` — not ref-based
- [ ] Edit forms use `initialValues` — not `setFieldsValue` for init
- [ ] Feedback: `message` for CRUD, `notification` for system, `Modal.confirm` for danger

### Pro Components (CRITICAL for Mid-Office)

- [ ] List pages use `ProTable` with `request` prop — no manual `useState` + `useEffect` for data fetching
- [ ] `ProTable.request` returns `{ data, total, success }` format
- [ ] Search fields auto-generated from columns — using `hideInSearch` to exclude non-searchable
- [ ] `valueType` leveraged for automatic rendering (`dateTime`, `money`, `percent`)
- [ ] `valueEnum` used for status/enum columns — auto-generates filters and tags
- [ ] Forms use `ProFormXxx` components — no mixing with raw `Form.Item` + `Input`
- [ ] Complex forms (>8 fields) use `StepsForm`
- [ ] Modal/Drawer forms use `ModalForm` / `DrawerForm` — not `Modal` + `Form` manually
- [ ] Detail pages use `ProDescriptions` — not manual `Descriptions` + data fetching
- [ ] Layout uses `ProLayout` — no custom sidebar/header

### Theming & Design Tokens (HIGH)

- [ ] Global theme set once in root `ConfigProvider` — not repeated in child components
- [ ] Colors reference `token.colorXxx` — no hardcoded hex values
- [ ] Component-level overrides via `theme.components.Xxx` — not CSS `:global` hacks
- [ ] Locale set to `zhCN` (or project's target locale)

### SCSS Modules Compliance (HIGH)

- [ ] All component styles in `Xxx.module.scss` — no global CSS leaks
- [ ] Class names in camelCase — not kebab-case or PascalCase
- [ ] Colors use SCSS variables or CSS custom properties — no hardcoded values
- [ ] Spacing uses `$spacing-*` variables — no magic numbers
- [ ] No `!important` usage
- [ ] Nesting depth <= 3 levels
- [ ] No `:global(.ant-xxx)` overrides — use `theme.components` API
- [ ] Conditional classes via `clsx` — no string concatenation

### Chart Usage (MEDIUM)

- [ ] `@ant-design/charts` for standard charts — not Chart.js or raw D3
- [ ] Data format is flat array `[{ field1, field2 }]`
- [ ] Colors from Ant Design palette — no custom hardcoded colors
- [ ] Chart containers have explicit dimensions

### Page Patterns (MEDIUM)

- [ ] CRUD list page follows: ProTable + ModalForm + toolBarRender pattern
- [ ] Dashboard page follows: StatisticCard.Group + Charts + ProTable pattern
- [ ] Detail page follows: ProDescriptions + related ProTable + Timeline pattern
- [ ] Form page follows: ProForm or StepsForm with ProForm.Group pattern

### Performance (LOW-MEDIUM)

- [ ] ProTable pagination server-side — not loading all data
- [ ] Large tables (>500 rows) use `virtual` prop
- [ ] Charts wrapped in `React.memo` if in frequently re-rendering containers
- [ ] Route-level code splitting via `React.lazy` + `Suspense`

## Workflow Steps

### Step 1: Identify Scope

If user specified an area (e.g., "table page"), focus there. Otherwise scan all page components.

### Step 2: Read & Cross-Reference

Read target files against the checklist above. Prioritize CRITICAL items.

### Step 3: Report

For each issue:
1. **File and line** — exact location
2. **Rule violated** — checklist item
3. **Severity** — CRITICAL / HIGH / MEDIUM
4. **Fix** — concrete code or pattern change

### Step 4: Suggest Page Patterns

If building a new page, recommend the standard pattern from `18-pro-components.md`.

## Reference Rules

- `.ai/rules/07-react.md` — React component patterns
- `.ai/rules/08-styling.md` — SCSS Modules + Ant Design Token rules
- `.ai/rules/17-antd.md` — Ant Design component rules
- `.ai/rules/18-pro-components.md` — ProTable/ProForm/ProLayout patterns
