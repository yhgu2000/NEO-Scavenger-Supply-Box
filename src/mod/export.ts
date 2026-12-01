/**
 * 导出完整 mod 包。
 *
 * 内置文件原样写进 zip，只改这几处：
 *   - 四处掉落表的 aTreasures；
 *   - itemtypes 里补给箱的 aCapacities；
 *   - gamevars 里的 nSkillPoints。
 * 其余部分（新物品定义、充能配置、图片清单）一律不动。
 */

import { strToU8, zipSync } from 'fflate'
import { serializeTreasureList, type TreasureToken } from '@/lib/game/item-code'
import {
  MOD_IMAGES,
  MOD_MANIFEST,
  MOD_TEXT_FILES,
  SUPPLY_BOX_ITEM_ID,
} from './content'
import { replaceGameVar, replaceItemCapacity, replaceTreasureValue } from './rewrite'
import { capacityText, type ModSettings } from './settings'
import { SLOT_DEFINITIONS, type SlotId } from './slots'

export type SlotContent = Record<SlotId, readonly TreasureToken[]>

export interface ModExportInput {
  readonly content: SlotContent
  readonly settings: ModSettings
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

  return next
}

export function buildModZip(input: ModExportInput): Uint8Array {
  const files: Record<string, Uint8Array> = {}

  for (const file of MOD_TEXT_FILES) {
    files[file.path] = strToU8(applyEdits(file.text, file.path, input))
  }

  for (const image of MOD_IMAGES) {
    files[image.path] = dataUrlToBytes(image.dataUrl)
  }

  return zipSync(files)
}

export const MOD_ARCHIVE_NAME = 'NEOScavengerCheatMod.zip'
