/**
 * 领域模型：物品库（原版 + 模组）与掉落表库，以及引用解析。
 *
 * 命名空间规则（游戏本身的行为）：
 *   - 原版文件里的值不带前缀，等价于 `0:`；
 *   - 模组文件里 `0:` 表示原版，省略前缀表示模组自己。
 *
 * 所以解析一条引用时必须知道"它写在哪个文件里"——同一个 `10.1`，
 * 写在原版覆盖层里指原版物品，写在模组自己的表里指模组物品。
 */

import { parseTreasureList, type TreasureRef } from './item-code'
import { DataError } from './errors'
import { parsePmaXml } from './pma-xml'

export interface ItemType {
  readonly id: string
  /** '0' 表示原版，其余是模组名 */
  readonly namespace: string
  /** 组.子组，即作弊码里的那一段 */
  readonly key: string
  /** 带命名空间的完整键，如 `0:10.1`、`cheat:1.2` */
  readonly qualifiedKey: string
  readonly groupId: string
  readonly subgroupId: string
  readonly name: string
  readonly desc: string
  /** 图片文件名；模组自带图已内联成 data URL，原版图要从游戏目录取 */
  readonly imageName: string | null
  readonly imageUrl: string | null
  readonly fromMod: boolean
}

export interface TreasureTable {
  readonly id: string
  readonly namespace: string
  readonly name: string
  readonly rawValue: string
  readonly nested: boolean
  readonly suppress: boolean
  readonly identify: boolean
}

export interface GameCatalog {
  readonly items: readonly ItemType[]
  readonly modItems: readonly ItemType[]
  /** 模组物品排在前面 */
  readonly allItems: readonly ItemType[]
  readonly itemByQualifiedKey: ReadonlyMap<string, ItemType>
  readonly tables: readonly TreasureTable[]
  readonly tableById: ReadonlyMap<string, TreasureTable>
}

interface ImageRef {
  readonly name: string
  readonly namespace: string | null
}

function parseImageRef(raw: string): ImageRef {
  const value = raw.trim()
  const colon = value.indexOf(':')
  if (colon > 0) {
    return { name: value.slice(colon + 1).trim(), namespace: value.slice(0, colon).trim() }
  }
  return { name: value, namespace: null }
}

/** 画在人身上的立绘、拿在手里的图，都不适合当列表缩略图 */
const WORN_IMAGE = /(held|worn|equipped|carried)/i

/**
 * 从 `vImageList` 里挑一张当缩略图。
 *
 * 原版的多图物品里，**第一张常常是"挂在身上"的立绘**（242×300 那种大竖图），
 * 塞进 10 来像素高的格子就成了一条竖线，看着像没图 —— `high-tech rifle`（60.2）
 * 就是这样：首图 `ItmLaserRifle.png` 242×340，平放的 `ItmLaserRifleStored.png` 才 150×40。
 * 所以优先 `*Stored*`，其次排除 Held/Worn/Equipped，最后才退回第一张。
 * 只是显示用，不参与导出。
 */
/** 导出是为了能单独跑一遍验证（纯函数，不碰 DOM） */
export function pickInventoryImage(raw: string): ImageRef | null {
  const names = raw
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '')
  if (names.length === 0) return null

  const chosen =
    names.find((name) => /stored/i.test(name)) ??
    names.find((name) => !WORN_IMAGE.test(name)) ??
    (names[0] as string)

  return parseImageRef(chosen)
}

interface ItemCatalogOptions {
  readonly namespace?: string
  /** 模组自带图按文件名取 data URL */
  readonly resolveOwnImage?: (name: string) => string | null
}

function buildItems(text: string, options: ItemCatalogOptions): readonly ItemType[] {
  const namespace = options.namespace ?? '0'
  const rows = parsePmaXml(text, `itemtypes.xml（${namespace}）`)
  const items: ItemType[] = []

  for (const row of rows) {
    if (row.table !== 'itemtypes') continue
    const groupId = row.values.nGroupID?.trim()
    const subgroupId = row.values.nSubgroupID?.trim()
    if (!groupId || !subgroupId) continue

    const image = pickInventoryImage(row.values.vImageList ?? '')
    const imageNamespace = image ? (image.namespace ?? namespace) : null
    const ownedByMod = imageNamespace !== null && imageNamespace !== '0'

    items.push({
      id: row.values.id?.trim() ?? '',
      namespace,
      key: `${groupId}.${subgroupId}`,
      qualifiedKey: `${namespace}:${groupId}.${subgroupId}`,
      groupId,
      subgroupId,
      name: row.values.strName?.trim() || `#${groupId}.${subgroupId}`,
      desc: row.values.strDesc?.trim() ?? '',
      imageName: image?.name ?? null,
      imageUrl:
        ownedByMod && options.resolveOwnImage
          ? options.resolveOwnImage(image?.name ?? '')
          : null,
      fromMod: namespace !== '0',
    })
  }

  items.sort(
    (a, b) => Number(a.groupId) - Number(b.groupId) || Number(a.subgroupId) - Number(b.subgroupId),
  )
  return items
}

function buildTables(text: string, namespace: string): readonly TreasureTable[] {
  const rows = parsePmaXml(text, `treasuretable.xml（${namespace}）`)
  const tables: TreasureTable[] = []

  for (const row of rows) {
    if (row.table !== 'treasuretable') continue
    const id = row.values.id?.trim()
    if (!id) continue
    tables.push({
      id,
      namespace,
      name: row.values.strName?.trim() || `#${id}`,
      rawValue: row.values.aTreasures ?? '',
      nested: row.values.bNested?.trim() === '1',
      suppress: row.values.bSuppress?.trim() === '1',
      identify: row.values.bIdentify?.trim() === '1',
    })
  }

  tables.sort((a, b) => Number(a.id) - Number(b.id))
  return tables
}

export interface CatalogInput {
  readonly itemTypesXml: string
  readonly treasureTableXml: string
  readonly modItemTypesXml: string
  /** 模组的命名空间，也就是 mod 目录名 */
  readonly modNamespace: string
  readonly resolveModImage: (name: string) => string | null
}

export function buildCatalog(input: CatalogInput): GameCatalog {
  const items = buildItems(input.itemTypesXml, {})
  if (items.length === 0) throw new DataError('noItems')

  const modItems = buildItems(input.modItemTypesXml, {
    namespace: input.modNamespace,
    resolveOwnImage: input.resolveModImage,
  })

  const tables = buildTables(input.treasureTableXml, '0')
  if (tables.length === 0) throw new DataError('noTables')

  const itemByQualifiedKey = new Map<string, ItemType>()
  for (const item of [...items, ...modItems]) {
    itemByQualifiedKey.set(item.qualifiedKey, item)
  }

  return {
    items,
    modItems,
    allItems: [...modItems, ...items],
    itemByQualifiedKey,
    tables,
    tableById: new Map(tables.map((table) => [table.id, table])),
  }
}

export type RefMiss =
  | { readonly code: 'missingItem'; readonly namespace: string; readonly key: string }
  | { readonly code: 'missingTable'; readonly id: string }
  | { readonly code: 'unknownTarget'; readonly text: string }

export type RefResolution =
  | { readonly exists: true; readonly item: ItemType; readonly table: null }
  | { readonly exists: true; readonly item: null; readonly table: TreasureTable }
  | { readonly exists: false; readonly item: null; readonly table: null; readonly miss: RefMiss }

/**
 * 解析一条引用。contextNamespace 是"这条引用写在哪张表所属的命名空间里"：
 * 原版表传 '0'，模组自己的表传 'cheat'。
 *
 * 只返回结构、不带文案：缺失原因用 RefMiss 的 code 表示，由 UI 层翻译。
 */
export function resolveRef(
  ref: TreasureRef,
  catalog: GameCatalog,
  contextNamespace: string,
): RefResolution {
  const namespace = ref.namespace ?? contextNamespace

  if (ref.target.kind === 'item') {
    const key = `${ref.target.groupId}.${ref.target.subgroupId}`
    const item = catalog.itemByQualifiedKey.get(`${namespace}:${key}`)
    return item
      ? { exists: true, item, table: null }
      : {
          exists: false,
          item: null,
          table: null,
          miss: { code: 'missingItem', namespace, key },
        }
  }

  if (ref.target.kind === 'table') {
    const table = catalog.tableById.get(ref.target.id)
    return table
      ? { exists: true, item: null, table }
      : {
          exists: false,
          item: null,
          table: null,
          miss: { code: 'missingTable', id: ref.target.id },
        }
  }

  return {
    exists: false,
    item: null,
    table: null,
    miss: { code: 'unknownTarget', text: ref.target.text },
  }
}

/**
 * 一条引用显示给人看时叫什么：物品名 → 掉落表名 → `#表 id` / `组.子组`。
 *
 * 列表和排序共用它——排序按"看得见的名字"排，跟列表里读到的顺序才一致。
 */
export function refLabel(
  ref: TreasureRef,
  catalog: GameCatalog,
  contextNamespace: string,
): string {
  const resolved = resolveRef(ref, catalog, contextNamespace)
  if (resolved.item?.name) return resolved.item.name
  if (resolved.table?.name) return resolved.table.name
  if (ref.target.kind === 'table') return `#${ref.target.id}`
  if (ref.target.kind === 'item') return `${ref.target.groupId}.${ref.target.subgroupId}`
  return ref.target.text
}

/** 展开嵌套表时的上限，防止极端数据把页面拖住 */
const FLATTEN_LIMIT = 500/**
 * 把一张嵌套掉落表展开成具体的物品，深度优先、按表里的顺序。
 *
 * 按**名字**去重：原版有大量同名但 id 不同的条目（一堆 `food`、`bed roll`），
 * 按 id 去重会列出一串重复的名字，对"这组是什么"没有帮助。
 * 遇到环会跳过；limit 让缩略图只要一个时能立刻返回。
 */
export function tableItems(
  catalog: GameCatalog,
  tableId: string,
  limit = FLATTEN_LIMIT,
): readonly ItemType[] {
  const visitedTables = new Set<string>()
  const items = new Map<string, ItemType>()

  const walk = (id: string) => {
    if (items.size >= limit || visitedTables.has(id)) return
    visitedTables.add(id)

    const table = catalog.tableById.get(id)
    if (!table) return

    for (const token of parseTreasureList(table.rawValue)) {
      if (token.kind !== 'ref') continue
      const { ref } = token

      if (ref.target.kind === 'table') {
        walk(ref.target.id)
      } else if (ref.target.kind === 'item') {
        const key = `${ref.namespace ?? '0'}:${ref.target.groupId}.${ref.target.subgroupId}`
        const item = catalog.itemByQualifiedKey.get(key)
        if (item) items.set(item.name.trim().toLowerCase(), item)
      }

      if (items.size >= limit) return
    }
  }

  walk(tableId)
  return [...items.values()]
}
