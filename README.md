# NEO Cheatings (main)

NEO Scavenger 的作弊模组编辑器：左边挑物品，右边排补给箱和商店货架，导出一个可以直接放进游戏的完整模组。

纯静态单页应用，没有后端。界面中英文自动跟随浏览器语言（可手动切换），窄屏自动改成上下布局。

## 怎么用

1. 打开网页；
2. 选择 NEO Scavenger 的安装目录（里面能看到 `data` 和 `img` 那两个文件夹）；
3. 左边点物品，自动加到右边当前的补给表里；
4. 右边两个页签切换编辑目标：**补给箱**、**C-Store 货架**；
5. 点「下载 Mod」，得到 `CheatingMOD.zip`；
6. 解压，把 `getmods.php` 和 `Mods` 放进游戏根目录，覆盖同名文件；
7. 重进游戏。

卸载：删掉 `Mods/Cheating` 和 `getmods.php`，游戏回到原版。

## 产物里有什么

```
CheatingMOD.zip
├─ getmods.php
└─ Mods/Cheating/
   ├─ getimages.php
   ├─ data/itemtypes.xml          2 个新物品（无线电、补给箱）
   ├─ data/treasuretable.xml      补给箱的内容 ← 可编辑
   ├─ data/chargeprofiles.xml     用无线电换补给箱
   ├─ 0/getimages.php
   ├─ 0/data/treasuretable.xml    C-Store 货架内容 ← 可编辑
   └─ img/ItmSupplyBox.png 等     补给箱图标
```

**只有两张表会被编辑影响**，其余文件原样打包。这是刻意的：mod 的其余部分（新物品、充能、图片清单）不需要工具去生成，也就不会因为工具出错而失效。

### 版权边界

- **游戏原版资源一律不进仓库**：`data/*.xml`、`img/*.png` 全部由用户在浏览器里实时读取本地文件，站点不存、不传、不打包。
- **`src/mod/files/` 下的是作者自己的模组内容**（含手绘图标），随项目分发并打包进产物。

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
| 多语言 | 自建 messages 字典，英文默认，可切中文 |
| 压缩 | fflate |
| 后端 | 无 |

## 目录

```
src/
├─ main.tsx                     唯一挂载点
├─ app/app.tsx                  选目录 / 渲染工作区
├─ components/
│  ├─ launch/                   启动页
│  ├─ items/item-grid.tsx       左侧物品网格（底部悬浮搜索）
│  ├─ mod/mod-editor.tsx        右侧模组编辑器
│  ├─ common/                   语言切换
│  ├─ workspace/                顶栏、导出说明
│  └─ ui/                       shadcn 组件
├─ i18n/                        文案字典与 Provider
├─ lib/game/                    游戏数据层（纯逻辑，无 UI）
│  ├─ pma-xml.ts                phpMyAdmin 导出的 XML 解析
│  ├─ item-code.ts              物品代码语法：解析、生成、校验、增删
│  ├─ catalog.ts                物品库 / 掉落表库 / 命名空间引用解析
│  ├─ directory.ts              FileList → 按路径取文件
│  └─ load-game.ts              加载与校验游戏目录
└─ mod/                         模组本身
   ├─ content.ts                内置文件（?raw / ?inline 导入）
   ├─ slots.ts                  两个可编辑表及其初始内容
   ├─ rewrite.ts                在 XML 里替换 aTreasures
   ├─ export.ts                 打 zip
   └─ files/                    模组的原始文件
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
