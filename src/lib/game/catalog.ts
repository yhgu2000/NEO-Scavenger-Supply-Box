/**
 * 领域模型：把两份 data 文件解析成"物品库 + 掉落表库"，并提供引用解析。
 *
 * 命名空间规则（游戏本身的行为）：
 *   - 原版文件里的值不带前缀；
 *   - mod 文件里 `0:` 表示原版，省略前缀表示 mod 自己。
 * 本工具只载入原版 data/，所以 `0:` 与无前缀一视同仁，其它命名空间视为未载入。
 */

import type { TreasureRef } from './item-code'
import { parseTreasureList } from './item-code'
import { parsePmaXml } from './pma-xml'

export interface ItemType {
  readonly id: string
  /** 组.子组，即作弊码里的那一段 */
  readonly key: string
  readonly groupId: string
  readonly subgroupId: string
  readonly name: string
  readonly desc: string
  readonly images: readonly string[]
}

export interface ItemGroup {
  readonly id: string
  readonly items: readonly ItemType[]
}

export interface TreasureTable {
  readonly id: string
  readonly name: string
  readonly rawValue: string
  readonly nested: boolean
  readonly suppress: boolean
  readonly identify: boolean
}

export interface GameCatalog {
  readonly items: readonly ItemType[]
  readonly itemByKey: ReadonlyMap<string, ItemType>
  readonly groups: readonly ItemGroup[]
  readonly tables: readonly TreasureTable[]
  readonly tableById: ReadonlyMap<string, TreasureTable>
}

function stripNamespace(value: string): string {
  const colon = value.indexOf(':')
  return colon > 0 ? value.slice(colon + 1).trim() : value.trim()
}

export function buildItemCatalog(text: string): {
  items: readonly ItemType[]
  itemByKey: ReadonlyMap<string, ItemType>
  groups: readonly ItemGroup[]
} {
  const rows = parsePmaXml(text, 'itemtypes.xml')
  const items: ItemType[] = []

  for (const row of rows) {
    if (row.table !== 'itemtypes') continue
    const groupId = row.values.nGroupID?.trim()
    const subgroupId = row.values.nSubgroupID?.trim()
    if (!groupId || !subgroupId) continue

    const images = (row.values.vImageList ?? '')
      .split(',')
      .map((entry) => stripNamespace(entry))
      .filter((entry) => entry !== '')

    items.push({
      id: row.values.id?.trim() ?? '',
      key: `${groupId}.${subgroupId}`,
      groupId,
      subgroupId,
      name: row.values.strName?.trim() || `物品 ${groupId}.${subgroupId}`,
      desc: row.values.strDesc?.trim() ?? '',
      images,
    })
  }

  if (items.length === 0) {
    throw new Error('itemtypes.xml 里没有物品记录')
  }

  items.sort(
    (a, b) => Number(a.groupId) - Number(b.groupId) || Number(a.subgroupId) - Number(b.subgroupId),
  )

  const itemByKey = new Map(items.map((item) => [item.key, item]))

  const byGroup = new Map<string, ItemType[]>()
  for (const item of items) {
    const bucket = byGroup.get(item.groupId)
    if (bucket) bucket.push(item)
    else byGroup.set(item.groupId, [item])
  }
  const groups: ItemGroup[] = Array.from(byGroup, ([id, list]) => ({ id, items: list }))

  return { items, itemByKey, groups }
}

export function buildTreasureTables(text: string): {
  tables: readonly TreasureTable[]
  tableById: ReadonlyMap<string, TreasureTable>
} {
  const rows = parsePmaXml(text, 'treasuretable.xml')
  const tables: TreasureTable[] = []

  for (const row of rows) {
    if (row.table !== 'treasuretable') continue
    const id = row.values.id?.trim()
    if (!id) continue
    tables.push({
      id,
      name: row.values.strName?.trim() || `表 ${id}`,
      rawValue: row.values.aTreasures ?? '',
      nested: row.values.bNested?.trim() === '1',
      suppress: row.values.bSuppress?.trim() === '1',
      identify: row.values.bIdentify?.trim() === '1',
    })
  }

  if (tables.length === 0) {
    throw new Error('treasuretable.xml 里没有掉落表记录')
  }

  tables.sort((a, b) => Number(a.id) - Number(b.id))
  const tableById = new Map(tables.map((table) => [table.id, table]))

  return { tables, tableById }
}

export function buildCatalog(itemText: string, treasureText: string): GameCatalog {
  return {
    ...buildItemCatalog(itemText),
    ...buildTreasureTables(treasureText),
  }
}

export interface RefResolution {
  readonly kind: 'item' | 'table' | 'unknown'
  readonly label: string
  readonly sublabel: string
  readonly exists: boolean
  readonly reason: string | null
  readonly image: string | null
}

export function resolveRef(
  ref: TreasureRef,
  items: ReadonlyMap<string, ItemType>,
  tables: ReadonlyMap<string, TreasureTable>,
): RefResolution {
  const namespace = ref.namespace
  const fromOtherMod = namespace !== null && namespace !== '0'

  if (ref.target.kind === 'item') {
    const key = `${ref.target.groupId}.${ref.target.subgroupId}`
    const item = items.get(key)
    if (fromOtherMod) {
      return {
        kind: 'item',
        label: key,
        sublabel: `来自模组 ${namespace}`,
        exists: false,
        reason: `这条引用属于模组「${namespace}」，工具只载入了原版物品表`,
        image: null,
      }
    }
    if (!item) {
      return {
        kind: 'item',
        label: key,
        sublabel: '原版物品表里没有这个 ID',
        exists: false,
        reason: `原版 itemtypes.xml 里找不到 ${key}`,
        image: null,
      }
    }
    return {
      kind: 'item',
      label: item.name,
      sublabel: item.desc || key,
      exists: true,
      reason: null,
      image: item.images[0] ?? null,
    }
  }

  if (ref.target.kind === 'table') {
    const table = tables.get(ref.target.id)
    if (!table) {
      return {
        kind: 'table',
        label: `表 #${ref.target.id}`,
        sublabel: '掉落表里没有这个 ID',
        exists: false,
        reason: `原版 treasuretable.xml 里找不到 id=${ref.target.id} 的表`,
        image: null,
      }
    }
    return {
      kind: 'table',
      label: table.name,
      sublabel: `嵌套掉落表 #${table.id}`,
      exists: true,
      reason: null,
      image: null,
    }
  }

  return {
    kind: 'unknown',
    label: ref.target.text,
    sublabel: '无法识别的写法',
    exists: false,
    reason: '这一段既不是 组.子组，也不是掉落表 id',
    image: null,
  }
}

export interface ParsedTable {
  readonly table: TreasureTable
  readonly refs: readonly TreasureRef[]
  readonly broken: number
}

export function inspectTable(table: TreasureTable): ParsedTable {
  const refs = parseTreasureList(table.rawValue).filter(
    (token): token is { kind: 'ref'; ref: TreasureRef } => token.kind === 'ref',
  )
  const broken = refs.filter((token) => token.ref.issue !== null).length
  return { table, refs: refs.map((token) => token.ref), broken }
}
