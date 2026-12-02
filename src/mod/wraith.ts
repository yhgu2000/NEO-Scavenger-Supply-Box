/**
 * 「削弱魔伽怨灵」：改的是原版条件 **#837 `Wearing Merga armor`**。
 *
 * 那身护甲不是物品，是一条常驻条件，全部减伤都写在一个字段里：
 *
 *     aEffects = ArmorWound=100,4,1;…;ArmorWound=116,4,1
 *                └ 伤口类型   └ 护甲值 └ 覆盖率(1 = 100%)
 *
 * 17 种伤口、护甲 4、全覆盖，是全游戏最强的一条（次强的躯干甲是 3 / 0.8 / 6 类）。
 * `creatures.xml` 里只有 id=5 的生物引用它，所以改它不会波及别的敌人。
 *
 * 两个约束决定了实现方式：
 *
 *   1. **不能只写 `id` + `aEffects` 两列**。pma 里一行是一条完整记录，缺的列很可能
 *      被当成空值写进去，把 `bRemoveAll`、`nTransferRange` 这些一起清掉——这点没验证过；
 *   2. **不能把原版那一行抄进仓库**（900 多字符的游戏数据，版权红线）。
 *
 * 所以运行时从玩家目录读 `data/conditions.xml`，拿 837 整行当模板，导出时只替换护甲值；
 * 选「原版」时原样写回，这样以前下过削弱版、这次改回原版的玩家也不会留下旧效果。
 */

export type WraithArmorLevel = 'vanilla' | 'medium' | 'weak' | 'noob'

/** 界面上的四档，顺序就是按钮顺序 */
export const WRAITH_LEVELS: readonly WraithArmorLevel[] = ['vanilla', 'medium', 'weak', 'noob']

/** 每档对应的护甲值（原版就是 4） */
export const WRAITH_ARMOR_VALUE: Record<WraithArmorLevel, number> = {
  vanilla: 4,
  medium: 2,
  weak: 1,
  noob: 0,
}

/** 「Wearing Merga armor」在 conditions 表里的 id */
const WRAITH_CONDITION_ID = '837'

const TABLE_PATTERN = /<table name="conditions">[\s\S]*?<\/table>/g
const ARMOR_ENTRY = /ArmorWound=(\d+),[\d.]+/g

function readColumn(block: string, column: string): string | null {
  const match = new RegExp(`<column name="${column}">([\\s\\S]*?)</column>`).exec(block)
  return match?.[1] ?? null
}

function replaceColumn(block: string, column: string, transform: (value: string) => string): string {
  const pattern = new RegExp(`(<column name="${column}">)([\\s\\S]*?)(</column>)`)
  return block.replace(pattern, (_match, open: string, value: string, close: string) =>
    `${open}${transform(value)}${close}`,
  )
}

/** 从整份 conditions.xml 里抠出 837 那一行的完整文本；找不到返回 null */
export function extractWraithRow(xml: string): string | null {
  for (const block of xml.match(TABLE_PATTERN) ?? []) {
    if (readColumn(block, 'id')?.trim() === WRAITH_CONDITION_ID) return block
  }
  return null
}

/** 这一行的护甲值（取第一条 ArmorWound 的第二个数字） */
export function armorValueInRow(rowXml: string): string | null {
  const effects = readColumn(rowXml, 'aEffects')
  if (!effects) return null
  const match = /ArmorWound=\d+,([\d.]+)/.exec(effects)
  return match?.[1] ?? null
}

/**
 * 把护甲值推回档位。玩家目录里装着改过的版本时靠它回填界面，
 * 认不出来（值是 1.3 这种）就按最近的档位算。
 */
export function armorLevelFromValue(value: string | null): WraithArmorLevel {
  const armor = Number.parseFloat(value ?? '')
  if (!Number.isFinite(armor)) return 'vanilla'
  if (armor >= 3.5) return 'vanilla'
  if (armor >= 1.5) return 'medium'
  if (armor >= 0.5) return 'weak'
  return 'noob'
}

/** 只改 17 条 ArmorWound 的护甲值，伤口类型与覆盖率原样保留 */
export function withArmorValue(rowXml: string, value: number): string {
  return replaceColumn(rowXml, 'aEffects', (effects) =>
    effects.replace(ARMOR_ENTRY, (_match, wound: string) => `ArmorWound=${wound},${value}`),
  )
}

/**
 * 生成 `mod/cheat/0/data/conditions.xml`。
 *
 * 拿原版那一行当底：`vanilla` 档原样写回（等于没改），其余档只替换护甲值。
 * 行本身的缩进沿用原文件，正好对齐到 `<database>` 下一层。
 */
export function buildWraithOverlay(rowXml: string, level: WraithArmorLevel): string {
  const row = level === 'vanilla' ? rowXml : withArmorValue(rowXml, WRAITH_ARMOR_VALUE[level])

  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<pma_xml_export version="1.0">',
    '    <database name="neogame">',
    row,
    '    </database>',
    '</pma_xml_export>',
    '',
  ].join('\n')
}
