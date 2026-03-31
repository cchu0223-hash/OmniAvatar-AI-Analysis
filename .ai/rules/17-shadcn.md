# Shadcn/ui — Components, Patterns, Data Display

> 本方案使用 **shadcn/ui** 作为 UI 组件库。组件代码复制到项目中，完全可控可定制。
> **CLI 选择 "Tailwind + Shadcn" 时激活此文件（替换 17-antd.md）。**

## 安装 & 使用

```bash
# 添加组件（复制到 src/components/ui/）
npx shadcn@latest add button card dialog table form input
```

- 组件安装到 `src/components/ui/` — 这些是**你的代码**，可以修改
- 业务组件放在 `src/components/` — 组合使用 `ui/` 中的基础组件
- 不要修改 `ui/` 中的组件签名（保持可升级性），通过 wrapper 扩展

## 项目结构

```
src/
  components/
    ui/                    # shadcn/ui 基础组件（自动生成）
      button.tsx
      card.tsx
      dialog.tsx
      table.tsx
      form.tsx
      ...
    data-table/            # 业务组件：封装 TanStack Table
      data-table.tsx
      columns.tsx
      data-table-toolbar.tsx
      data-table-pagination.tsx
    forms/                 # 业务组件：封装表单
      user-form.tsx
      settings-form.tsx
  lib/
    utils.ts               # cn() 工具函数
```

## 数据表格 — TanStack Table + shadcn DataTable

### 标准列表页模板

```tsx
// src/components/data-table/columns.tsx
import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from './data-table-column-header';

export const columns: ColumnDef<User>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="姓名" />,
    cell: ({ row }) => <span className="font-medium">{row.getValue('name')}</span>,
  },
  {
    accessorKey: 'status',
    header: '状态',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      return <Badge variant={status === 'active' ? 'default' : 'destructive'}>{status}</Badge>;
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="创建时间" />,
    cell: ({ row }) => format(new Date(row.getValue('createdAt')), 'yyyy-MM-dd HH:mm'),
  },
  {
    id: 'actions',
    cell: ({ row }) => <DataTableRowActions row={row} />,
  },
];
```

```tsx
// src/components/data-table/data-table.tsx
import { useReactTable, getCoreRowModel, getPaginationRowModel } from '@tanstack/react-table';

export function DataTable<TData>({ columns, data, total, onPaginationChange }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,     // 服务端分页
    pageCount: Math.ceil(total / pageSize),
    onPaginationChange,
  });

  return (
    <div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>...</TableHeader>
          <TableBody>...</TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}
```

## 表单 — React Hook Form + Zod + shadcn Form

### 标准表单模板

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const userSchema = z.object({
  name: z.string().min(1, '请输入姓名'),
  email: z.string().email('邮箱格式不正确'),
  role: z.enum(['user', 'admin']),
});

type UserFormValues = z.infer<typeof userSchema>;

export function UserForm({ defaultValues, onSubmit }) {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>姓名</FormLabel>
              <FormControl>
                <Input placeholder="请输入姓名" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? '提交中...' : '提交'}
        </Button>
      </form>
    </Form>
  );
}
```

**表单规则：**

| 规则 | 说明 |
|------|------|
| Schema 定义 | 用 `Zod` 定义，类型从 schema 推导 `z.infer<>` |
| Resolver | `zodResolver` 连接 React Hook Form |
| `FormField` | 使用 shadcn `Form` 组件包装 |
| 错误展示 | `FormMessage` 自动展示 |
| 弹窗表单 | 用 shadcn `Dialog` + `Form` 组合 |

## 弹窗 — Dialog

```tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <Button>新增</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>新增用户</DialogTitle>
    </DialogHeader>
    <UserForm
      onSubmit={async (values) => {
        await createUser(values);
        toast.success('创建成功');
        setOpen(false);
      }}
    />
  </DialogContent>
</Dialog>
```

## 反馈 — Toast (Sonner)

```tsx
import { toast } from 'sonner';

// 操作反馈
toast.success('保存成功');
toast.error('操作失败，请重试');

// 带操作的提示
toast('文件已删除', {
  action: { label: '撤销', onClick: () => undoDelete() },
});
```

| 场景 | 用什么 |
|------|--------|
| CRUD 操作成功/失败 | `toast.success/error` (Sonner) |
| 危险操作确认 | `AlertDialog` |
| 系统通知 | `toast` with description |
| 表单字段错误 | `FormMessage` 自动展示 |

## 图表 — Recharts

```tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

<div className="h-[300px]">
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
      <XAxis dataKey="date" className="text-xs text-muted-foreground" />
      <YAxis className="text-xs text-muted-foreground" />
      <Tooltip />
      <Line type="monotone" dataKey="value" className="stroke-primary" strokeWidth={2} />
    </LineChart>
  </ResponsiveContainer>
</div>
```

- 使用 `Recharts`（shadcn/ui charts 基于 Recharts）
- 外层容器设固定高度，`ResponsiveContainer` 自适应宽度
- 颜色用 CSS Variable class 引用

## 组件选择决策树

```
需要展示列表数据?
  → 有筛选/分页? → TanStack Table + DataTable 组件
  → 简单列表? → Card + map()

需要表单?
  → React Hook Form + Zod + shadcn Form
  → 弹窗表单? → Dialog + Form
  → 确认操作? → AlertDialog

需要详情展示?
  → Card + Description list (dl/dt/dd with Tailwind)

需要图表?
  → Recharts + ResponsiveContainer

需要反馈?
  → 轻量提示? → toast (Sonner)
  → 确认操作? → AlertDialog
  → 状态标签? → Badge
```

## 禁止模式

| 模式 | 原因 |
|------|------|
| 直接修改 `ui/` 组件签名 | 创建 wrapper 组件扩展功能 |
| 不用 Form 组件包裹表单 | 失去类型安全和自动验证 |
| 手写验证逻辑 | 用 Zod schema |
| `window.alert` / `window.confirm` | 用 `toast` / `AlertDialog` |
| 不包 `ResponsiveContainer` 的图表 | 导致不响应容器宽度 |
