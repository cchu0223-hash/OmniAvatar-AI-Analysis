---
name: tailwind-best-practices
description: Review and enforce Tailwind CSS v4 + shadcn/ui + TanStack Table + React Hook Form + Zod best practices. Use when building pages with shadcn/ui components, reviewing Tailwind class usage, setting up design tokens, or building DataTable/Form/Dashboard pages.
---

# Tailwind + Shadcn Best Practices — Architecture Review & Enforcement

Review and enforce Tailwind CSS v4 + shadcn/ui + TanStack Table + React Hook Form + Zod best practices.

## When to Use

- Building pages with shadcn/ui components
- Reviewing Tailwind utility class usage
- Setting up design tokens / CSS Variables
- Building DataTable, Form, or Dashboard pages
- Checking dark mode and responsive compliance

## Review Checklist

### Design Tokens (CRITICAL)

- [ ] Colors defined as CSS Variables in `globals.css` `@theme` block — no hardcoded hex/rgb
- [ ] All color references use semantic names (`bg-primary`, `text-muted-foreground`) — no `bg-blue-500`
- [ ] Border radius uses `rounded-*` with `--radius` variable — no arbitrary values
- [ ] Font family set via `--font-sans` / `--font-mono` — no inline font-family
- [ ] Dark mode variables defined in `.dark` class block
- [ ] Spacing uses standard Tailwind scale — no `p-[13px]` arbitrary values

### Tailwind Usage (CRITICAL)

- [ ] Class order follows: layout → positioning → box-model → typography → visual → interaction → responsive
- [ ] Conditional classes use `cn()` utility (clsx + tailwind-merge) — no string concatenation
- [ ] Components accept `className` prop for external customization
- [ ] No inline `style={{ }}` — use Tailwind utilities
- [ ] No standalone `.css` / `.scss` files — all styles via Tailwind utilities
- [ ] `@apply` usage minimal — only in base-level component abstractions
- [ ] No `bg-[#xxx]` arbitrary color values — use CSS Variables

### Shadcn/ui Components (HIGH)

- [ ] Components from `src/components/ui/` — installed via `npx shadcn add`
- [ ] Component signatures not modified in `ui/` — use wrapper components for extension
- [ ] Dialog uses `open` + `onOpenChange` controlled pattern
- [ ] Toast uses Sonner (`toast.success/error`) — not `window.alert`
- [ ] AlertDialog for destructive confirmations — not `window.confirm`
- [ ] Badge for status display with semantic variants

### Data Table (HIGH)

- [ ] TanStack Table with `useReactTable` — not raw `<table>` elements
- [ ] Columns defined in separate `columns.tsx` file
- [ ] Server-side pagination with `manualPagination: true`
- [ ] Column headers sortable via `DataTableColumnHeader`
- [ ] Toolbar with search, filters, and reset
- [ ] Row actions in dropdown menu

### Forms (HIGH)

- [ ] React Hook Form + `zodResolver` — not manual state management
- [ ] Schema defined with Zod — types inferred via `z.infer<>`
- [ ] shadcn `Form` / `FormField` / `FormItem` / `FormMessage` used for field rendering
- [ ] Loading state on submit button via `form.formState.isSubmitting`
- [ ] Dialog forms close on successful submit via `onOpenChange(false)`

### Responsive & Dark Mode (MEDIUM)

- [ ] Mobile-first: base styles for mobile, `md:` / `lg:` for larger screens
- [ ] Grid responsive: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- [ ] Dark mode works via CSS Variables — minimal `dark:` prefixes needed
- [ ] Images and charts responsive within containers

### Dashboard Patterns (MEDIUM)

- [ ] Stat cards use `Card` + `CardHeader` + `CardContent` pattern
- [ ] Charts wrapped in `ResponsiveContainer` with fixed height container
- [ ] Layout uses shadcn `Sidebar` — not custom sidebar
- [ ] Page follows standard pattern (stat cards → charts → table)

## Workflow Steps

### Step 1: Identify Scope
Focus on user-specified area or scan all page components.

### Step 2: Read & Cross-Reference
Check against checklist above. Prioritize CRITICAL items.

### Step 3: Report
For each issue: file/line, rule violated, severity, concrete fix.

### Step 4: Suggest Patterns
Recommend standard page patterns from `18-dashboard-shadcn.md`.

## Reference Rules

- `.ai/rules/08-styling.md` — Tailwind CSS + CSS Variables
- `.ai/rules/17-shadcn.md` — Shadcn/ui components
- `.ai/rules/18-dashboard-shadcn.md` — Dashboard page patterns
- `.ai/rules/07-react.md` — React component patterns
