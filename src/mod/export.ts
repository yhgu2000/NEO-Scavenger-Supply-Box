/**
 * 导出完整 mod 包。
 *
 * 内置文件原样写进 zip，只改这几处：
 *   - 四处掉落表的 aTreasures；
 *   - itemtypes 里补给箱的 aCapacities；
 *   - gamevars 里的 nSkillPoints；
 *   - getmods.php 整个重写（玩家其它模组要留在中间，见 getmods.ts）；
 *   - conditions.xml：魔伽怨灵的护甲，按档位改写原版 837 那一行（见 wraith.ts）。
 * 其余部分（新物品定义、充能配置、图片清单）一律不动。
 */

import { strToU8, zipSync } from 'fflate'
import type { Locale } from '@/i18n/messages'
import { serializeTreasureList, type TreasureToken } from '@/lib/game/item-code'
import {
  MOD_IMAGES,
  MOD_MANIFEST,
  MOD_TEXT_FILES,
  SUPPLY_BOX_ITEM_ID,
} from './content'
import { serializeGetMods, type ModLayer } from './getmods'
import {
  replaceColumnValue,
  replaceGameVar,
  replaceItemCapacity,
  replaceTreasureValue,
} from './rewrite'
import { capacityText, type ModSettings } from './settings'
import { SLOT_DEFINITIONS, type SlotId } from './slots'
import { zhTextFor } from './text-zh'
import { buildWraithOverlay } from './wraith'

export type SlotContent = Record<SlotId, readonly TreasureToken[]>

export interface ModExportInput {
  readonly content: SlotContent
  readonly settings: ModSettings
  /** getmods.php 的层顺序，通常来自玩家目录里那份的重排结果 */
  readonly getModsLayers: readonly ModLayer[]
  /** 模组文案用哪种语言；中文版只换文字，结构与英文版完全一致 */
  readonly locale: Locale
  /** 原版条件 837 的整行；读不到就不生成削弱怨灵那份文件 */
  readonly wraithRow: string | null
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

function applyEdits(text: string, path: string, input: ModExportInput): string {
  let next = text

  for (const slot of SLOT_DEFINITIONS) {
    if (slot.sourcePath !== path) continue
    next = replaceTreasureValue(next, slot.tableId, serializeTreasureList(input.content[slot.id]))
  }

  if (path === MOD_MANIFEST.itemTypes) {
    next = replaceItemCapacity(next, SUPPLY_BOX_ITEM_ID, capacityText(input.settings))
  }

  if (path === MOD_MANIFEST.overlayGameVars) {
    next = replaceGameVar(next, 'nSkillPoints', String(input.settings.skillPoints))
  }

  if (input.locale === 'zh') {
    for (const entry of zhTextFor(path)) {
      next = replaceColumnValue(
        next,
        entry.table,
        entry.keyColumn,
        entry.keyValue,
        entry.column,
        entry.value,
      )
    }
  }

  return next
}

export function buildModZip(input: ModExportInput): Uint8Array {
  const files: Record<string, Uint8Array> = {}

  files[MOD_MANIFEST.getMods] = strToU8(serializeGetMods(input.getModsLayers))

  // 怨灵那份总是写：选「原版」时原样写回，免得以前下过削弱版的玩家留着旧效果
  if (input.wraithRow) {
    files[MOD_MANIFEST.overlayConditions] = strToU8(
      buildWraithOverlay(input.wraithRow, input.settings.wraithArmor),
    )
  }

  for (const file of MOD_TEXT_FILES) {
    files[file.path] = strToU8(applyEdits(file.text, file.path, input))
  }

  for (const image of MOD_IMAGES) {
    files[image.path] = dataUrlToBytes(image.dataUrl)
  }

  return zipSync(files)
}

export const MOD_ARCHIVE_NAME = 'NEOScavengerCheatMod.zip'
