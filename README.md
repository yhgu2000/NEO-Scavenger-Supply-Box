# NEO Cheatings (main)

NEO Scavenger 存档 / 物品工具的 Web 版。独立的 Vite 单页应用，构建产物是纯静态文件。

## 技术栈

| 项 | 选择 |
| --- | --- |
| 语言 | TypeScript（strict） |
| 构建 | Vite 8 |
| 框架 | React 19 |
| 样式 | Tailwind CSS 4（`@tailwindcss/vite`） |
| 组件 | shadcn/ui（源码在 `src/components/ui`） |
| 状态 | `useState` / `useReducer` |
| 路由 | 无。单页 |
| 包管理 | pnpm |
| 后端 | 无 |

## 命令

```bash
pnpm install
pnpm dev       # 开发
pnpm build     # tsc -b + vite build，产物在 dist/
pnpm preview   # 预览 dist/
pnpm lint      # oxlint
```

## 目录

```
src/
├─ main.tsx                    # 唯一挂载点
├─ app/                        # 页面层：只组装，不写逻辑
│  └─ app.tsx
├─ components/
│  ├─ ui/                      # shadcn 组件
│  ├─ layout/                  # 布局外壳（header / main / footer）
│  └─ stack-explorer.tsx       # 交互岛示例（useReducer）
├─ data/                       # 静态数据（顶层常量）
├─ lib/                        # 纯函数
└─ index.css                   # Tailwind 入口 + 主题变量
```

## 写法约束

按 Astro 的思路写这个 SPA：结构静态、状态内聚、数据先行。硬性条目见 [AGENTS.md](./AGENTS.md)。

加组件：

```bash
pnpm dlx shadcn@latest add dialog tabs
```
