# Styling — Tailwind CSS v4 + CSS Variables Design System

> 本方案使用 **Tailwind CSS v4** 作为样式方案，配合 **CSS Variables** 构建设计系统。
> **CLI 选择 "Tailwind + Shadcn" 时激活此文件（替换 08-styling.md）。**
>
> **设计规范参考：** `.ai/design-system/` 目录包含完整的设计体系：
> - `tokens.json` — 精确数值（可用于生成 `@theme` 变量）
> - `brand.md` — 品牌视觉原则和设计禁区
> - `components.md` — 组件使用规范
> - `pages.md` — 标准页面模板布局
> - `references/*.png` — 参考截图（如有，生成页面时参考其风格）

## 设计 Token（CSS Variables 锁死调色板）

**所有颜色、间距、圆角必须通过 CSS Variables 或 Tailwind @theme 引用，严禁硬编码。精确数值见 `.ai/design-system/tokens.json`。**

```css
/* src/styles/globals.css */
@import "tailwindcss";

@theme {
  /* 颜色系统 (OKLCH) */
  --color-primary: oklch(0.637 0.237 259.733);
  --color-primary-foreground: oklch(0.984 0.003 247.858);
  --color-secondary: oklch(0.968 0.007 247.896);
  --color-secondary-foreground: oklch(0.141 0.005 285.823);
  --color-destructive: oklch(0.577 0.245 27.325);
  --color-success: oklch(0.723 0.219 149.579);
  --color-warning: oklch(0.828 0.189 84.429);
  --color-muted: oklch(0.968 0.007 247.896);
  --color-muted-foreground: oklch(0.553 0.013 264.364);

  /* 背景 */
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.141 0.005 285.823);
  --color-card: oklch(1 0 0);
  --color-card-foreground: oklch(0.141 0.005 285.823);
  --color-border: oklch(0.918 0.008 264.531);
  --color-input: oklch(0.918 0.008 264.531);
  --color-ring: oklch(0.637 0.237 259.733);

  /* 圆角 */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;

  /* 字体 */
  --font-sans: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}

/* Dark mode */
.dark {
  --color-background: oklch(0.141 0.005 285.823);
  --color-foreground: oklch(0.984 0.003 247.858);
  --color-card: oklch(0.18 0.006 285.823);
  --color-border: oklch(0.278 0.008 264.531);
}
```

## Tailwind 使用规范

### 类名顺序

```
布局 → 定位 → 盒模型 → 排版 → 视觉 → 交互 → 响应式
```

```tsx
// Correct: 有序排列
<div className="flex items-center gap-4 p-4 text-sm text-foreground bg-card rounded-lg shadow-sm hover:shadow-md transition-shadow" />

// Wrong: 无序混乱
<div className="hover:shadow-md text-sm p-4 shadow-sm bg-card flex rounded-lg items-center gap-4" />
```

### 条件类名

```tsx
import { cn } from '@/lib/utils';

<div className={cn(
  'flex items-center rounded-lg p-4',
  isActive && 'bg-primary text-primary-foreground',
  isDisabled && 'opacity-50 pointer-events-none',
  className,  // 允许外部覆盖
)} />
```

- 使用 `cn()` 工具函数（基于 `clsx` + `tailwind-merge`）
- 不要字符串拼接
- 组件接收 `className` prop 允许外部微调

### 禁止模式

| 禁止 | 原因 |
|------|------|
| `style={{ color: '#333' }}` | 用 Tailwind 类 `text-foreground` |
| `bg-[#1677ff]` 硬编码颜色 | 用 CSS Variable `bg-primary` |
| `p-[13px]` 非标准间距 | 用标准间距 `p-3` (12px) 或 `p-3.5` (14px) |
| 单独 `.css` / `.scss` 文件 | 样式全部用 Tailwind utility |
| `@apply` 大量使用 | 只在基础组件层允许少量使用 |
| Tailwind + CSS Modules 混用 | 选一个方案，不要混合 |

## 响应式

```tsx
// Mobile-first
<div className="px-4 md:px-8 lg:px-12">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {/* Cards */}
  </div>
</div>
```

| 断点 | 宽度 | 用途 |
|------|------|------|
| 默认 | < 768px | 移动端 |
| `md:` | >= 768px | 平板 |
| `lg:` | >= 1024px | 桌面 |
| `xl:` | >= 1280px | 大屏 |
| `2xl:` | >= 1536px | 超宽屏 |

## Dark Mode

```tsx
// 使用 class-based dark mode
<html className="dark">

// 组件中
<div className="bg-background text-foreground dark:bg-background dark:text-foreground" />
```

- CSS Variables 自动处理 dark mode — 组件通常不需要写 `dark:` 前缀
- Toggle 通过修改 `<html>` 的 `class` 实现
