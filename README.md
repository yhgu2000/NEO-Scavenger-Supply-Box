# NEO Cheatings (main)

NEO Scavenger 的作弊模组编辑器：读你本地的游戏目录，查看物品、改掉落表，导出一个可以直接放进游戏的覆盖包。

纯静态单页应用，构建产物是纯前端文件，没有后端。

## 怎么用

1. 打开网页；
2. 选择 NEO Scavenger 的安装目录（里面能看到 `data` 和 `img` 那两个文件夹）；
3. 「物品」页查物品和作弊码，「掉落表」页增删物品、改数量；
4. 点「导出 mod」，得到 `neo-cheating-mod.zip`；
5. 解压，把 `getmods.php` 和 `Mods` 放进游戏根目录，覆盖同名文件；
6. 重进游戏。

卸载：删掉 `Mods/Cheating` 和 `getmods.php`，游戏回到原版。

## 产物里有什么

```
neo-cheating-mod.zip
├─ getmods.php                              ← 只声明一层 0 覆盖
└─ Mods/Cheating/0/data/treasuretable.xml   ← 仅你改动过的那几张表
```

**不含任何游戏资源**：没有 `itemtypes.xml`、没有 `img/` 下的图片、没有 `getimages.php`。所以既不会因为游戏版本升级导致字段失配，也不涉及美术资源的再分发。

## 技术栈

| 项 | 选择 |
| --- | --- |
| 语言 | TypeScript（strict） |
| 构建 | Vite 8 |
| 框架 | React 19 |
| 样式 | Tailwind CSS 4 |
| 组件 | shadcn/ui |
| 状态 | `useReducer`，无全局 store |
| 路由 | 无，单页 |
| 压缩 | fflate |
| 后端 | 无 |

## 目录

```
src/
├─ main.tsx                     唯一挂载点
├─ app/app.tsx                  页面层：选目录 / 渲染工作区
├─ components/
│  ├─ launch/                   启动页
│  ├─ workspace/                顶栏、导出说明弹窗
│  ├─ items/                    物品浏览器
│  ├─ tables/                   掉落表列表与编辑器
│  └─ ui/                       shadcn 组件
├─ lib/game/                    游戏数据层（纯逻辑，无 UI）
│  ├─ pma-xml.ts                phpMyAdmin 导出的 XML 解析
│  ├─ item-code.ts              物品代码语法：解析、生成、校验
│  ├─ catalog.ts                物品库 / 掉落表库 / 引用解析
│  ├─ directory.ts              FileList → 按路径取文件
│  ├─ load-game.ts              加载与校验游戏目录
│  └─ mod-export.ts             生成 XML 与 zip
└─ data/                        站点文案常量
```

## 命令

```bash
pnpm install
pnpm dev
pnpm build     # tsc -b + vite build，产物在 dist/
pnpm preview
pnpm lint      # oxlint
```

## 写法约束

见 [AGENTS.md](./AGENTS.md)。加组件：

```bash
pnpm dlx shadcn@latest add dialog select
```
