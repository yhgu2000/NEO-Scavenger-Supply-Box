/**
 * 「预设」——作者调好的那一套。
 *
 * 玩家不会自动用上它：载入目录时永远先看游戏里当前装着的 mod，没有就回退原版。
 * 预设藏在右上角的重置菜单里，点一下才覆盖到当前编辑状态。
 *
 * 四张表在 2026-12-03 跟作者游戏目录里手改的那版对齐过一次（旧货店 35 项、
 * 便利店 38 项，比旧版 CheatingMOD 那套更接近他实际在玩的配置）。
 *
 * 这批字符串里出现过 `101.2x1.0x11-10`：旧文件把最少写成大于最多，
 * 这里保留改正后的 `10-11`，否则应用预设后会立刻被判定为非法数量、卡住导出。
 */

import { parseTreasureList, type TreasureToken } from '@/lib/game/item-code'
import { DEFAULT_BOX, type ModSettings } from './settings'
import { SLOT_DEFINITIONS, type SlotId, type SlotInitials } from './slots'

/** 预设档的参数：沿用作者手调的 49 点技能，补给箱 4x4，怨灵护甲不动 */
export const PRESET_SETTINGS: ModSettings = {
  skillPoints: 49,
  boxWidth: DEFAULT_BOX.width,
  boxHeight: DEFAULT_BOX.height,
  wraithArmor: 'vanilla',
}

export const PRESET_TREASURES: Record<SlotId, string> = {
  supply:
    '0:10.0x1.0x10-10,0:10.1x1.0x10-10,0:10.7x1.0x12-12,0:10.8x1.0x12-12,0:10.9x1.0x14-14,0:10.10x1.0x14-14,0:10.11x1.0x10-10,0:10.12x1.0x10-10',
  spawn: '25.4x1.0x1-1,86.6x1.0x5-9,cheat:1.1x1.0x1-1',
  junk:
    '5.1x1.0x1-1,5.5x1.0x1-1,6.0x1.0x1-1,10.4x1.0x3-3,14.1x1.0x1-1,17.0x1.0x2-2,23.0x1.0x1-1,28.1x1.0x1-1,30.0x1.0x1-1,30.1x1.0x1-1,32.0x1.0x1-1,34.0x1.0x1-1,46.0x1.0x1-1,60.1x1.0x1-1,60.6x1.0x1-1,89.1x1x2-2,94.0x0.1x1-1,94.1x0.15x3-3,100.0x1.0x1-1,100.1x1.0x1-1,cheat:1.1x1.0x1-1,394x1x2-5,395x1x2-5,411x1x5-8,412x1x2-4,413x1x5-8,414x0.5x2-4,415x1x5-10,416x1x5-10,418x1x4-8,420x0.5x2-2,420x0.5x2-2,421x0.5x2-2,426x1.0x2-4,454x1.0x2-4,455x0.8x2-2',
  store:
    '3.4x1.0x1-1,5.3x1.0x2-2,5.4x1.0x1-2,8.5x1.0x1-1,8.8x1.0x1-1,8.12x1.0x1-1,8.14x1.0x1-1,24.1x1.0x2-2,33.0x1.0x1-1,33.2x1.0x1-1,33.3x1.0x1-1,33.4x1.0x1-1,33.5x1.0x1-1,39.0x1.0x2-2,40.0x1.0x2-2,50.2x1.0x1-1,50.3x1.0x1-1,60.2x1.0x1-1,60.8x1.0x1-1,78.2x1.0x1-1,78.13x1.0x1-1,78.17x1.0x1-1,94.0x1.0x1-1,94.1x1.0x3-3,95.3x1.0x1-1,101.1x1.0x2-2,101.2x1.0x10-11,101.3x1.0x2-2,101.28x1.0x3-3,102.0x1.0x1-1,102.4x1.0x1-1,102.5x1.0x1-1,102.6x1.0x1-1,179x1.0x2-2,196x1.0x2-2,505x1.0x2-2,506x1.0x2-2,507x1.0x2-2,508x1.0x4-4',
}

/** 预设按需解析：切到预设时才走这一遍 */
export function presetInitials(): SlotInitials {
  const initials = {} as Record<SlotId, readonly TreasureToken[]>
  for (const slot of SLOT_DEFINITIONS) {
    initials[slot.id] = parseTreasureList(PRESET_TREASURES[slot.id])
  }
  return initials
}
