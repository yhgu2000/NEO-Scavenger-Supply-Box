# NEO Scavenger Cheat Mod (main)

NEO Scavenger 的作弊模组编辑器：左边挑物品，右边排四张掉落表、调参数，导出一个可以直接放进游戏的完整模组。

纯静态单页应用，没有后端。界面中英文自动跟随浏览器语言（可手动切换）。**只做大屏**：左边物品网格、右边四张表，窄屏不折叠也不做抽屉。

## 怎么用

1. 打开网页；
2. 选择 NEO Scavenger 的安装目录（里面能看到 `data` 和 `img` 那两个文件夹）；
3. 左边点物品，自动加到右边当前页签的末尾；
4. 右边四个页签切换编辑目标：**补给箱**、**出生点**、**Junk store**、**C-Store 货架**；列表右上角「排序」可按名称或按类别（物品代号）整理，「还原」退回刚载入时的顺序；
5. 顶栏「参数修改」里调技能点数、补给箱容量、**削弱魔伽怨灵**的档位（原版 / 中等 / 虚弱 / 菜鸡），还能选要不要生成**中文版**；
6. 点「下载 Mod」，得到 `NEOScavengerCheatMod.zip`；
7. 解压，把 `getmods.php` 和 `mod` 文件夹放进游戏根目录，覆盖同名文件；
8. 重进游戏。

卸载：删掉 `mod/cheat` 和 `getmods.php`，游戏回到原版。

### 中文版

勾上「生成中文版 Mod」后，模组自己写的那几段文字（两个物品的名字和说明、补给表名、使用动作名）会换成中文，结构一点不变——目录名、命名空间、掉落表都和英文版一样，两版互斥、互相覆盖。

基础游戏的文本不归这个 mod 管，由汉化层 `mod/zh-hans` 提供；**中文字库在汉化版主程序 `NEOScavenger.zh-hans.exe` 里**，用原版 exe 启动会显示成方块或空白。勾选默认跟随界面语言，手动勾过之后就以你为准。

### getmods.php

这个文件不是照抄模板，而是**按你目录里已有的那份重排**：

```
nRows=4
&strModName0=mod          ← 固定第 1 条：空壳容器层（不能是覆盖层，否则缺表会卡死）
&strModURL0=mod
&strModName1=0            ← 你装的其它模组，原顺序保留在中间
&strModURL1=mod/zh-hans
&strModName2=cheat        ← 固定末两条：本模组的内容层
&strModURL2=mod/cheat
&strModName3=0            ← 再跟它自己的 0 覆盖层（顺序反过来加载不出来）
&strModURL3=mod/cheat/0
```

旧版工具留下的 `Mods/Cheating` 注册会被清掉。下载说明里会列出中间保住了哪几层，装完可以对着看一眼。

### 初始内容从哪来

- 所选目录里**已经装着本模组**（`mod/cheat` 在）→ 读回里面的配置，接着上次改；
- 没装过 → 回退到原版同名表。

两个例外：**出生点表固定包含对讲机**（没有它就叫不到补给箱，整条链断掉），**补给箱固定是那一套子弹**。

参数（技能点数、补给箱容量）同理：装过就读回，没装过就是原版的 15 点 + 4×4。

### 重置与预设

顶栏右侧的「重置」有三档，都会连参数一起回滚：

- **当前状态** —— 回到刚打开目录时载入的样子；
- **原版** —— 游戏自己的四张表 + 15 点技能（补给箱没有原版对应，会清空）；
- **预设** —— 作者调好的那一套：49 点、开局有对讲机和补给箱、旧货店 35 项、C-Store 38 项（与作者游戏目录里手改的那版一致）。

预设**不会自动套用**，必须手动点——它就是作者原来的搭配，直接拿来分享。

### 组合物品

掉落表里 `415`、`505` 这种纯数字项指向**嵌套掉落表**，不是物品、也没有图标：

- 列表里借用**表里第一个具体物品**的图标，左上角贴一个图层角标，表示"这是个组合"；
- 整张表全是子表、翻不到物品时，才显示纯组合图标（虚线框）；
- 悬停打开一份**可翻页的清单**：一页 6 条（图标 + 名字），左右箭头翻页，底部显示 `共 N 种` 和页码；内容会递归展开到物品并**按名字去重**。卡片钉在底边，翻页时按钮不会跳。

嵌套表只读，工具不生成新的。

## 产物里有什么

```
NEOScavengerCheatMod.zip
├─ getmods.php
└─ mod/cheat/
   ├─ getimages.php
   ├─ data/itemtypes.xml          2 个新物品（无线电、补给箱）
   ├─ data/treasuretable.xml      补给箱内容 ← 可编辑
   ├─ data/chargeprofiles.xml     用无线电换补给箱
   ├─ 0/getimages.php
   ├─ 0/data/treasuretable.xml    出生点 / Junk store / C-Store ← 可编辑
   ├─ 0/data/gamevars.xml         技能点数 ← 可编辑
   ├─ 0/data/conditions.xml       魔伽怨灵护甲（条件 837）← 可配
   └─ img/ItmSupplyBox.png 等     补给箱图标
```

**只有四张表、一处容量、一个技能点、以及 getmods.php 会被编辑影响**（勾了中文版再多几段文案），其余文件原样打包。这是刻意的：mod 的其余部分（新物品、充能、图片清单）不需要工具去生成，也就不会因为工具出错而失效。

### 四张表

| 页签 | 表 id | 原版名字 | 命名空间 |
| --- | --- | --- | --- |
| 补给箱 | `1` | 模组自己的 airdrop supply | `cheat` |
| 出生点 | `164` | cryo idle loot | `0` |
| Junk store | `23` | Junk store starting inventory | `0` |
| C-Store | `504` | C-Store Stock | `0` |

命名空间决定前缀：补给箱表属于 `cheat`，往里加原版物品必须写 `0:`；另外三张是覆盖层、属于 `0`，往里加模组物品必须写 `cheat:`。

### 版权边界

- **游戏原版资源一律不进仓库**：`data/*.xml`、`img/*.png` 全部由用户在浏览器里实时读取本地文件，站点不存、不传、不打包。四张表的原版内容也是运行时读的。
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
| 多语言 | 自建 messages 字典，跟随浏览器语言，可切中英 |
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
│  ├─ items/item-hover.tsx      悬停卡片：物品详情 / 组合清单翻页
│  ├─ items/use-item-hover.ts   浮层定位与延迟收起
│  ├─ mod/mod-editor.tsx        右侧编辑器骨架（页签、提示、列表）
│  ├─ mod/token-row.tsx         列表里的一行（缩略图、数量、删除）
│  ├─ common/                   语言切换、模态框外壳
│  ├─ workspace/header.tsx      顶栏三栏
│  ├─ workspace/                工作区状态、关于、参数、重置、导出说明
│  └─ ui/                       shadcn 组件
├─ i18n/                        文案字典、错误与引用问题的翻译
├─ lib/game/                    游戏数据层（纯逻辑，无 UI、无文案）
│  ├─ pma-xml.ts                phpMyAdmin 导出的 XML 解析
│  ├─ item-code.ts              物品代码语法：解析、生成、校验、增删
│  ├─ catalog.ts                物品库 / 掉落表库 / 引用解析 / 嵌套展开
│  ├─ directory.ts              FileList → 按路径取文件
│  └─ load-game.ts              加载与校验游戏目录（装配层）
└─ mod/                         模组本身
   ├─ content.ts                mod 名、命名空间、内置文件（?raw / ?inline）、三层身份
   ├─ getmods.ts                getmods.php 的解析与重排（第 1 条空壳、末两条本模组）
   ├─ text-zh.ts                中文版文案表：文件 + 表 + 主键 → 字段值
   ├─ wraith.ts                 魔伽怨灵护甲：抠原版 837 行、按档位改写、反推档位
   ├─ slots.ts                  四张可编辑表及其初始内容规则
   ├─ installed.ts              读回用户目录里已装的 mod
   ├─ settings.ts               技能点数、补给箱容量
   ├─ presets.ts                作者预设（只在重置菜单里触发）
   ├─ rewrite.ts                在 XML 里替换字段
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
