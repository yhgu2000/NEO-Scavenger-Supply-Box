/**
 * 「预设」——作者调好的那一套。
 *
 * 玩家不会自动用上它：载入目录时永远先看游戏里当前装着的 mod，没有就回退原版。
 * 预设藏在右上角的重置菜单里，点一下才覆盖到当前编辑状态。
 *
 * 内容来自旧版 CheatingMOD（补给箱、C-Store 原样搬过来，`Cheating:` 前缀改成 `cheat:`）。
 * 出生点和 Junk store 是旧版没有的，按同样的思路起草：
 *   - 出生点：原版的初始搜刮 + 对讲机 + 一个补给箱（开局就能开箱，不用等呼叫）；
 *   - Junk store：原版 18 项，数量整体放大一档。
 *
 * 这批字符串里出现 `101.2x1.0x10-11`：旧文件写的是 `11-10`（最少大于最多），
 * 在这里改正了，否则应用预设后会立刻被判定为非法数量、卡住导出。
 */

import { parseTreasureList, type TreasureToken } from '@/lib/game/item-code'
import { DEFAULT_BOX, type ModSettings } from './settings'
import { SLOT_DEFINITIONS, type SlotId, type SlotInitials } from './slots'

/** 预设档的参数：沿用作者手调的 49 点技能，补给箱保持 4x4 */
export const PRESET_SETTINGS: ModSettings = {
  skillPoints: 49,
  boxWidth: DEFAULT_BOX.width,
  boxHeight: DEFAULT_BOX.height,
}

export const PRESET_TREASURES: Record<SlotId, string> = {
  supply:
    '0:10.1x1.0x10-10,0:10.0x1.0x10-10,0:10.12x1.0x10-10,0:10.11x1.0x10-10,0:10.10x1.0x14-14,0:10.9x1.0x14-14,0:10.8x1.0x12-12,0:10.7x1.0x12-12',
  spawn: '103.11x1.0x1-1,cheat:1.1x1.0x1-1,cheat:1.2x1.0x1-1',
  junk:
    '411x1x5-8,412x1x2-4,413x1x5-8,414x0.5x2-4,415x1x5-10,416x1x5-10,418x1x4-8,394x1x2-5,395x1x2-5,420x0.5x2-2,420x0.5x2-2,421x0.5x2-2,89.1x1x2-2,94.0x0.1x2-2,94.1x0.15x2-4,426x1.0x2-4,454x1.0x2-4,455x0.8x2-2',
  store:
    'cheat:1.1x1.0x1-1,505x1.0x2-2,196x1.0x2-2,506x1.0x2-2,507x1.0x2-2,179x1.0x2-2,508x1.0x4-4,39.0x1.0x2-2,5.3x1.0x2-2,101.3x1.0x2-2,101.2x1.0x10-11,60.1x1.0x1-1,6.0x1.0x1-1,100.1x1.0x1-1,30.0x1.0x1-1,40.0x1.0x2-2,8.5x1.0x1-1,8.12x1.0x1-1,8.14x1.0x1-1,14.1x1.0x1-1,23.0x1.0x1-1,24.1x1.0x2-2,50.2x1.0x1-1,50.3x1.0x1-1,78.13x1.0x1-1,78.17x1.0x1-1,95.3x1.0x1-1,102.6x1.0x1-1,102.4x1.0x1-1,102.0x1.0x1-1,102.5x1.0x1-1,3.4x1.0x0-1,5.5x1.0x0-1,5.1x1.0x0-1,78.2x1.0x0-1,46.0x1.0x1-1,33.0x1.0x1-1,33.2x1.0x1-1,33.3x1.0x1-1,33.4x1.0x1-1,33.5x1.0x1-1,8.8x1.0x1-1,28.1x1.0x0-1',
}

/** 预设按需解析：切到预设时才走这一遍 */
export function presetInitials(): SlotInitials {
  const initials = {} as Record<SlotId, readonly TreasureToken[]>
  for (const slot of SLOT_DEFINITIONS) {
    initials[slot.id] = parseTreasureList(PRESET_TREASURES[slot.id])
  }
  return initials
}
