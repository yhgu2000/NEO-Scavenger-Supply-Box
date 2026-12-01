/**
 * 这个 mod 只有两个可编辑的补给表：
 *   1. 补给箱 —— airdrop supply（模组自己的 `Cheating:1`），玩家打开补给箱时掉的东西；
 *   2. C-Store —— 覆盖原版 504（商店货架），玩家进店看到的货。
 *
 * 两个表的"命名空间"不同，决定新增物品时要不要带 `0:` 前缀：
 *   补给箱表属于 Cheating，引用原版物品必须写 `0:`；
 *   C-Store 是覆盖层，属于 0，引用模组物品必须写 `Cheating:`。
 */

import { MOD_MANIFEST, modOverlayTreasureTableXml, modTreasureTableXml } from './content'
import { parseTreasureList, type TreasureToken } from '@/lib/game/item-code'
import { parsePmaXml } from '@/lib/game/pma-xml'

export type SlotId = 'supply' | 'store'

export interface ModSlot {
  readonly id: SlotId
  readonly title: string
  readonly subtitle: string
  /** 内容被写回哪个内置文件 */
  readonly sourcePath: string
  /** 该文件里的哪张表 */
  readonly tableId: string
  /** 这张表所属的命名空间 */
  readonly namespace: string
  readonly initial: readonly TreasureToken[]
}

function readTreasureValue(xml: string, tableId: string): string {
  const rows = parsePmaXml(xml, '模组的 treasuretable.xml')
  const row = rows.find(
    (entry) => entry.table === 'treasuretable' && entry.values.id?.trim() === tableId,
  )
  return row?.values.aTreasures ?? ''
}

const supplyInitial = parseTreasureList(readTreasureValue(modTreasureTableXml(), '1'))
const storeInitial = parseTreasureList(readTreasureValue(modOverlayTreasureTableXml(), '504'))

export const MOD_SLOTS: readonly ModSlot[] = [
  {
    id: 'supply',
    title: '补给箱',
    subtitle: '打开补给箱时掉出来的东西',
    sourcePath: MOD_MANIFEST.treasureTable,
    tableId: '1',
    namespace: 'Cheating',
    initial: supplyInitial,
  },
  {
    id: 'store',
    title: 'C-Store 货架',
    subtitle: '进商店时货架上摆的东西',
    sourcePath: MOD_MANIFEST.overlayTreasureTable,
    tableId: '504',
    namespace: '0',
    initial: storeInitial,
  },
]

export function getSlot(id: SlotId): ModSlot {
  const slot = MOD_SLOTS.find((entry) => entry.id === id)
  if (!slot) throw new Error(`未知的编辑目标：${id}`)
  return slot
}

export function initialTokens(): Record<SlotId, readonly TreasureToken[]> {
  return {
    supply: supplyInitial,
    store: storeInitial,
  }
}
