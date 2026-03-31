# Dashboard Patterns — Shadcn/ui + TanStack + Recharts

> 中台/报表项目的 Shadcn/ui 标准页面模式。
> **CLI 选择 "Tailwind + Shadcn" 时激活此文件（替换 18-pro-components.md）。**

## 中台标准页面模式

### 模式 1: CRUD 列表页

```
PageHeader (标题 + 新增按钮)
  └── DataTable
      ├── DataTableToolbar (搜索 + 筛选 + 重置)
      ├── Table (TanStack Table)
      │   ├── TableHeader (排序列)
      │   └── TableBody (数据行 + 操作列)
      └── DataTablePagination (分页)

Dialog (新增/编辑弹窗)
  └── Form (React Hook Form + Zod)
```

### 模式 2: 数据看板页

```
div.grid.grid-cols-4.gap-4
  ├── Card (统计卡片 x4)
  │   └── CardHeader + CardContent (数值 + 趋势)
  ├── Card.col-span-2 (折线图/柱状图)
  │   └── Recharts LineChart/BarChart
  ├── Card.col-span-2 (饼图/排行)
  │   └── Recharts PieChart / List
  └── Card.col-span-4 (底部明细表)
      └── DataTable
```

### 模式 3: 详情页

```
div.space-y-6
  ├── Card (基本信息)
  │   └── dl > (dt + dd) pairs with grid layout
  ├── Card (关联列表)
  │   └── DataTable
  └── Card (操作日志)
      └── Timeline-like list
```

### 模式 4: 设置/表单页

```
Card
  └── CardHeader (标题 + 描述)
  └── CardContent
      └── Form (React Hook Form + Zod)
          ├── FormField groups with Separator
          └── Button (提交)
```

## 统计卡片组件

```tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowUpIcon, ArrowDownIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  description?: string;
}

export function StatCard({ title, value, change, description }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change !== undefined && (
          <p className={cn('text-xs mt-1', change >= 0 ? 'text-success' : 'text-destructive')}>
            {change >= 0 ? <ArrowUpIcon className="inline h-3 w-3" /> : <ArrowDownIcon className="inline h-3 w-3" />}
            {Math.abs(change)}% from last month
          </p>
        )}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  );
}
```

## 侧边栏布局

```tsx
// src/layouts/DashboardLayout.tsx
import { SidebarProvider, Sidebar, SidebarContent, SidebarMenu, SidebarMenuItem } from '@/components/ui/sidebar';

export function DashboardLayout({ children }) {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>...</SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
```

- 使用 shadcn/ui 的 `Sidebar` 组件
- 不要自建侧边栏
- 支持 collapsible 折叠
