/**
 * 这个 mod 一共改四处掉落表，顺序就是界面上页签的顺序：
 *   1. 补给箱 —— airdrop supply（模组自己的表 `1`），固定用那一套子弹；
 *   2. 出生点 —— 低温舱房间里刷的 `164`（cryo idle loot），原版只有一撮地形资源和
 *      几件小零件，我们额外塞对讲机。**不能用 575**：那是"初始搜刮点"表，
 *      里面是 `103.11 scavenge location` 这种地图标记，覆盖它会把搜刮点本身弄坏；
 *   3. Junk store —— 开局货架 `23`；
 *   4. C-Store —— 商店货架 `504`。
 *
 * 初始内容怎么来：
 *   - 用户选的目录里已经装了本模组（`mod/cheat/0/data/treasuretable.xml` 在），
 *     就读回里面当前的配置，接着上次改；
 *   - 没有装过，就回退：补给箱用模组自带的表，其余读原版同名表。
 * 这样仓库里不需要出现任何原版数据。
 *
 * 命名空间决定前缀，也是最容易搞错的地方：
 *   - 补给箱表属于 cheat，引用原版物品必须写 `0:`；
 *   - 另外三张都是覆盖层、属于 0，引用模组物品必须写 `cheat:`。
 */

import type { GameCatalog } from '@/lib/game/catalog'
import {
  appendRef,
  parseTreasureList,
  parseTreasureRef,
  type TreasureRef,
  type TreasureToken,
} from '@/lib/game/item-code'
import { parsePmaXml } from '@/lib/game/pma-xml'
import { MOD_MANIFEST, MOD_NAMESPACE, modOwnTreasureTableXml } from './content'
import type { InstalledMod } from './installed'

export type SlotId = 'supply' | 'spawn' | 'junk' | 'store'

export interface SlotDefinition {
  readonly id: SlotId
  /** 内容被写回内置哪个文件 */
  readonly sourcePath: string
  /** 该文件里的哪张表 */
  readonly tableId: string
  /** 这张表所属的命名空间 */
  readonly namespace: string
  /** 没有已安装的模组时，初始内容从哪来 */
  readonly fallback: 'builtin' | 'vanilla'
  /** 不管初始内容从哪来，都必须存在的一条（写全名，带命名空间） */
  readonly required?: string
}

export const SLOT_DEFINITIONS: readonly SlotDefinition[] = [
  {
    id: 'supply',
    sourcePath: MOD_MANIFEST.treasureTable,
    tableId: '1',
    namespace: MOD_NAMESPACE,
    fallback: 'builtin',
  },
  {
    id: 'spawn',
    sourcePath: MOD_MANIFEST.overlayTreasureTable,
    tableId: '164',
    namespace: '0',
    fallback: 'vanilla',
    // 没有对讲机就呼叫不到补给箱，整条作弊链会断掉
    required: `${MOD_NAMESPACE}:1.1x1.0x1-1`,
  },
  {
    id: 'junk',
    sourcePath: MOD_MANIFEST.overlayTreasureTable,
    tableId: '23',
    namespace: '0',
    fallback: 'vanilla',
  },
  {
    id: 'store',
    sourcePath: MOD_MANIFEST.overlayTreasureTable,
    tableId: '504',
    namespace: '0',
    fallback: 'vanilla',
  },
]

export type SlotInitials = Record<SlotId, readonly TreasureToken[]>

function readTableValue(xml: string, tableId: string, source: string): string {
  if (xml === '') return ''
  const rows = parsePmaXml(xml, source)
  const row = rows.find(
    (entry) => entry.table === 'treasuretable' && entry.values.id?.trim() === tableId,
  )
  return row?.values.aTreasures ?? ''
}

function sameTarget(a: TreasureRef, b: TreasureRef): boolean {
  if (a.namespace !== b.namespace) return false
  if (a.target.kind !== b.target.kind) return false
  if (a.target.kind === 'item' && b.target.kind === 'item') {
    return a.target.groupId === b.target.groupId && a.target.subgroupId === b.target.subgroupId
  }
  if (a.target.kind === 'table' && b.target.kind === 'table') {
    return a.target.id === b.target.id
  }
  return false
}

function ensureRequired(
  tokens: readonly TreasureToken[],
  required: string | undefined,
): readonly TreasureToken[] {
  if (!required) return tokens

  const target = parseTreasureRef(required)
  const present = tokens.some((token) => token.kind === 'ref' && sameTarget(token.ref, target))
  return present ? tokens : appendRef(tokens, target)
}

export interface SlotInitialsInput {
  readonly installed: InstalledMod | null
  readonly catalog: GameCatalog
}

export function resolveSlotInitials(input: SlotInitialsInput): SlotInitials {
  const builtin = modOwnTreasureTableXml()

  const initials = {} as Record<SlotId, readonly TreasureToken[]>
  for (const slot of SLOT_DEFINITIONS) {
    const saved = input.installed?.tables.get(slot.tableId)
    const raw =
      saved ??
      (slot.fallback === 'builtin'
        ? readTableValue(builtin, slot.tableId, MOD_MANIFEST.treasureTable)
        : (input.catalog.tableById.get(slot.tableId)?.rawValue ?? ''))

    initials[slot.id] = ensureRequired(parseTreasureList(raw), slot.required)
  }

  return initials
}

/** 原版状态：只读游戏自己的表，不注入任何模组物品（补给箱没有原版对应，留空） */
export function resolveVanillaInitials(catalog: GameCatalog): SlotInitials {
  const initials = {} as Record<SlotId, readonly TreasureToken[]>
  for (const slot of SLOT_DEFINITIONS) {
    initials[slot.id] = parseTreasureList(catalog.tableById.get(slot.tableId)?.rawValue ?? '')
  }
  return initials
}

export function getSlotDefinition(id: SlotId): SlotDefinition {
  const slot = SLOT_DEFINITIONS.find((entry) => entry.id === id)
  if (!slot) throw new Error(`未知的编辑目标：${id}`)
  return slot
}
