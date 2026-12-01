# main/AGENTS.md

本目录是独立的纯静态 Vite SPA。工作方式（一步步来、方案先于实现等）沿用上一级 `AGENTS.md`，这里只记**本项目的写法约束**。

目标不是"用上 Astro"，而是让代码始终长得像能直接搬进 Astro 的样子：结构静态、状态内聚、数据先行。判断标准只有一条——

> 一个组件如果明天被挪进 `.astro` 文件，它应该仍然成立：只依赖 props、无副作用、不碰浏览器 API。

## 硬性约束

**路由**

- 不引 `react-router`、`wouter`、`tanstack-router` 等任何客户端路由库。
- 只有一页。需要分区就分区块，导航用锚点或滚动定位，不用 URL 承载状态。

**状态**

- 不引 Zustand / Redux / Jotai / MobX 等全局状态库。
- 用 `useState` / `useReducer`，状态作用域收到真正需要它的那层组件。
- 跨区域共享的数据走 props 或 Context，不建"全局 store"文件。

**浏览器 API**

- `window` / `document` / `localStorage` / `matchMedia` 只能在 `useEffect`（或事件处理函数）里访问。
- 首帧渲染结果不能依赖运行时环境，否则等于埋下水合不一致。

**数据**

- 组件内部不发请求、不读全局可变对象。数据来自 `src/data/*` 的顶层常量或 props。
- `src/data` 的内容必须可序列化：没有函数、没有类实例、没有 `Map` / `Set` 跨层传递。

**样式**

- 只用 Tailwind 类名和 `index.css` 里的主题变量。不引 CSS-in-JS，不给单个组件加 `.css` 文件。
- `src/components/ui` 是 shadcn 生成的代码：能用 props / className 解决就别改内部实现。

**组件边界**

- `src/app`、`src/components/layout` 属于"页面层"，只接受可序列化 props，不接收回调、不做副作用。
- 交互逻辑集中在叶子级的"岛"上（如 `src/components/stack-explorer.tsx`），展示组件保持纯函数。

## 分层

| 目录 | 职责 |
| --- | --- |
| `src/main.tsx` | 唯一挂载点，等价 `<App client:only="react" />` |
| `src/app/` | 页面组装，只组合不写逻辑 |
| `src/components/ui/` | shadcn 组件 |
| `src/components/layout/` | 布局外壳 |
| `src/components/*` | 业务组件与交互岛 |
| `src/data/` | 静态数据 |
| `src/lib/` | 纯函数工具 |

## 已定的技术选择

- 路径别名 `@/*` → `src/*`（`vite.config.ts` 与 `tsconfig.app.json` 各配一次）。
- TypeScript 7 已移除 `baseUrl`，`paths` 直接相对 tsconfig 目录解析，不要再写 `baseUrl`。
- 主题变量用 shadcn 的 CSS 变量方案（`index.css`），深浅色靠 `.dark` 类切换。
