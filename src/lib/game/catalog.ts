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

import type { TreasureRef } from './item-code'
import { DataError } from './errors'
import { parsePmaXml } from './pma-xml'

export interface ItemType {
  readonly id: string
  /** '0' 表示原版，其余是模组名 */
  readonly namespace: string
  /** 组.子组，即作弊码里的那一段 */
  readonly key: string
  /** 带命名空间的完整键，如 `0:10.1`、`Cheating:1.2` */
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

    const first = (row.values.vImageList ?? '')
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry !== '')[0]
    const image = first ? parseImageRef(first) : null
    const imageNamespace = image ? (image.namespace ?? namespace) : null
    const ownedByMod = imageNamespace !== null && imageNamespace !== '0'

    items.push({
      id: row.values.id?.trim() ?? '',
      namespace,
      key: `${groupId}.${subgroupId}`,
      qualifiedKey: `${namespace}:${groupId}.${subgroupId}`,
      groupId,
      subgroupId,
      name: row.values.strName?.trim() || `物品 ${groupId}.${subgroupId}`,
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
      name: row.values.strName?.trim() || `表 ${id}`,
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
  readonly resolveModImage: (name: string) => string | null
}

export function buildCatalog(input: CatalogInput): GameCatalog {
  const items = buildItems(input.itemTypesXml, {})
  if (items.length === 0) throw new DataError('noItems')

  const modItems = buildItems(input.modItemTypesXml, {
    namespace: 'Cheating',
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

export interface RefResolution {
  readonly kind: 'item' | 'table' | 'unknown'
  readonly label: string
  readonly sublabel: string
  readonly exists: boolean
  readonly reason: string | null
  readonly item: ItemType | null
}

/**
 * 解析一条引用。contextNamespace 是"这条引用写在哪张表所属的命名空间里"：
 * 原版表传 '0'，模组自己的表传 'Cheating'。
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

    if (!item) {
      return {
        kind: 'item',
        label: key,
        sublabel: '找不到这个物品',
        exists: false,
        reason: `命名空间「${namespace}」里没有 ${key}`,
        item: null,
      }
    }

    return {
      kind: 'item',
      label: item.name,
      sublabel: item.desc || key,
      exists: true,
      reason: null,
      item,
    }
  }

  if (ref.target.kind === 'table') {
    const table = catalog.tableById.get(ref.target.id)
    if (!table) {
      return {
        kind: 'table',
        label: `表 #${ref.target.id}`,
        sublabel: '掉落表里没有这个 ID',
        exists: false,
        reason: `原版 treasuretable.xml 里找不到 id=${ref.target.id} 的表`,
        item: null,
      }
    }
    return {
      kind: 'table',
      label: table.name,
      sublabel: `嵌套掉落表 #${table.id}`,
      exists: true,
      reason: null,
      item: null,
    }
  }

  return {
    kind: 'unknown',
    label: ref.target.text,
    sublabel: '无法识别的写法',
    exists: false,
    reason: '这一段既不是 组.子组，也不是掉落表 id',
    item: null,
  }
}

export function findTable(
  catalog: GameCatalog,
  id: string,
): TreasureTable | undefined {
  return catalog.tableById.get(id)
}
