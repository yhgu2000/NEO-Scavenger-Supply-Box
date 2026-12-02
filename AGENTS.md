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

- `src/app/` 只管"渲染谁"，不写业务逻辑；编辑状态收在 `src/components/workspace` 的 reducer 里。
- 跨层传递的**数据**必须是可序列化结构（对象、数组、原始值）。事件回调和 `dispatch` 允许逐层传，但别把状态藏在回调闭包里。
- 渲染大量条目的列表保持无状态（物品 539 项），状态放在外层。

## 分层

| 目录 | 职责 |
| --- | --- |
| `src/main.tsx` | 唯一挂载点，等价 `<App client:only="react" />` |
| `src/app/` | 页面组装：选目录 → 渲染工作区 |
| `src/lib/game/` | 游戏数据层，纯逻辑、无 UI、不 import 组件 |
| `src/mod/` | 模组本身：内置文件、可编辑表、XML 改写、打包 |
| `src/components/launch/` | 启动页 |
| `src/components/items/` | 左侧物品网格 |
| `src/components/mod/` | 右侧模组编辑器 |
| `src/components/workspace/` | 顶栏、reducer、导出说明 |
| `src/components/ui/` | shadcn 组件 |

## 游戏数据格式（改解析代码前先看）

这些是从真实文件里核对出来的，别再靠猜：

- **XML 结构**是 phpMyAdmin 导出：`<database><table name="X">` 一行记录，`<column name="Y">` 字段值。`<pma:structure_schemas>` 里还有 `<pma:table>` 的建表语句，按 qualified name 取 `table` 才能避开。
- **物品代码**：`[模组名:]主组.子组x耐久x最少-最多`。省略模组名 = 当前模组自己，`0:` = 原版。耐久 `1.0` 为满。
- **纯数字项不是物品**，是嵌套的掉落表 id（如 `505` → “Soda bottle (full)”），原版 764 张表里有 56 张是嵌套的。
- **分隔符有两种**：`,` 是并列，`|` 是组内随机取一。必须原样保留，别按逗号拆完再拼回去。
- **文件编码**：UTF-8 无 BOM、CRLF。除了注释里的作者署名，内容全是 ASCII；读写不要引入编码变化。
- **`src/mod/files/` 里的 XML 格式跟作者编辑器一致**：2 空格缩进、CRLF、文件末尾不留换行。改内容时只动值，别让编辑器重排整份文件。
- **图片**：`vImageList` 是逗号分隔的多张图，常带 `...Stored.png` 收纳态；带 `0:` 前缀的去游戏根 `img/` 取，不带前缀的属于模组自己的 `img/`。
- **同一条引用在不同文件里指向不同的东西**：`10.1` 写在原版表里指原版物品，写在 `Cheating` 的表里指模组物品。解析时必须带上"它写在哪个命名空间"，这是 `resolveRef` 的第三个参数。

## 版权边界

- **游戏原版资源一律不进仓库**：`data/*.xml`、`img/*.png` 只能在运行时从用户选的游戏目录读，不缓存到 IndexedDB、不打包进产物。
- **`src/mod/files/` 下的内容是作者自己的作品**（含手绘图标），可以进仓库、可以打包进产物。
- 新增文件时先想清楚属于哪一边；不确定就问。

## 产物形态

导出的是**完整 mod 包**，不是片段：

```
getmods.php                     现场重排生成，不是照抄模板
mod/cheat/{data,0/data,img}/*
```

只有这几处会被改写：四处 `aTreasures`、补给箱的 `aCapacities`、`nSkillPoints`、`getmods.php`；勾中文版时再加 `src/mod/text-zh.ts` 里列的几段文案；动怨灵档位时按 `src/mod/wraith.ts` 生成 `0/data/conditions.xml`（拿玩家目录里原版条件 837 整行做底，只换护甲值——不能只写两列，也不能把那行抄进仓库）。其余文件原样写进 zip。**不要顺手去"生成" itemtypes 或图片**——那些属于模组内容，靠工具生成只会引入字段失配风险。

`getmods.php` 的顺序是硬约束：第 1 条固定 `mod` 空壳层（换成覆盖层会卡死在加载画面），末两条固定**先 `cheat` 再它自己的 `0`**（顺序反过来加载不出来），玩家已装的其它模组（尤其 `mod/zh-hans` 汉化层）按原顺序夹在中间。动这块之前先看 `src/mod/getmods.ts` 的注释与 `NOTE.md §3.1`。

## 已定的技术选择

- 路径别名 `@/*` → `src/*`（`vite.config.ts` 与 `tsconfig.app.json` 各配一次）。
- TypeScript 7 已移除 `baseUrl`，`paths` 直接相对 tsconfig 目录解析，不要再写 `baseUrl`。
- 主题变量用 shadcn 的 CSS 变量方案（`index.css`），深浅色靠 `.dark` 类切换。
